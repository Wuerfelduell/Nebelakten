/**
 * Hauptmenü → Konto & Cloud: Anmelden / Konto erstellen / Passwort vergessen, danach Übersicht der drei Plätze mit
 * Cloud-Stand, „Jetzt abgleichen“, Cloud-Sicherung laden und Abmelden. Die Arbeit macht ui.cloud (src/main.js).
 */

import { esc } from './esc.js';

const STATUS = {
  gleich: 'In der Cloud gesichert',
  leer: 'leer',
  'hier-neuer': 'Hier neuer, wird hochgeladen',
  'nur-hier': 'Nur hier, wird hochgeladen',
  'cloud-neuer': 'In der Cloud neuer, wird geladen',
  'nur-cloud': 'Nur in der Cloud, wird geladen',
  'neuere-version': 'Cloud-Stand aus einer neueren Spielversion (Seite neu laden)',
  fremd: 'Welt eines anderen Kontos, wird nicht abgeglichen',
  'loeschen-offen': 'Gelöscht, Cloud-Stand wird beim nächsten Abgleich entfernt',
};

const when = (iso) => {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  const p = (x) => String(x).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}. ${p(d.getHours())}:${p(d.getMinutes())}`;
};

/** Unterzeile am Menüpunkt im Hauptmenü. */
export function kontoSub(ui) {
  return ui.cloud?.user() ? 'Angemeldet, Spielstände in der Cloud' : 'Spielstände online sichern';
}

/** Inhalt der Ansicht 'konto'. item(act, label, opts) und back() kommen aus TitleMenu. */
export function kontoBody(ui, notice, item, back) {
  const cl = ui.cloud;
  const head = `<h3 class="tm-head">Konto &amp; Cloud</h3>${notice ? `<p class="tm-notice konto-notice">${esc(notice)}</p>` : ''}`;
  if (cl.recovery()) {
    return `${head}
      <p class="tm-text tm-small">Wähle ein neues Passwort für dein Konto.</p>
      <div class="konto-form">
        <label class="konto-lab"><span>Neues Passwort</span><input class="cloud-input konto-pw" type="password" autocomplete="new-password" minlength="6"></label>
      </div>
      <nav class="tm-menu">${item('kpwsave', 'Passwort speichern', { cls: 'tm-primary' })}${back()}</nav>`;
  }
  const u = cl.user();
  if (!u) {
    return `${head}
      <p class="tm-text tm-small">Mit einem Konto liegen deine drei Spielstände zusätzlich online, und du spielst auf jedem Gerät weiter. Ohne Konto bleibt alles wie bisher im Browser. Ein Konto von Würfelduell funktioniert hier auch.</p>
      <div class="konto-form">
        <label class="konto-lab"><span>E-Mail</span><input class="cloud-input konto-mail" type="email" autocomplete="email" spellcheck="false" value="${esc(ui.kontoMail ?? '')}" data-no-tr></label>
        <label class="konto-lab"><span>Passwort</span><input class="cloud-input konto-pw" type="password" autocomplete="current-password"></label>
      </div>
      <nav class="tm-menu">
        ${item('kanmelden', 'Anmelden', { cls: 'tm-primary' })}
        ${item('kneu', 'Konto erstellen', { sub: 'Mit E-Mail und Passwort, gleich danach angemeldet' })}
        ${item('kvergessen', 'Passwort vergessen')}
        ${back()}
      </nav>`;
  }
  const slots = ui.slots();
  const rows = Object.fromEntries((cl.rows() ?? []).map((r) => [r.slot, r]));
  const cards = slots.map(({ n, save }) => {
    const row = rows[n];
    const st = cl.rows() ? cl.status(n) : null;
    const claim = st === 'fremd'
      ? `<div class="tm-slotbtns"><button class="tm-item tm-btn" data-act="kclaim" data-slot="${n}" data-label="Diesem Konto zuordnen" title="Diese Welt gehört dir: ab jetzt mit deinem Konto abgleichen"><span class="tm-label">Diesem Konto zuordnen</span></button></div>`
      : '';
    const prev = st !== 'fremd' && row?.prev_client_saved_at
      ? `<div class="tm-slotbtns"><button class="tm-item tm-btn" data-act="kprev" data-slot="${n}" data-label="Cloud-Sicherung laden" title="Den vorherigen Stand aus der Cloud in diesen Platz holen"><span class="tm-label">Cloud-Sicherung laden</span></button></div>`
      : '';
    return `<div class="tm-slot konto-slot${save || row ? '' : ' empty'}">
      <div class="tm-slotmain">
        <div class="tm-slotname"><span>Platz ${n}</span></div>
        <div class="tm-slotinfo">${st ? esc(STATUS[st] ?? '') : '<span class="muted">…</span>'}</div>
        ${row ? `<div class="tm-slotinfo"><span class="muted">Cloud:</span> <span data-no-tr>${when(row.client_saved_at)}</span>${row.prev_client_saved_at ? ` · <span class="muted">Sicherung:</span> <span data-no-tr>${when(row.prev_client_saved_at)}</span>` : ''}</div>` : ''}
        ${claim}${prev}
      </div>
    </div>`;
  }).join('');
  return `${head}
    <p class="tm-text tm-small">Angemeldet als <b data-no-tr>${esc(u.email ?? '')}</b></p>
    <div class="tm-slots konto-slots">${cards}</div>
    <nav class="tm-menu tm-row">${item('ksync', 'Jetzt abgleichen', { cls: 'tm-primary' })}${ui.friends ? item('freunde', 'Freunde') : ''}${item('kabmelden', 'Abmelden')}${back()}</nav>
    <p class="tm-text muted tm-small">Abgleich beim Start und alle zwei Minuten beim Spielen. Der neuere Stand gewinnt, der ältere bleibt als Sicherung.</p>`;
}

/** Eingabefelder: Enter meldet an (bzw. speichert das neue Passwort), Esc verlässt das Feld. */
export function bindKonto(ui, el, act) {
  const mail = el.querySelector('.konto-mail');
  const pw = el.querySelector('.konto-pw');
  mail?.addEventListener('input', () => { ui.kontoMail = mail.value; });
  for (const input of [mail, pw]) {
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const b = el.querySelector('[data-act=kpwsave]') ?? el.querySelector('[data-act=kanmelden]');
        if (b) act(b);
      } else if (e.key === 'Escape') { e.preventDefault(); input.blur(); }
    });
  }
  const first = (mail && !mail.value) ? mail : pw;
  if (first) setTimeout(() => first.focus(), 0);
}

/** 29.11.: Cloud-Abgleich fertig klingt leise, ein fehlgeschlagener Platz mit dem Fehlerton. */
function abgleichKlang(ui, res) {
  ui.sfx?.(Array.isArray(res) && res.some((r) => !r.ok) ? 'ui_fehler' : 'ui_cloud_abgleich');
}

const KONTO_ACTS = new Set(['kanmelden', 'kneu', 'kvergessen', 'kpwsave', 'ksync', 'kabmelden', 'kprev', 'kclaim']);

/** Aktionen der Ansicht. re(opts) zeichnet die Ansicht neu. Gibt true zurück, wenn die Aktion hierher gehörte. */
export function kontoAct(ui, a, btn, el, re, armed) {
  const cl = ui.cloud;
  if (!cl || !KONTO_ACTS.has(a)) return false;
  const mail = () => (el.querySelector('.konto-mail')?.value ?? ui.kontoMail ?? '').trim();
  const pw = () => el.querySelector('.konto-pw')?.value ?? '';
  const busy = (label) => { const l = btn.querySelector('.tm-label'); if (l) l.textContent = label; btn.disabled = true; };
  const run = (p, ok, focus) => p.then((msg) => re({ notice: msg ?? ok, focus }), (e) => re({ notice: cl.errorText(e), focus }));
  if (a === 'kanmelden' || a === 'kneu') {
    const m = mail();
    ui.kontoMail = m;
    if (!m.includes('@')) { re({ notice: 'Bitte gib deine E-Mail-Adresse ein.', focus: a }); return true; }
    if (pw().length < 6) { re({ notice: 'Das Passwort braucht mindestens 6 Zeichen.', focus: a }); return true; }
    busy('Einen Moment …');
    if (a === 'kanmelden') run(cl.signIn(m, pw()).then(() => cl.sync()).then((res) => { abgleichKlang(ui, res); return res?.some?.((r) => r.vorrang) ? cl.summary(res) : 'Angemeldet. Spielstände abgeglichen.'; }), '', 'ksync');
    else run(cl.signUp(m, pw()).then((r) => (r.needsConfirm ? 'Fast geschafft: Wir haben dir eine Mail geschickt. Klicke auf den Link darin und melde dich danach hier an.' : 'Konto erstellt und angemeldet.')), '', 'kanmelden');
  } else if (a === 'kvergessen') {
    const m = mail();
    ui.kontoMail = m;
    if (!m.includes('@')) { re({ notice: 'Gib oben deine E-Mail-Adresse ein, dann schicken wir dir einen Link.', focus: a }); return true; }
    busy('Einen Moment …');
    // Steam-Fassung: der Mail-Link öffnet die Browserfassung, dort das neue Passwort setzen (Cloud.redirectUrl)
    run(cl.resetPassword(m), globalThis.nebelDesktop
      ? 'Wir haben dir eine Mail mit einem Link geschickt. Er öffnet das Spiel im Browser: Setz dort dein neues Passwort und melde dich danach hier an.'
      : 'Wir haben dir eine Mail mit einem Link geschickt. Darüber setzt du ein neues Passwort.', 'kanmelden');
  } else if (a === 'kpwsave') {
    if (pw().length < 6) { re({ notice: 'Das Passwort braucht mindestens 6 Zeichen.', focus: a }); return true; }
    busy('Einen Moment …');
    run(cl.updatePassword(pw()).then(() => cl.sync()), 'Neues Passwort gespeichert.', 'ksync');
  } else if (a === 'ksync') {
    busy('Gleiche ab …');
    run(cl.sync().then((res) => { abgleichKlang(ui, res); return cl.summary(res); }), '', 'ksync');
  } else if (a === 'kabmelden') {
    armed(btn, () => { busy('Einen Moment …'); run(cl.signOut(), 'Abgemeldet. Deine Spielstände bleiben in diesem Browser und in der Cloud.', 'kanmelden'); });
  } else if (a === 'kprev') {
    const n = Number(btn.dataset.slot);
    armed(btn, () => { busy('Lade …'); run(cl.loadPrev(n).then(() => `Cloud-Sicherung in Platz ${n} geladen. Der bisherige Stand liegt unter Spielstände → Sicherungen.`), '', 'ksync'); });
  } else if (a === 'kclaim') {
    const n = Number(btn.dataset.slot);
    armed(btn, () => { busy('Gleiche ab …'); run(cl.claim(n).then((res) => { abgleichKlang(ui, res); return `Platz ${n} gehört jetzt zu diesem Konto und ist abgeglichen.`; }), '', 'ksync'); });
  } else return false;
  return true;
}
