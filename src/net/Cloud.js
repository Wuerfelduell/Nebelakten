// Konto und Cloud-Speicher (Supabase Auth + Tabelle public.nebelakten_saves im Projekt von Würfelduell).
//
// Anmeldung mit E-Mail und Passwort. Dasselbe Konto gilt auch für Würfelduell (gleiches Supabase-Projekt).
// Die Tabelle schützt Row-Level-Security: jedes Konto sieht und schreibt nur seine eigenen Zeilen (Migration
// docs/supabase/nebelakten_saves.sql). supabase-js wird erst geladen, wenn jemand angemeldet ist oder das Konto-Menü
// öffnet; ohne Konto läuft das Spiel wie bisher nur mit dem Browser-Speicher.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { gueltigerCloudStand, IMPORT_MAX } from '../core/Spielstaende.js';

export const AUTH_STORAGE_KEY = 'nebelakten-konto';
const TABLE = 'nebelakten_saves';
const ROW_FIELDS = 'slot,save_rev,client_saved_at,updated_at,prev_client_saved_at';

const uploads = new Map(); // je Konto/Platz in Aufrufreihenfolge schreiben, auch bei langsamer Verbindung
let clientPromise = null;
let user = null;
let recovery = false;
const listeners = new Set();
const emit = () => listeners.forEach((f) => { try { f(user, { recovery }); } catch { /* egal */ } });

/** Liegt eine gespeicherte Anmeldung im Browser (dann lohnt es sich, supabase-js gleich beim Start zu laden)? */
export function hasStoredSession() {
  try { return !!localStorage.getItem(AUTH_STORAGE_KEY); } catch { return false; }
}
const mailFelder = ['access_token', 'refresh_token', 'code', 'provider_token', 'provider_refresh_token', 'error', 'error_description', 'error_code'];
const mailZusatz = ['expires_in', 'expires_at', 'token_type', 'type'];

/** Adresse nach der Mail-Rückkehr. Der Auth-Client liest den ursprünglichen Link zuerst. */
export function cleanMailLink(ort = globalThis.location) {
  if (!ort?.href) return null;
  const url = new URL(ort.href);
  const fragment = new URLSearchParams(url.hash.slice(1));
  const istMail = (p) => mailFelder.some((feld) => p.has(feld)) || p.get('type') === 'recovery';
  const imFragment = istMail(fragment);
  if (!imFragment && !istMail(url.searchParams)) return null;
  for (const feld of [...mailFelder, ...mailZusatz]) {
    url.searchParams.delete(feld);
    if (imFragment) fragment.delete(feld);
  }
  if (imFragment) url.hash = fragment.toString();
  return url.href;
}

/** supabase-js laden und die Anmeldung wiederherstellen. Liefert den Client (oder wirft, wenn offline). */
export function client() {
  if (!clientPromise) {
    clientPromise = (async () => {
      const { createClient } = await import('@supabase/supabase-js');
      const sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: AUTH_STORAGE_KEY, flowType: 'implicit' },
      });
      sb.auth.onAuthStateChange((event, session) => {
        user = session?.user && !session.user.is_anonymous ? session.user : null;
        if (event === 'PASSWORD_RECOVERY') recovery = true;
        if (event === 'SIGNED_OUT') recovery = false;
        emit();
      });
      try {
        const { data } = await sb.auth.getSession();
        user = data?.session?.user && !data.session.user.is_anonymous ? data.session.user : null;
      } finally {
        const clean = cleanMailLink();
        if (clean && typeof history !== 'undefined') history.replaceState(history.state, '', clean);
      }
      return sb;
    })().catch((e) => { clientPromise = null; throw e; });
  }
  return clientPromise;
}

/** Beim Start: nur laden, wenn schon jemand angemeldet ist oder ein Mail-Link geöffnet wurde. */
export async function initCloud() {
  if (!hasStoredSession() && !cleanMailLink()) return null;
  try { await client(); } catch { /* offline: später nochmal */ }
  return user;
}

export const currentUser = () => user;
export const inRecovery = () => recovery;
export function onAuthChange(f) { listeners.add(f); return () => listeners.delete(f); }

/** Supabase-Fehler in einen kurzen deutschen Satz übersetzen (der EN-Text kommt aus dem Wörterbuch). */
export function authErrorText(err) {
  const m = String(err?.message ?? err ?? '').toLowerCase();
  const code = String(err?.code ?? '').toLowerCase();
  if (code === 'invalid_credentials' || m.includes('invalid login')) return 'E-Mail oder Passwort stimmt nicht.';
  if (code === 'email_not_confirmed' || m.includes('not confirmed')) return 'Bitte bestätige zuerst deine E-Mail (Link in der Mail anklicken).';
  if (code === 'user_already_exists' || m.includes('already registered')) return 'Zu dieser E-Mail gibt es schon ein Konto. Melde dich an.';
  if (code === 'weak_password' || m.includes('password should')) return 'Das Passwort ist zu kurz (mindestens 6 Zeichen).';
  if (code === 'email_address_not_authorized' || m.includes('not authorized')) return 'Der Mailversand klappt gerade nicht. Versuche es später nochmal.';
  if (code.includes('rate_limit') || m.includes('rate limit') || m.includes('security purposes')) return 'Zu viele Versuche. Warte ein paar Minuten.';
  if (code === 'validation_failed' || m.includes('invalid email') || m.includes('unable to validate email')) return 'Diese E-Mail-Adresse ist ungültig.';
  if (m.includes('fetch') || m.includes('network') || m.includes('timeout')) return 'Keine Verbindung zum Server.';
  return 'Das hat nicht geklappt. Versuche es später nochmal.';
}

