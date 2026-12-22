/**
 * Freunde & Koop-Einladungen (Konto nötig):
 * - Hauptmenü-Ansicht 'freunde': eigener Anzeigename und Freundescode, Freund hinzufügen (Name oder Code),
 *   Anfragen annehmen/ablehnen, Freundesliste mit Online-Status, entfernen.
 * - Einladungs-Leiste im Hauptmenü (Hauptseite, Zu zweit spielen, Online beitreten): Annehmen tritt dem Raum bei.
 * - Pausemenü → Online zu zweit: Freunde direkt einladen (öffnet den Raum, falls er noch zu ist).
 * Die Arbeit macht ui.friends (src/main.js), die Datenbank-Aufrufe stehen in src/net/Freunde.js.
 */
import { splitFriends, friendStatus, isOnline, nameProblem, cleanName } from '../core/Freunde.js';
import { esc } from './esc.js';

const btn = (act, label, { uid = '', cls = '', armedLabel = false } = {}) =>
  `<button class="tm-item tm-btn ${cls}" data-act="${act}"${uid ? ` data-uid="${esc(uid)}"` : ''}${armedLabel ? ` data-label="${esc(label)}"` : ''}><span class="tm-label">${label}</span></button>`;
const dot = (on) => `<span class="fr-dot${on ? ' on' : ''}" aria-hidden="true"></span>`;

/** Unterzeile am Menüpunkt „Freunde“. */
export function freundeSub(ui) {
  const fr = ui.friends;
  if (!fr?.user()) return 'Mit Konto: Freunde direkt zum Koop einladen';
  const { incoming, friends } = splitFriends(fr.list() ?? []);
  const on = friends.filter((f) => isOnline(f)).length;
  if (incoming.length) return incoming.length === 1 ? '1 neue Anfrage' : `${incoming.length} neue Anfragen`;
  if (!fr.list()) return 'Freundesliste und Einladungen';
  return friends.length ? `${on} von ${friends.length} online` : 'Noch keine Freunde';
}

/** Einladungen an mich als Leiste (oben im Hauptmenü). */
export function inviteBanner(ui) {
  const inv = ui.friends?.invites?.() ?? [];
  if (!inv.length) return '';
  return `<div class="fr-invites">${inv.map((i) => `<div class="fr-invite">
      <div class="fr-invtext"><b data-no-tr>${esc(i.display_name)}</b> <span>lädt dich zum Koop ein.</span></div>
      <div class="tm-slotbtns">${btn('frinvja', 'Annehmen', { uid: i.from_user, cls: 'tm-primary' })}${btn('frinvnein', 'Ablehnen', { uid: i.from_user })}</div>
    </div>`).join('')}</div>`;
}

function friendCard(f, buttons) {
  const on = f.status === 'accepted' && isOnline(f);
  return `<div class="tm-slot fr-card${on ? ' online' : ''}">
    <div class="tm-slotmain">
      <div class="tm-slotname">${f.status === 'accepted' ? dot(on) : ''}<span data-no-tr>${esc(f.display_name)}</span></div>
      <div class="tm-slotinfo">${esc(friendStatus(f))}</div>
      <div class="tm-slotbtns">${buttons}</div>
    </div>
  </div>`;
}

/** Inhalt der Hauptmenü-Ansicht 'freunde'. item(act, label, opts) kommt aus TitleMenu. */
export function freundeBody(ui, notice, item) {
  const fr = ui.friends;
  const back = item('back', 'Zurück', { cls: 'tm-back', attrs: `data-back="${ui.freundeBack ?? 'koop'}"` });
  const head = `<h3 class="tm-head">Freunde</h3>${notice ? `<p class="tm-notice fr-notice">${esc(notice)}</p>` : ''}`;
  if (!fr?.user()) {
    return `${head}
      <p class="tm-text tm-small">Mit einem Konto bekommst du einen Anzeigenamen und einen Freundescode. Darüber fügst du Freunde hinzu, siehst, wer gerade online ist, und lädst sie mit einem Klick in deine Koop-Runde ein. Online beitreten mit Raumcode geht auch ohne Konto.</p>
      <nav class="tm-menu">${item('konto', 'Zum Konto', { cls: 'tm-primary' })}${back}</nav>`;
  }
  const p = fr.profile();
  if (!p) {
    return `${head}<p class="tm-text muted">${fr.error() ? esc(fr.error()) : 'Lade dein Profil …'}</p>
      <nav class="tm-menu tm-row">${item('frladen', 'Neu laden')}${back}</nav>`;
  }
  const list = fr.list();
  const { incoming, friends, outgoing } = splitFriends(list ?? []);
  const section = (title, rows) => (rows ? `<h4 class="fr-sub">${title}</h4><div class="tm-slots fr-list">${rows}</div>` : '');
  return `${head}
    <p class="tm-text tm-small">Du heißt <b data-no-tr>${esc(p.display_name)}</b> · Dein Freundescode: <b class="fr-code" data-no-tr>${esc(p.friend_code)}</b></p>
    <div class="konto-form fr-form">
      <label class="konto-lab"><span>Anzeigename</span><input class="cloud-input fr-name" type="text" maxlength="20" autocomplete="off" spellcheck="false" value="${esc(ui.frNameDraft ?? p.display_name)}" data-no-tr></label>
      ${item('frname', 'Name speichern', { cls: 'tm-btn fr-inline' })}
      <label class="konto-lab"><span>Name oder Freundescode</span><input class="cloud-input fr-add" type="text" maxlength="20" autocomplete="off" spellcheck="false" value="${esc(ui.frAddDraft ?? '')}" data-no-tr></label>
      ${item('frneu', 'Freund hinzufügen', { cls: 'tm-primary fr-inline' })}
    </div>
    ${section('Anfragen an dich', incoming.map((f) => friendCard(f, btn('frja', 'Annehmen', { uid: f.user_id, cls: 'tm-primary' }) + btn('frnein', 'Ablehnen', { uid: f.user_id }))).join(''))}
    ${list ? (friends.length ? section('Deine Freunde', friends.map((f) => friendCard(f, btn('frweg', 'Entfernen', { uid: f.user_id, armedLabel: true }))).join(''))
      : '<p class="tm-text muted tm-small">Noch keine Freunde. Gib oben den Namen oder Freundescode eines Freundes ein.</p>')
      : '<p class="tm-text muted">Lade die Freundesliste …</p>'}
    ${section('Gesendete Anfragen', outgoing.map((f) => friendCard(f, btn('frweg', 'Zurückziehen', { uid: f.user_id, armedLabel: true }))).join(''))}
    <nav class="tm-menu tm-row">${item('frladen', 'Aktualisieren')}${back}</nav>
    <p class="tm-text muted tm-small">Einladen kannst du im Spiel: Esc → Online zu zweit. Eingeladene Freunde sehen die Einladung im Hauptmenü.</p>`;
}

