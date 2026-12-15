import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { liesFenster } from './fenster.mjs';

export function vermerkeFall(b, beleg) {
  // Archiv und Abschlusstafel verwenden unterschiedliche Trennzeichen.
  const titel = text => text.replaceAll(' · ', ' – ');
  if (!beleg || b.meilensteine.some(m => titel(m.beleg) === titel(beleg))) return false;
  b.meilensteine.push({ schritt: b.schritte, beleg });
  return true;
}

// Auch für den Abschlussbericht nur das sichtbare Fenster lesen.
export async function nachlese(page) {
  const s = await liesFenster(page);
  return {
    karte: s.ort || null,
    kapitel: s.kapitelText?.match(/Kapitel\s+(\d+|[IVX]+)/i)?.[1] ?? null,
    spieluhr: s.uhr.match(/\b\d\d:\d\d\b/)?.[0] ?? null,
    tag: s.uhr.match(/\bTag\s+(\d+)/i)?.[1] ?? null,
  };
}

export function beobachte(page, origin, abschnitt, fehler) {
  const meldung = (art, text) => fehler.push({ schritt: abschnitt(), art, text });
  page.on('pageerror', e => meldung('Seitenfehler', e.stack ?? e.message));
  page.on('crash', () => meldung('Absturz', 'Der Browser-Tab ist abgestürzt.'));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const url = m.location().url;
    if (url && !url.startsWith(origin + '/')) return;
    if (!/ERR_CACHE_MISS|ERR_ABORTED|net::ERR_FAILED.*sw\.js/.test(m.text())) meldung('Konsole', m.text());
  });
  page.on('response', r => {
    if (r.status() >= 400 && r.url().startsWith(origin + '/')) meldung('HTTP', r.status() + ' ' + r.url());
  });
}