/** Öffentliche Browserfassung: Mail-Links der Steam-Fassung führen hierher (app://nebelakten öffnet kein Browser). */
export const WEB_URL = 'https://wuerfelduell.github.io/Nebelakten/';
/** Rücksprung aus Bestätigungs-/Passwort-Mails: die eigene Seite, in der Desktop-Fassung die Browserfassung. */
export const redirectUrl = (ort = globalThis.location, desktop = !!globalThis.nebelDesktop) => {
  if (desktop || (ort && !/^https?:$/.test(ort.protocol))) return WEB_URL;
  return ort ? ort.origin + ort.pathname : undefined;
};

export async function signIn(email, password) {
  const sb = await client();
  const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
  user = data.user;
  emit();
  return user;
}

/** Konto anlegen. Rückgabe { needsConfirm }: meist muss die E-Mail erst bestätigt werden. */
export async function signUp(email, password) {
  const sb = await client();
  const { data, error } = await sb.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: redirectUrl() } });
  if (error) throw error;
  // Supabase verrät nicht, ob die Adresse schon existiert: dann kommt ein Nutzer ohne Identitäten zurück
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) throw Object.assign(new Error('already registered'), { code: 'user_already_exists' });
  if (data.session) { user = data.user; emit(); return { needsConfirm: false }; }
  return { needsConfirm: true };
}

export async function resetPassword(email) {
  const sb = await client();
  const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: redirectUrl() });
  if (error) throw error;
}

export async function updatePassword(password) {
  const sb = await client();
  const { error } = await sb.auth.updateUser({ password });
  if (error) throw error;
  recovery = false;
  emit();
}

export async function signOut() {
  const sb = await client();
  await sb.auth.signOut({ scope: 'local' });
  user = null;
  recovery = false;
  emit();
}

/** Übersicht der Cloud-Plätze (ohne die großen Spielstände). */
export async function listSaves() {
  const sb = await client();
  if (!user) return [];
  const { data, error } = await sb.from(TABLE).select(ROW_FIELDS).eq('user_id', user.id).order('slot');
  if (error) throw error;
  return data ?? [];
}

/** Begrenze die vom Browser dekodierten Bytes, bevor PostgREST den gesamten Text als JSON einliest. */
export function begrenzteSpielstandAntwort(response, max = IMPORT_MAX) {
  if (!response.body) return response;
  if (Number(response.headers.get('content-length')) > max) {
    response.body.cancel().catch(() => {});
    return new Response(null, { status: 413 });
  }
  let bytes = 0;
  const body = response.body.pipeThrough(new TransformStream({
    transform(chunk, controller) {
      bytes += chunk.byteLength;
      if (bytes > max) throw new RangeError('Spielstand zu groß');
      controller.enqueue(chunk);
    },
  }));
  return new Response(body, response);
}

const fetchSpielstand = async (input, init) => begrenzteSpielstandAntwort(await fetch(input, init));

/** Spielstand eines Platzes holen (prev = die Sicherung in der Cloud). */
export async function downloadSave(slot, { prev = false } = {}) {
  const sb = await client();
  if (!user) return null;
  const col = prev ? 'prev_payload' : 'payload';
  const { data, error } = await sb.from(TABLE, { fetch: fetchSpielstand }).select(col).eq('user_id', user.id).eq('slot', slot).maybeSingle();
  if (error) throw error;
  const stand = data?.[col];
  return gueltigerCloudStand(stand) ? stand : null;
}

export async function uploadSave(slot, stand) {
  const sb = await client();
  if (!user) throw new Error('nicht angemeldet');
  const row = {
    user_id: user.id,
    slot,
    payload: JSON.parse(JSON.stringify(stand)),
    save_rev: stand.rev ?? 0,
    client_saved_at: new Date(Number.isFinite(stand.savedAt) ? stand.savedAt : Date.now()).toISOString(),
  };
  const key = `${row.user_id}:${slot}`;
  const previous = uploads.get(key) ?? Promise.resolve();
  const upload = previous.catch(() => {}).then(async () => {
    const { error } = await sb.from(TABLE).upsert(row, { onConflict: 'user_id,slot' });
    if (error) throw error;
  });
  uploads.set(key, upload);
  try { await upload; }
  finally { if (uploads.get(key) === upload) uploads.delete(key); }
}

/**
 * Cloud-Stand eines Platzes löschen. account (Codex-Gesamtprüfung 12.12.): das Konto, dem der gelöschte Platz gehört;
 * ist inzwischen ein anderes angemeldet, wird nichts gelöscht. Läuft in derselben Warteschlange wie das Hochladen des
 * Platzes, damit ein noch laufender Upload den gelöschten Stand nicht danach wieder anlegt (und umgekehrt).
 */
export async function deleteSave(slot, { account } = {}) {
  const sb = await client();
  if (!user) throw new Error('nicht angemeldet');
  if (account && user.id !== account) throw new Error('anderes Konto');
  const userId = user.id;
  const key = `${userId}:${slot}`;
  const previous = uploads.get(key) ?? Promise.resolve();
  const job = previous.catch(() => {}).then(async () => {
    const { error } = await sb.from(TABLE).delete().eq('user_id', userId).eq('slot', slot);
    if (error) throw error;
  });
  uploads.set(key, job);
  try { await job; }
  finally { if (uploads.get(key) === job) uploads.delete(key); }
}
