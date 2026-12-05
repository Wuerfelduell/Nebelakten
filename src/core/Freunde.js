// Freunde & Einladungen: reine Logik (ohne Netz), damit sie in Node getestet werden kann.
// Die Datenbank-Seite steht in docs/supabase/nebelakten_freunde.sql, die Aufrufe in src/net/Freunde.js.

/** Lebenszeichen alle 30 s (im Hintergrund drosselt der Browser auf ~1/min); online heißt: in den letzten 150 s gemeldet. */
export const PING_MS = 30000;
export const ONLINE_MS = 150000;

/** Name: 3–20 Zeichen, Buchstaben/Ziffern, innen auch Leerzeichen, Punkt, Strich, Unterstrich (wie in der Datenbank). */
const NAME_RE = /^[A-Za-z0-9ÄÖÜäöüß][A-Za-z0-9ÄÖÜäöüß _.-]*[A-Za-z0-9ÄÖÜäöüß]$/;
export function cleanName(raw) {
  return String(raw ?? '').replace(/\s+/g, ' ').trim();
}
/** Gibt den Grund zurück, warum ein Name nicht geht, sonst ''. */
export function nameProblem(raw) {
  const n = cleanName(raw);
  if (n.length < 3) return 'Der Name braucht mindestens 3 Zeichen.';
  if (n.length > 20) return 'Der Name darf höchstens 20 Zeichen haben.';
  if (!NAME_RE.test(n)) return 'Erlaubt sind Buchstaben, Ziffern, Leerzeichen, Punkt, Strich und Unterstrich.';
  return '';
}
/** Bereits gewählte Kontonamen übernehmen. Ohne Namen vergibt die Datenbank einen neutralen Ermittlernamen. */
export function suggestName(user) {
  const meta = user?.user_metadata ?? {};
  // Ältere Registrierungen haben die ersten 24 Zeichen des Mailpräfixes als display_name hinterlegt.
  const alterMailname = String(user?.email ?? '').split('@')[0].slice(0, 24);
  const name = [meta.display_name, meta.username, meta.name].find((s) =>
    typeof s === 'string' && s && !s.includes('@') && s.toLowerCase() !== alterMailname.toLowerCase());
  return (name ?? '').replace(/[^A-Za-z0-9ÄÖÜäöüß_.-]/g, '').slice(0, 16);
}

/** Freundescode: sechs Zeichen ohne I, O, 0, 1. */
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const looksLikeFriendCode = (raw) => {
  const s = String(raw ?? '').replace(/\s/g, '').toUpperCase();
  return s.length === 6 && [...s].every((c) => CODE_CHARS.includes(c));
};

function lastSeenAge(f, now) {
  if (!f?.last_seen) return Infinity;
  const age = now - new Date(f.last_seen).getTime();
  return Number.isFinite(age) && age >= -ONLINE_MS ? age : Infinity;
}

/** Ist ein Freund gerade online? */
export function isOnline(f, now = Date.now()) {
  return lastSeenAge(f, now) < ONLINE_MS;
}

/** Kurzer Status-Text für die Freundesliste. */
export function friendStatus(f, now = Date.now()) {
  if (f.status !== 'accepted') return f.incoming ? 'möchte dein Freund sein' : 'Anfrage gesendet';
  if (isOnline(f, now)) {
    return {
      menu: 'online · im Hauptmenü',
      spiel: 'online · spielt',
      raum: 'online · hat einen Raum offen',
      koop: 'online · spielt zu zweit',
    }[f.activity] ?? 'online';
  }
  const age = lastSeenAge(f, now);
  if (!Number.isFinite(age)) return 'offline';
  const min = Math.floor(age / 60000);
  if (min < 60) return `zuletzt vor ${Math.max(1, min)} Min.`;
  const h = Math.floor(min / 60);
  if (h < 24) return `zuletzt vor ${h} Std.`;
  const d = Math.floor(h / 24);
  return d === 1 ? 'zuletzt gestern' : `zuletzt vor ${d} Tagen`;
}

/** Liste aufteilen: Anfragen an mich, Freunde (online zuerst, dann nach Name), meine offenen Anfragen. */
export function splitFriends(list, now = Date.now()) {
  const byName = (a, b) => String(a.display_name).localeCompare(String(b.display_name), 'de', { sensitivity: 'base' });
  const rows = Array.isArray(list) ? list : [];
  const friends = rows.filter((f) => f.status === 'accepted').sort((a, b) => (isOnline(b, now) - isOnline(a, now)) || byName(a, b));
  return {
    incoming: rows.filter((f) => f.status !== 'accepted' && f.incoming).sort(byName),
    friends,
    outgoing: rows.filter((f) => f.status !== 'accepted' && !f.incoming).sort(byName),
  };
}

/** Antwort von nebelakten_add_friend in einen Satz übersetzen (Name steht getrennt, damit das Wörterbuch greift). */
export function addFriendText(result) {
  return {
    sent: 'Anfrage geschickt. Sobald dein Freund annimmt, steht er in deiner Liste.',
    accepted: 'Ihr seid jetzt befreundet.',
    pending: 'Du hast schon eine Anfrage geschickt.',
    already: 'Ihr seid schon befreundet.',
    self: 'Das bist du selbst.',
    notfound: 'Niemand mit diesem Namen oder Code gefunden. Achte auf die genaue Schreibweise.',
    limit: 'Zu viele offene Anfragen. Warte, bis jemand antwortet.',
    noprofile: 'Dein Profil wird noch angelegt. Versuche es gleich nochmal.',
  }[result] ?? 'Das hat nicht geklappt. Versuche es später nochmal.';
}

/** Was meldet das Spiel als Tätigkeit? */
export function activityOf({ started = false, hosting = false, guest = false, hostConnected = false } = {}) {
  if (guest || hostConnected) return 'koop';
  if (hosting) return 'raum';
  return started ? 'spiel' : 'menu';
}

/** Offene Einladungen: abgelaufene raus, je Absender nur die neueste, abgelehnte (dismissed) ausblenden. */
export function liveInvites(invites, dismissed = new Set(), now = Date.now()) {
  const seen = new Set();
  return (Array.isArray(invites) ? invites : [])
    .filter((i) => i && new Date(i.expires_at).getTime() > now)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .filter((i) => { if (seen.has(i.from_user)) return false; seen.add(i.from_user); return true; })
    .filter((i) => !dismissed.has(`${i.from_user}:${i.room_code}`));
}