const prozent = (n, gesamt) => gesamt ? (100 * n / gesamt).toFixed(1).replace('.', ',') + ' %' : '–';
const ort = p => p ? [Math.round(p.x), Math.round(p.y)].join(', ') : 'unbekannt';
export async function schreibeBericht(ordner, b) {
  const n = b.nachlese;
  const md = ['# Spielerprobe · ' + b.ziel, '',
    '**' + b.ergebnis + '**' + (b.beleg ? ' · ' + b.beleg : ''), '',
    '- Profil ' + b.profil + ', Seed ' + b.seed + (b.einstieg ? ', Einstieg ' + b.einstieg : ''),
    '- ' + (n?.kapitel ? 'Kapitel ' + n.kapitel + ' · ' : '') + 'Letzter Wegweiser „' + (b.wegweiser || '–') + '“',
    '- Laufzeit ' + b.echtSekunden + ' s, Spieluhr ' + (n?.spieluhr ?? '–') + ', Tag ' + (n?.tag ?? '–'),
    '- ' + b.schritte + ' Schritte im Weltlauf' + (b.orte.length ? ' durch ' + b.orte.join(' → ') : '')];
  if (b.sackgasse?.fund) md.splice(2, 0,
    '> [!WARNING]', '> **Bekannter Fund ' + b.sackgasse.fund + ' · Sackgasse (echt)**',
    '> Das Spielziel wurde nicht erreicht. Beleg in `docs/qa/spielerbot_NB.md` und im Artefakt `spielerbot-ergebnis`.', '');
  else if (b.sackgasse) md.splice(2, 0,
    '> [!CAUTION]', '> **Ursache offen** · Bild, Wegweiser und letzte Aktionen prüfen. Auch ein Bot-Fehler kann den Stillstand erklären.', '');
  if (b.kampfwand) md.splice(2, 0,
    '> [!WARNING]', '> **Kampf-Wand bei ' + b.kampfwand + '** · drei Ohnmachten in Folge. Das Spielziel wurde nicht erreicht.', '');
  if (b.fehler.some(e => e.art === 'Absturz' || e.art === 'Seitenfehler')) md.splice(2, 0,
    '> [!CAUTION]', '> **Lauf fehlgeschlagen** · Die Einzelheiten stehen unter „Browserfehler“.', '');
  if (b.meilensteine?.length) md.push('', '## Erreicht', '', ...b.meilensteine.map(m => '- Schritt ' + m.schritt + ' · ' + m.beleg));
  md.push('', '## Sackgassen', '');
  if (b.sackgasse) {
    const s = b.sackgasse;
    md.push(s.grund, '', 'Wegweiser „' + (s.wegweiser || '–') + '“. Karte ' + (s.karte ?? '–') + ', Position ' + ort(s.position) + '.',
      '', 'Sichtbare Ziele im letzten Weltbild · ' + (s.sichtbareZiele.join(', ') || '–'));
    if (s.hinweis) md.push('', 'Aktuelle Anzeige · ' + s.hinweis);
    if (s.letzteNotiz) md.push('', 'Letzte Notiz · ' + s.letzteNotiz);
    md.push('', ...s.aktionen.map(a => '- ' + a));
    if (s.kennung) md.push('', 'Kennung der Stelle `' + s.kennung + '`.');
    if (b.fotos.at(-1)?.schritt === b.schritte) md.push('', '[Bild vom Abbruch](' + b.fotos.at(-1).datei + ')');
  } else md.push('Keine gemeldet.');
  md.push('', '## Gesperrte Antworten', '', ...(b.sperren.length ? b.sperren.map(s => '- ' + s.sprecher + ' · ' + s.option + ' · ' + s.grund) : ['Keine beobachtet.']));
  md.push('', '## Weg blockiert', '', ...(b.blockiert.length ? b.blockiert.map(s =>
    '- ' + s.karte + ' · Kachel (' + ort(s.kachel) + ') · ' + s.ziel + ' · ' + s.ursache + ' (' + s.versuche + ' Versuche)') : ['Keine gemeldet.']));
  md.push('', '## Kämpfe', '');
  if (b.kaempfe.length) {
    md.push('| Gegner | Versuche | Siege | Siegquote | Abgewehrt | Abwehrquote | Kassiert | Heiltränke | Verbände |',
      '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
    for (const k of b.kaempfe) md.push('| ' + [k.gegner, k.versuche, k.siege, prozent(k.siege, k.versuche),
      k.abgewehrt + '/' + k.schlaege, prozent(k.abgewehrt, k.schlaege), k.kassierteTreffer, k.traenke, k.verbaende].join(' | ') + ' |');
    md.push('', '| Angriffstakt | Gut | Perfekt | Meisterhaft | Verfehlt |', '| --- | ---: | ---: | ---: | ---: |');
    for (const k of b.kaempfe) md.push('| ' + [k.gegner, k.angriffe.good, k.angriffe.perfect, k.angriffe.meister, k.angriffe.miss].join(' | ') + ' |');
  } else md.push('Keinen Kampf beobachtet.');
  if (b.kampfwand) {
    md.push('', '**Kampf-Wand bei ' + b.kampfwand + '** · drei Ohnmachten in Folge.', '',
      ...(b.kampfenden ?? []).filter(a => a.includes(' · ' + b.kampfwand + ' · ')).slice(-3).map(a => '- ' + a));
  }
  if (b.kampfwand || b.ergebnis === 'Absturz') {
    const w = b.letzteWelt;
    if (w?.karte) md.push('', 'Letztes Weltbild · ' + w.karte + ', Position ' + ort(w.position) +
      ', sichtbare Ziele · ' + (w.sichtbareZiele.join(', ') || '–'));
    md.push('', 'Letzte Aktionen', '', ...(b.letzteAktionen ?? []).map(a => '- ' + a));
    if (b.fotos.at(-1)?.schritt === b.schritte) md.push('', '[Bild nach dem letzten Versuch](' + b.fotos.at(-1).datei + ')');
  }
  if (b.handel?.kaeufe.length || b.handel?.vorBossen.length) {
    md.push('', '## Einkäufe', '');
    for (const k of b.handel.kaeufe) md.push('- ' + k.haendler + ' · ' + k.ware + ' für ' + k.schilling + ' Schilling, danach ' + k.restgeld + ' Schilling.');
    for (const h of b.handel.vorBossen) md.push('- ' + h.wegweiser + ' · ' + h.grund +
      ' Heiltränke ' + (h.bestand.Heiltrank ?? 'unbekannt') + ', Ruhetee ' + (h.bestand.Ruhetee ?? 'unbekannt') + '.');
  }
  if (b.messreihe) md.push('', 'Eigenständige Kampfversuche mit demselben Spielstand · ' + b.messreihe.versuche + ' von ' + b.messreihe.n + ' bestätigt.',
    ...b.messreihe.fehler.map(s => '- ' + s));
  if (b.bossliste) {
    md.push('', '## Bosse K1–K3', '', '| Kapitel | Begegnung | Gegner-ID | Siege / Versuche im Lauf | Siegquote | Separate Messreihe |',
      '| ---: | --- | --- | ---: | ---: | --- |');
    for (const boss of b.bossliste) {
      const k = b.kaempfe.find(k => k.id === boss.id || k.gegner === boss.name);
      const m = b.messreihen?.[boss.id];
      md.push('| ' + [boss.kapitel, boss.name, '`' + boss.id + '`', k ? k.siege + ' / ' + k.versuche : 'ohne Messung',
        k ? prozent(k.siege, k.versuche) : '–', m ? '[' + m.siege + '/' + m.versuche + ' · ' + prozent(m.siege, m.versuche) + '](bossproben/' + boss.id + '/bericht.md)' : 'ohne Messung'].join(' | ') + ' |');
    }
  }
  md.push('', '## Browserfehler', '', ...(b.fehler.length ? b.fehler.map(e => '- Schritt ' + e.schritt + ' · ' + e.art + ' · ' + e.text) : ['Keine beobachtet.']),
    '', '## Fotos', '', ...b.fotos.map(f => '- [' + f.bildtext + '](' + f.datei + ')'), '');
  await Promise.all([writeFile(join(ordner, 'bericht.md'), md.join('\n')), writeFile(join(ordner, 'bericht.json'), JSON.stringify(b, null, 2) + '\n')]);
}

// Eigenständige Aufrufe für einzelne Gegner ergänzen den Weltbericht. Es
// zählen nur echte Versuche mit demselben Profil und Startwert.
export async function messeZusammen(basis, weltbericht) {
  if (!weltbericht) {
    try { weltbericht = JSON.parse(await readFile(join(basis, 'bericht.json'), 'utf8')); }
    catch (e) { if (e.code === 'ENOENT') return; throw e; }
  }
  if (!weltbericht.bossliste) return;
  weltbericht.messreihen = {};
  for (const boss of weltbericht.bossliste) {
    let b;
    try { b = JSON.parse(await readFile(join(basis, 'bossproben', boss.id, 'bericht.json'), 'utf8')); }
    catch (e) { if (e.code === 'ENOENT') continue; throw e; }
    const m = b.messreihe;
    if (m?.id !== boss.id || m.profil !== weltbericht.profil || m.seed !== weltbericht.seed) continue;
    const k = m.kaempfe.find(k => k.id === boss.id || k.gegner === boss.name);
    if (k?.versuche) weltbericht.messreihen[boss.id] = { siege: k.siege, versuche: k.versuche, geplant: m.n };
  }
  await schreibeBericht(basis, weltbericht);
}
