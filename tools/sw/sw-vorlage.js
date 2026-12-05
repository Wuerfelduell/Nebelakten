/* Service Worker (beim Bauen aus tools/sw/sw-vorlage.js erzeugt, siehe vite.config.js).
 *
 * Bilder, Klänge, Daten und das Spielskript kommen beim zweiten Besuch aus dem Speicher des Browsers statt
 * erneut aus dem Netz. Jede Datei liegt dort unter ihrem Inhalts-Hash (sw-dateien.json: Pfad → Hash); ändert ein
 * neuer Stand eine Datei, hat sie einen neuen Hash und wird frisch geholt. Die Seite selbst (index.html) geht
 * immer ans Netz, damit ein neuer Stand nie hängen bleibt. Abgelegt wird nur, was zum Hash passt. Notbremse: ?sw=aus in der Adresse meldet ihn ab.
 */
const VERSION = '__VERSION__';
const SCOPE = self.registration.scope;
const DATEIEN = `nebel-dateien:${SCOPE}`;
const META = `nebel-meta:${SCOPE}`;
const ALT = 'nebel-dateien';

async function inhaltsHash(body) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', body));
  return [...bytes].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 12);
}

let liste = null;
function dateiliste() {
  liste ??= (async () => {
    const meta = await caches.open(META);
    const key = `./sw-dateien-${VERSION}.json`;
    const gespeichert = await meta.match(key);
    let res = gespeichert;
    if (!res) {
      res = await fetch(`./sw-dateien.json?v=${VERSION}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`sw-dateien.json: ${res.status}`);
    }
    // Bei zwei kurz aufeinanderfolgenden Deployments kann der Server schon den neueren Index liefern.
    if (await inhaltsHash(await res.clone().arrayBuffer()) !== VERSION) {
      await meta.delete(key);
      throw new Error('Dateiindex gehört zu einem anderen Build');
    }
    const map = new Map(Object.entries(await res.clone().json()));
    if (!gespeichert) await meta.put(key, res);
    return map;
  })().catch((err) => { liste = null; throw err; });
  return liste;
}

self.addEventListener('install', (event) => {
  event.waitUntil(dateiliste().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await self.clients.claim();
    const map = await dateiliste();
    // alte Fassungen aufräumen: Einträge, deren Hash nicht mehr zum aktuellen Stand passt
    const cache = await caches.open(DATEIEN);
    for (const req of await cache.keys()) {
      const u = new URL(req.url);
      if (map.get(pfadVon(u)) !== u.searchParams.get('v')) await cache.delete(req);
    }
    const meta = await caches.open(META);
    for (const req of await meta.keys()) if (!req.url.includes(`sw-dateien-${VERSION}`)) await meta.delete(req);
  })());
  // nicht in waitUntil: solange er sich aktiviert, warten die Anfragen der Seite; das Übernehmen läuft nebenher
  setTimeout(() => dateiliste().then(vorwaermen).catch(() => {}), 2000);
});

function pfadVon(url) {
  let p = url.href.slice(SCOPE.length).split('?')[0];
  try { p = decodeURIComponent(p); } catch { /* bleibt roh */ }
  return p;
}

const schluessel = (pfad, hash) => new URL(`./${pfad}?v=${hash}`, self.registration.scope).href;

/** Inhalt prüfen (SHA-256, erste 12 Stellen wie in sw-dateien.json) und nur dann ablegen: nie eine alte Fassung unter neuem Hash. */
async function ablegen(cache, pfad, hash, res) {
  try {
    const body = await res.arrayBuffer();
    if (await inhaltsHash(body) !== hash) return false;
    await cache.put(schluessel(pfad, hash), new Response(body, { headers: { 'Content-Type': res.headers.get('Content-Type') ?? '' } }));
    return true;
  } catch { return false; }
}

/** Nach dem ersten Besuch: was der Browser schon heruntergeladen hat (HTTP-Zwischenspeicher), ohne Netz übernehmen. */
async function vorwaermen(map) {
  const cache = await caches.open(DATEIEN);
  const da = new Set((await cache.keys()).map((r) => r.url));
  // Beim ersten Start nach dem Wechsel auf projektbezogene Caches keine zweite Kopie der Offline-Bilder anlegen.
  if (await caches.has(ALT)) {
    const alt = await caches.open(ALT);
    for (const req of await alt.keys()) da.add(req.url);
  }
  const offen = [...map].filter(([pfad, hash]) => !da.has(schluessel(pfad, hash)));
  let i = 0;
  const arbeiter = async () => {
    while (i < offen.length) {
      const [pfad, hash] = offen[i++];
      try {
        const res = await fetch(new URL(`./${pfad}`, self.registration.scope).href, { cache: 'only-if-cached', mode: 'same-origin' });
        if (res.ok) await ablegen(cache, pfad, hash, res);
      } catch { /* nicht im Zwischenspeicher */ }
    }
  };
  await Promise.all(Array.from({ length: 8 }, arbeiter));
}

async function antwort(event) {
  const request = event.request;
  const url = new URL(request.url);
  const pfad = pfadVon(url);
  let hash;
  try { hash = (await dateiliste()).get(pfad); } catch { hash = null; }
  if (!hash) return fetch(request);
  const cache = await caches.open(DATEIEN);
  const key = schluessel(pfad, hash);
  // Bereits offline verfügbare Dateien älterer Installationen behalten ihren vollständigen URL-/Hash-Schlüssel.
  const hit = await cache.match(key) ?? await caches.match(key, { cacheName: ALT });
  if (hit) return hit;
  // am Zwischenspeicher vorbei nachfragen (meist nur „unverändert“): nach einem neuen Stand nie die alte Fassung
  const res = await fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' });
  if (res.ok && res.status === 200 && res.type === 'basic') event.waitUntil(ablegen(cache, pfad, hash, res.clone()));
  return res;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.mode === 'navigate' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (!url.href.startsWith(SCOPE) || url.search) return;
  if (umgehen.has(event.clientId)) { event.respondWith(fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => fetch(req))); return; }
  event.respondWith(antwort(event).catch(() => fetch(req)));
});

// Seiten eines neueren Standes, für die dieser (alte) Service Worker noch läuft: am Speicher vorbei (swBereit in der Seite)
const umgehen = new Set();
self.addEventListener('message', (event) => {
  if (event.data === 'version') event.ports[0]?.postMessage(VERSION);
  if (event.data === 'umgehen' && event.source?.id) umgehen.add(event.source.id);
});