/** Eingabefelder: Enter löst den passenden Knopf aus, Esc verlässt das Feld. */
export function bindFreunde(ui, el, act) {
  const name = el.querySelector('.fr-name');
  const add = el.querySelector('.fr-add');
  name?.addEventListener('input', () => { ui.frNameDraft = name.value; });
  add?.addEventListener('input', () => { ui.frAddDraft = add.value; });
  for (const [input, which] of [[name, 'frname'], [add, 'frneu']]) {
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); const b = el.querySelector(`[data-act=${which}]`); if (b) act(b); }
      else if (e.key === 'Escape') { e.preventDefault(); input.blur(); }
    });
  }
}

const FR_ACTS = new Set(['frname', 'frneu', 'frja', 'frnein', 'frweg', 'frladen', 'frinvja', 'frinvnein']);

/**
 * Aktionen im Hauptmenü. re(opts) zeichnet die aktuelle Ansicht neu, join(code) tritt einem Raum bei.
 * Gibt true zurück, wenn die Aktion hierher gehörte.
 */
export function freundeAct(ui, a, b, el, re, armed, join) {
  const fr = ui.friends;
  if (!fr || !FR_ACTS.has(a)) return false;
  const uid = b.dataset.uid;
  const busy = () => { const l = b.querySelector('.tm-label'); if (l) l.textContent = 'Einen Moment …'; b.disabled = true; };
  const run = (p, focus) => p.then((msg) => re({ notice: msg ?? '', focus }), (e) => re({ notice: fr.errorText(e), focus }));
  if (a === 'frname') {
    const n = cleanName(el.querySelector('.fr-name')?.value ?? ui.frNameDraft ?? '');
    const bad = nameProblem(n);
    if (bad) { re({ notice: bad, focus: a }); return true; }
    busy();
    run(fr.setName(n).then(() => { ui.frNameDraft = null; return 'Name gespeichert.'; }), a);
  } else if (a === 'frneu') {
    const q = (el.querySelector('.fr-add')?.value ?? ui.frAddDraft ?? '').trim();
    if (q.length < 3) { re({ notice: 'Gib den genauen Namen oder den Freundescode deines Freundes ein.', focus: a }); return true; }
    busy();
    run(fr.add(q).then((msg) => { ui.frAddDraft = ''; return msg; }), a);
  } else if (a === 'frja' || a === 'frnein') {
    busy();
    run(fr.answer(uid, a === 'frja').then(() => (a === 'frja' ? 'Ihr seid jetzt befreundet.' : 'Anfrage abgelehnt.')), 'frladen');
  } else if (a === 'frweg') {
    armed(b, () => { busy(); run(fr.remove(uid).then(() => 'Entfernt.'), 'frladen'); });
  } else if (a === 'frladen') {
    busy();
    run(fr.refresh().then(() => ''), 'frladen');
  } else if (a === 'frinvja') {
    const inv = fr.takeInvite(uid);
    if (!inv) { re({ notice: 'Diese Einladung ist abgelaufen.' }); return true; }
    join(inv.room_code);
  } else if (a === 'frinvnein') {
    fr.declineInvite(uid);
    re({});
  }
  return true;
}

/** Pausemenü → Online zu zweit: Freunde zum Einladen (rechte Seite). */
export function pauseInviteHtml(ui) {
  const fr = ui.friends;
  if (!fr) return '';
  if (!fr.user()) return '<p class="pm-lead muted tm-small">Mit einem Konto lädst du Freunde direkt ein, ohne Code (Hauptmenü → Extras → Konto &amp; Cloud).</p>';
  const list = fr.list();
  if (!list) return '<p class="pm-lead muted tm-small">Lade deine Freunde …</p>';
  const { friends } = splitFriends(list);
  if (!friends.length) return '<p class="pm-lead muted tm-small">Noch keine Freunde. Im Hauptmenü unter Zu zweit spielen → Freunde fügst du welche hinzu.</p>';
  const sent = fr.invitedAt?.() ?? {};
  return `<h4 class="fr-sub">Freunde einladen</h4><div class="fr-plist">${friends.map((f) => {
    const on = isOnline(f);
    const done = sent[f.user_id] && Date.now() - sent[f.user_id] < 600000;
    return `<div class="fr-prow${on ? ' online' : ''}">${dot(on)}<span class="fr-pname" data-no-tr>${esc(f.display_name)}</span><small class="muted">${esc(friendStatus(f))}</small>
      ${btn('netinvite', done ? 'Nochmal einladen' : 'Einladen', { uid: f.user_id, cls: done ? '' : 'tm-primary' })}</div>`;
  }).join('')}</div>`;
}
