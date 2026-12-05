// Lexikon-Reiter im Notizbuch (Daten: data/lexikon.js, Freischaltung: core/Lexikon.js).
// Kurze Erklärungen der Spielsysteme, nach Gruppen, mit Suchfeld. Gesperrte Einträge zeigen sich nur als Anzahl,
// damit nichts verraten wird, was man noch nicht getroffen hat. Gegner stehen im Bestiarium.
import { getLang, lookup } from '../core/I18n.js';
import { esc } from './esc.js';

/** Suchtext: deutsch und (auf Englisch) die Übersetzung, damit man in beiden Sprachen findet. */
const suchtext = (...teile) => teile.flatMap((t) => [t, getLang() === 'en' ? lookup(t) : null]).filter(Boolean).join(' ').toLowerCase();

export function lexikonSeite(st, query = '') {
  const gruppen = st.lexikonListe();
  const alle = gruppen.flatMap((g) => g.eintraege);
  const frei = alle.filter((e) => e.frei);
  const name = (id) => alle.find((e) => e.id === id);
  const karten = gruppen.map((g) => {
    const offen = g.eintraege.filter((e) => e.frei);
    const zu = g.eintraege.length - offen.length;
    if (!offen.length && !zu) return '';
    const items = offen.map((e) => {
      const siehe = (e.siehe ?? []).map(name).filter((x) => x?.frei);
      return `<li class="lex-eintrag${e.neu ? ' neu' : ''}" data-lex="${e.id}" data-lex-text="${esc(suchtext(e.name, e.text))}">
        <b>${esc(e.name)}</b>${e.neu ? ' <span class="lex-neu">neu</span>' : ''}
        <p>${esc(e.text)}</p>
        ${siehe.length ? `<div class="lex-siehe"><span class="muted">Siehe auch:</span> ${siehe.map((x) => `<button class="small lex-link" data-lex-goto="${x.id}">${esc(x.name)}</button>`).join(' ')}</div>` : ''}</li>`;
    }).join('');
    return `<section class="lex-gruppe" data-lex-gruppe="${g.id}"><h3>${esc(g.name)} <span class="muted">${offen.length}/${g.eintraege.length}</span></h3>
      <ul class="lex-liste">${items}</ul>${zu ? `<p class="muted lex-zu">${zu === 1 ? 'Ein Eintrag ist' : `${zu} Einträge sind`} noch unentdeckt.</p>` : ''}</section>`;
  }).join('');
  return `<div class="lexikon"><div class="beast-searchbar lex-searchbar"><input type="search" class="lex-search" placeholder="Begriff suchen …" value="${esc(query)}" aria-label="Lexikon durchsuchen">
      <span class="muted lex-count"></span></div>
    <p class="muted lex-regel">Neue Einträge erscheinen, sobald du einem System zum ersten Mal begegnest. ${frei.length} von ${alle.length} entdeckt. Gegner findest du im Bestiarium.</p>
    ${karten}<p class="empty lex-none" hidden>Kein entdeckter Eintrag passt.</p></div>`;
}

/** Suche anwenden: Einträge und leere Gruppen ausblenden. */
export function filterLexikon(el, query) {
  const q = (query ?? '').trim().toLowerCase();
  const items = [...el.querySelectorAll('.lex-eintrag')];
  let shown = 0;
  for (const li of items) {
    const hit = !q || li.dataset.lexText.includes(q);
    li.hidden = !hit;
    if (hit) shown++;
  }
  for (const sec of el.querySelectorAll('.lex-gruppe')) {
    const any = [...sec.querySelectorAll('.lex-eintrag')].some((li) => !li.hidden);
    sec.hidden = !!q && !any;
    const zu = sec.querySelector('.lex-zu');
    if (zu) zu.hidden = !!q;
  }
  const count = el.querySelector('.lex-count');
  if (count) count.textContent = q ? `${shown} von ${items.length}` : `${items.length} Einträge`;
  const none = el.querySelector('.lex-none');
  if (none) none.hidden = shown > 0;
}

/** Suchfeld und „Siehe auch“ verdrahten. ui.lexQuery hält den Suchbegriff über Neuzeichnen hinweg. */
export function bindLexikon(ui, el) {
  const search = el.querySelector('.lex-search');
  if (!search) return;
  filterLexikon(el, ui.lexQuery);
  search.oninput = () => { ui.lexQuery = search.value; filterLexikon(el, ui.lexQuery); };
  // Tippen darf weder Notizbuch-Tasten noch die Laufsteuerung auslösen; Esc verlässt das Feld
  search.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') search.blur(); };
  search.onkeyup = (e) => e.stopPropagation();
  el.querySelectorAll('[data-lex-goto]').forEach((b) => {
    b.onclick = () => {
      ui.lexQuery = '';
      search.value = '';
      filterLexikon(el, '');
      const ziel = el.querySelector(`[data-lex="${b.dataset.lexGoto}"]`);
      if (!ziel) return;
      ziel.scrollIntoView({ block: 'center', behavior: 'smooth' });
      ziel.classList.remove('blink');
      void ziel.offsetWidth; // Animation neu starten
      ziel.classList.add('blink');
    };
  });
  ui.state.lexikonGelesen();
}
