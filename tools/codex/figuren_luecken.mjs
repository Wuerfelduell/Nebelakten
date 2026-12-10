// Auftrag KG: ausschließlich lesende Inventur; --write aktualisiert nur den KG-Bericht.
import { statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

function entries(value) {
  if (value instanceof Map) return [...value.entries()];
  if (Array.isArray(value)) return value.map((v, i) => [String(i), v]);
  return value && typeof value === 'object' ? Object.entries(value) : [];
}

function nonempty(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function stringRefs(value) {
  if (nonempty(value)) return [value];
  if (Array.isArray(value)) return value.flatMap(stringRefs);
  if (value && typeof value === 'object') {
    return ['id', 'key', 'npcId', 'npc_id', 'npc', 'file', 'path', 'url', 'sprite', 'portrait']
      .flatMap(key => nonempty(value[key]) ? [value[key]] : []);
  }
  return [];
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function assetPaths(value, kind, bare = false, seen = new Set()) {
  if (typeof value === 'string') {
    const clean = value.replace(/\\/g, '/').split(/[?#]/)[0];
    const m = clean.match(/(?:^|\/)((?:characters|portraits)\/[^/].*\.png)$/i);
    let path = m?.[1];
    if (!path && bare && /^[\w.-]+\.png$/i.test(clean)) {
      path = `${kind === 'walk' ? 'characters' : 'portraits'}/${clean}`;
    }
    if (!path || path.split('/').some(s => s === '..' || s === '.')) return [];
    if (kind === 'walk' && /^characters\//i.test(path) && !/_extra\.png$/i.test(path)) return [path];
    if (kind === 'portrait' && /^portraits\//i.test(path) && !/^portraits\/heads\//i.test(path)) return [path];
    return [];
  }
  if (!value || typeof value !== 'object' || seen.has(value)) return [];
  seen.add(value);
  return unique(entries(value).flatMap(([, v]) => assetPaths(v, kind, bare, seen)));
}

function assetPath(value, kind, bare = false) {
  const paths = assetPaths(value, kind, bare);
  const preferred = kind === 'walk' ? paths.filter(p => /_walk\.png$/i.test(p)) : [];
  const selected = preferred.length ? preferred : paths;
  if (selected.length > 1) throw new Error(`Mehrdeutige ${kind}-Dateien: ${selected.join(', ')}`);
  return selected[0] ?? null;
}

function registryKeys(id) {
  return unique([id, `npc_${id}`, `char_${id}`, `${id}_walk`, `${id}_portrait`]);
}

function cityFor(map, mapId) {
  const known = {
    kg: 'Kettlegate', kettlegate: 'Kettlegate',
    wx: 'Wexmoor', wexmoor: 'Wexmoor',
    ds: 'Dunscar', dunscar: 'Dunscar',
    cw: 'Calderwick', calderwick: 'Calderwick',
    bh: 'Briarholt', briarholt: 'Briarholt',
    hs: 'Himmelsstadt', himmelsstadt: 'Himmelsstadt',
    vm: 'Varrowmouth', varrowmouth: 'Varrowmouth',
  };
  const declared = [map.city, map.cityId, map.city_id, map.stadt, map.stadtId, map.town]
    .map(v => typeof v === 'object' && v ? (v.id ?? v.name ?? v.key) : v)
    .find(nonempty);
  if (declared) return { city: known[declared.toLowerCase()] ?? declared, inferred: false };
  const prefix = mapId.toLowerCase().split(/[_-]/)[0];
  if (known[prefix]) return { city: known[prefix], inferred: true };
  // Basiskarten aus loadContent() (tests/helpers.js).
  const baseMaps = 'revier ashgrove ebba crypt docks warehouse altmarkt tavern nachtmarkt nordtor theater uhrturm gaskanaele schlachthof sternwarte marsch katakomben pestgassen kraterwald ankerhof rostkapelle haus_morrow schleierhaus giesserei haus_vey resonanzkammer atelier ballsaal spiegelkabinett kontor_thorne waisenhaus traumkeller'.split(' ');
  if (baseMaps.includes(mapId)) return { city: 'Kettlegate', inferred: true };
  return { city: 'Stadt nicht ausgewiesen', inferred: true };
}

function placementsFrom(content) {
  if (!content.maps || !entries(content.maps).length) throw new Error('loadContent(): content.maps fehlt oder ist leer.');
  const metadata = new Map(entries(content.npcs).map(([k, v]) => [String(v?.id ?? k), v]));
  const placements = [];
  for (const [mapKey, map] of entries(content.maps)) {
    if (!map || typeof map !== 'object') throw new Error(`Ungültige Karte: ${mapKey}`);
    const mapId = String(map.id ?? mapKey);
    const location = cityFor(map, mapId);
    for (const [key, value] of entries(map.npcs)) {
      const npc = typeof value === 'string' ? { id: value } : value;
      if (!npc || typeof npc !== 'object') throw new Error(`Ungültiger NPC: ${mapId}/${key}`);
      const id = [npc.npcId, npc.npc_id, typeof npc.npc === 'object' ? npc.npc?.id : npc.npc, npc.id, npc.key,
        Array.isArray(map.npcs) ? null : key].find(nonempty);
      if (!id) throw new Error(`NPC ohne ID: ${mapId}/${key}`);
      if (!/^[\w.-]+$/.test(id) || id === '.' || id === '..') throw new Error(`Unerwartete NPC-ID: ${id}`);
      const data = { ...(metadata.get(id) ?? {}), ...npc };
      const portraitRefs = unique(['portrait', 'portraitId', 'portrait_id', 'portraitKey', 'face']
        .flatMap(k => stringRefs(data[k])));
      placements.push({ id, mapId, ...location, data, portraitRefs });
    }
  }
  if (!placements.length) throw new Error('Keine NPCs in content.maps[*].npcs gefunden; Datenformat prüfen.');
  return placements;
}

function registryMap(value, kind, bare) {
  const result = new Map();
  for (const [key, entry] of entries(value)) {
    const id = Array.isArray(value) ? (entry?.id ?? entry?.key) : key;
    if (!nonempty(id)) continue;
    const paths = assetPaths(entry, kind, bare);
    if (paths.length) result.set(id, entry);
  }
  return result;
}

function requireRegistry(assets, name) {
  const registry = assets[name];
  if (!registry || typeof registry !== 'object') {
    throw new Error(`Export ${name} fehlt oder hat unerwartetes Format; Laufblattbestand nicht auswertbar.`);
  }
  return registry;
}

function registryHas(registry, key) {
  return registry instanceof Map ? registry.has(key) : Object.hasOwn(registry, key);
}

function registryGet(registry, key) {
  return registry instanceof Map ? registry.get(key) : registry[key];
}

function resolveSheet(sheets, key, trace) {
  if (!nonempty(key) || !registryHas(sheets, key)) {
    throw new Error(`Nicht auflösbarer Laufblatt-Schlüssel: ${trace} → SHEETS[${String(key)}]`);
  }
  const path = assetPath(registryGet(sheets, key), 'walk', true);
  if (!path) throw new Error(`Kein PNG-Pfad: ${trace} → SHEETS[${key}]`);
  return { path, trace: `${trace} → SHEETS[${key}]` };
}

function resolveWalk(placement, registries) {
  const { characterSheets, sheets, overworldSheets } = registries;
  const npcKey = `npc_${placement.id}`;
  // Die NPC-Textur verweist zunächst auf einen Schlüssel, nicht auf eine PNG-Datei.
  // Deshalb darf CHARACTER_SHEETS nicht durch registryMap (PNG-Filter) laufen.
  if (registryHas(characterSheets, npcKey)) {
    return {
      ...resolveSheet(sheets, registryGet(characterSheets, npcKey), `CHARACTER_SHEETS[${npcKey}]`),
      source: 'CHARACTER_SHEETS',
    };
  }
  // Ohne NPC-Texturzuweisung gilt der Overworld-Eintrag, falls vorhanden.
  for (const key of [npcKey, placement.id]) {
    if (!registryHas(overworldSheets, key)) continue;
    const value = registryGet(overworldSheets, key);
    const trace = `OVERWORLD_SHEETS[${key}]`;
    if (nonempty(value) && registryHas(sheets, value)) {
      return { ...resolveSheet(sheets, value, trace), source: 'OVERWORLD_SHEETS' };
    }
    const path = assetPath(value, 'walk', true);
    if (path) return { path, trace, source: 'OVERWORLD_SHEETS' };
    // Auch strukturierte Overworld-Zuweisungen können einen SHEETS-Schlüssel tragen.
    const ref = [value?.sheet, value?.sheetKey, value?.key, value?.id].find(v => nonempty(v) && registryHas(sheets, v));
    if (ref) return { ...resolveSheet(sheets, ref, trace), source: 'OVERWORLD_SHEETS' };
    throw new Error(`Nicht auflösbarer Overworld-Eintrag: ${trace}`);
  }
  return { path: `characters/${placement.id}.png`, trace: 'Standardpfad characters/<id>.png', source: 'Standardpfad' };
}

function resolvePortrait(placement, registry) {
  const kind = 'portrait';
  const refs = placement.portraitRefs;
  for (const ref of unique([...refs, ...registryKeys(placement.id)])) {
    // Ein expliziter Dateipfad ist ebenfalls eine belegte Zuweisung.
    const direct = assetPath(ref, kind);
    if (direct) return direct;
    if (registry.map.has(ref)) return assetPath(registry.map.get(ref), kind, registry.bare);
  }
  return null;
}

function questEvidence(content, ids) {
  const found = new Map();
  const actorKeys = /^(?:npc|npcid|npc_id|npcs|giver|givenby|given_by|questgiver|quest_giver|turninnpc|turn_in_npc|targetnpc|target_npc|contactnpc|contact_npc|auftraggeber|auftraggeber_id|ansprechpartner|speaker|speakerid|speaker_id)$/i;
  function scan(value, path) {
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of entries(value)) {
      const next = `${path}.${key}`;
      if (actorKeys.test(key)) {
        for (const id of stringRefs(child)) {
          if (!ids.has(id)) continue;
          if (!found.has(id)) found.set(id, new Set());
          found.get(id).add(next);
        }
      }
      scan(child, next);
    }
  }
  scan(content.quests, 'content.quests');
  return found;
}

function evidenceFor(p, content, quests) {
  const result = [];
  for (const key of ['dialogue', 'dialogueId', 'dialogue_id', 'dialogues', 'dialog', 'dialogId', 'dialog_id', 'talk', 'quest', 'questId', 'quest_id', 'quests', 'auftrag', 'auftraege']) {
    const value = p.data[key];
    if (value === true || nonempty(value) || (value && typeof value === 'object' && entries(value).length)) {
      const refs = stringRefs(value);
      result.push(`${p.mapId}.npcs[${p.id}].${key}${refs.length ? `=${refs.join(', ')}` : ''}`);
    }
  }
  const dialogues = content.dialogues;
  if (dialogues instanceof Map ? dialogues.has(p.id) : Object.hasOwn(dialogues ?? {}, p.id)) {
    result.push(`content.dialogues.${p.id}`);
  }
  return unique([...result, ...(quests.get(p.id) ?? [])]);
}

function reverseUsers(placements, key) {
  const reverse = new Map();
  for (const p of placements) {
    if (!p[key]) continue;
    if (!reverse.has(p[key])) reverse.set(p[key], new Set());
    reverse.get(p[key]).add(p.id);
  }
  return reverse;
}

function classify(path, id, reverse, existsFile) {
  if (!path) return { status: 'fehlend', reason: 'kein Eintrag', path: null, sharedWith: [] };
  const sharedWith = [...(reverse.get(path) ?? [])].filter(other => other !== id).sort();
  if (!existsFile(path)) return { status: 'fehlend', reason: 'PNG fehlt', path, sharedWith };
  return { status: sharedWith.length ? 'geteilt' : 'eigen', path, sharedWith };
}

function analyse(content, assets, existsFile) {
  const placements = placementsFrom(content);
  if (!assets.PORTRAITS || typeof assets.PORTRAITS !== 'object') throw new Error('Export PORTRAITS fehlt oder hat unerwartetes Format.');
  const walkRegistries = {
    characterSheets: requireRegistry(assets, 'CHARACTER_SHEETS'),
    sheets: requireRegistry(assets, 'SHEETS'),
    overworldSheets: requireRegistry(assets, 'OVERWORLD_SHEETS'),
  };
  const portraitRegistry = { name: 'PORTRAITS', map: registryMap(assets.PORTRAITS, 'portrait', true), bare: true };
  const ids = new Set(placements.map(p => p.id));
  const quests = questEvidence(content, ids);
  for (const p of placements) {
    const walk = resolveWalk(p, walkRegistries);
    p.walkPath = walk.path;
    p.walkTrace = walk.trace;
    p.walkSource = walk.source;
    p.portraitPath = resolvePortrait(p, portraitRegistry);
  }
  const walkUsers = reverseUsers(placements, 'walkPath');
  const portraitUsers = reverseUsers(placements, 'portraitPath');
  const figures = new Map();
  for (const p of placements) {
    p.walk = classify(p.walkPath, p.id, walkUsers, existsFile);
    p.portrait = classify(p.portraitPath, p.id, portraitUsers, existsFile);
    p.evidence = evidenceFor(p, content, quests);
    let figure = figures.get(p.id);
    if (!figure) {
      const extra = `characters/${p.id}_extra.png`;
      const head = [`portraits/heads/${p.id}.png`, `portraits/heads/${p.id}_head.png`, `portraits/heads/head_${p.id}.png`].find(existsFile) ?? null;
      figure = { id: p.id, placements: [], extra: existsFile(extra) ? extra : null, head, evidence: [] };
      figures.set(p.id, figure);
    }
    figure.placements.push(p);
    figure.evidence = unique([...figure.evidence, ...p.evidence]);
  }
  const all = [...figures.values()].sort((a, b) => a.id.localeCompare(b.id, 'de'));
  const cities = new Map();
  for (const figure of all) {
    for (const city of unique(figure.placements.map(p => p.city))) {
      if (!cities.has(city)) cities.set(city, []);
      cities.get(city).push({ ...figure, placements: figure.placements.filter(p => p.city === city) });
    }
  }
  return { figures: all, placements, cities, walkRegistry: 'CHARACTER_SHEETS → SHEETS; OVERWORLD_SHEETS; Standardpfad', portraitRegistry: portraitRegistry.name };
}

function hasStatus(figure, field, status) {
  return figure.placements.some(p => p[field].status === status);
}

function priority(figure) {
  return figure.evidence.length > 0 && figure.placements.some(p => p.walk.status !== 'eigen' || p.portrait.status !== 'eigen');
}

function esc(value) {
  return String(value ?? '').replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/[\r\n]+/g, ' ');
}

function fmtAsset(placements, key) {
  const distinct = new Map();
  for (const p of placements) {
    const asset = p[key];
    const id = JSON.stringify(asset);
    if (!distinct.has(id)) distinct.set(id, { asset, maps: [] });
    distinct.get(id).maps.push(p.mapId);
  }
  return [...distinct.values()].map(({ asset, maps }) => {
    const label = asset.status === 'geteilt' ? '**GELIEHEN/GETEILT**' : asset.status === 'fehlend' ? '**FEHLT**' : 'eigen';
    return `${label}${asset.reason ? ` (${asset.reason})` : ''}${asset.path ? `: ${asset.path}` : ''}${asset.sharedWith.length ? `; mit ${asset.sharedWith.join(', ')}` : ''}${distinct.size > 1 ? ` [${unique(maps).join(', ')}]` : ''}`;
  }).join('; ');
}

function walkSamples(figures) {
  const selected = [];
  const used = new Set();
  function add(predicate) {
    if (selected.length >= 5) return;
    for (const figure of figures) {
      if (used.has(figure.id)) continue;
      const placement = figure.placements.find(predicate);
      if (!placement) continue;
      selected.push(placement);
      used.add(figure.id);
      return;
    }
  }
  // Die beiden vom Auftrag genannten IDs zuerst, danach unterschiedliche Auflösungswege.
  for (const id of ['cwz_bleisetzer', 'ds_kraeuterfrau']) add(p => p.id === id);
  add(p => p.walkSource === 'OVERWORLD_SHEETS');
  add(p => p.walkSource === 'Standardpfad');
  add(p => p.walk.status === 'geteilt');
  while (selected.length < Math.min(5, figures.length)) add(() => true);
  return selected;
}

function renderReport(result) {
  const { figures, placements, cities, walkRegistry, portraitRegistry } = result;
  const count = predicate => figures.filter(predicate).length;
  const lines = [
    '# KG – Figuren ohne eigenes Porträt oder Laufblatt (alle Kapitel)', '',
    'Erzeugt mit `node tools/codex/figuren_luecken.mjs --write` aus dem geladenen Spielinhalt und den vorhandenen PNG-Dateien.', '',
    '## Überblick', '',
    '| Kennzahl | Anzahl |', '|---|---:|',
    `| Eindeutige Figuren-IDs | ${figures.length} |`,
    `| NPC-Platzierungen | ${placements.length} |`,
    `| Städte/Gruppen | ${cities.size} |`,
    `| Wichtige Figuren (Dialog/Auftrag) | ${count(f => f.evidence.length)} |`,
    `| Laufblatt eigen (mindestens eine Zuweisung) | ${count(f => hasStatus(f, 'walk', 'eigen'))} |`,
    `| Laufblatt geliehen/geteilt | ${count(f => hasStatus(f, 'walk', 'geteilt'))} |`,
    `| Laufblatt fehlt | ${count(f => hasStatus(f, 'walk', 'fehlend'))} |`,
    `| Porträt eigen (mindestens eine Zuweisung) | ${count(f => hasStatus(f, 'portrait', 'eigen'))} |`,
    `| Porträt geliehen/geteilt | ${count(f => hasStatus(f, 'portrait', 'geteilt'))} |`,
    `| Porträt fehlt | ${count(f => hasStatus(f, 'portrait', 'fehlend'))} |`,
    `| Handlungs-Streifen vorhanden / fehlend | ${count(f => f.extra)} / ${count(f => !f.extra)} |`,
    `| Kopf vorhanden / fehlend | ${count(f => f.head)} / ${count(f => !f.head)} |`,
    `| **Wichtige Figuren mit Laufblatt-/Porträtlücke** | **${count(priority)}** |`,
    '', '## Einordnung (keine Spielblocker behauptet)', '',
    `- **Nacharbeit mit Priorität:** ${count(priority)} wichtige Figuren mit geliehener/geteilter oder fehlender Grafik.`,
    '- **Kleinigkeit/optionale Nacharbeit:** übrige Grafiklücken, fehlende Handlungs-Streifen oder Köpfe. Ob sie im Spiel auffallen, wurde hier nicht visuell geprüft.',
    '', '## Stadtübersicht', '',
    '| Stadt | Figuren | Wichtig | Priorität | Laufblatt geteilt / fehlt | Porträt geteilt / fehlt | Extra fehlt | Kopf fehlt |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
  ];
  const sortedCities = [...cities].sort(([a], [b]) => a.localeCompare(b, 'de'));
  for (const [city, rows] of sortedCities) {
    const n = fn => rows.filter(fn).length;
    lines.push(`| ${esc(city)} | ${rows.length} | ${n(f => f.evidence.length)} | ${n(priority)} | ${n(f => hasStatus(f, 'walk', 'geteilt'))} / ${n(f => hasStatus(f, 'walk', 'fehlend'))} | ${n(f => hasStatus(f, 'portrait', 'geteilt'))} / ${n(f => hasStatus(f, 'portrait', 'fehlend'))} | ${n(f => !f.extra)} | ${n(f => !f.head)} |`);
  }
  lines.push('', '## Gegenprobe: fünf Figuren mit aufgelöstem Laufblatt', '',
    '| Figur | Karte | Auflösungsweg | Datei | Befund |', '|---|---|---|---|---|');
  for (const p of walkSamples(figures)) {
    lines.push(`| ${[p.id, p.mapId, p.walkTrace, `public/sprites/${p.walkPath}`, p.walk.status].map(esc).join(' | ')} |`);
  }
  lines.push('', '## Methode und Grenzen', '',
    `- Grundlage: loadContent() aus tests/helpers.js, content.maps[*].npcs; Laufblatt-Registry: ${walkRegistry}; Porträt-Registry: ${portraitRegistry} (beide aus src/world/assets.js importiert).`,
    '- Eine Figur wird global einmal pro ID gezählt; in mehreren Städten erscheint sie jeweils in deren Tabelle. Unterschiedliche Zuweisungen derselben ID werden je Karte ausgewiesen. Statuszahlen können sich bei solchen Varianten überschneiden.',
    '- Geteilt/geliehen: dieselbe normalisierte PNG-Datei wird von mindestens zwei unterschiedlichen NPC-IDs im geladenen Kartenbestand genutzt; alle beteiligten IDs werden markiert, auch ein möglicher Originalbesitzer. Eigen bedeutet nur keine solche Mehrfachnutzung, nicht zwingend neu gezeichnet.',
    '- Laufblätter: CHARACTER_SHEETS[npc_<id>] liefert einen SHEETS-Schlüssel, dessen Eintrag die Datei bestimmt. Ohne Zuweisung folgt OVERWORLD_SHEETS (npc_<id> bzw. <id>); sonst characters/<id>.png. Nicht auflösbare Registry-Verweise brechen die Inventur ab, statt Figuren als fehlend zu zählen.',
    '- Fehlend: beim Laufblatt nur, wenn die aufgelöste Datei auf dem Datenträger fehlt; beim Porträt auch, wenn kein Registry-Eintrag auflösbar ist. Kein Eintrag allein beweist nicht, dass die Spieloberfläche keinen generischen Porträt-Fallback zeigt.',
    '- Extra: exakter Pfad characters/<id>_extra.png; Kopf: portraits/heads/<id>.png, <id>_head.png oder head_<id>.png. Nur eigene namensgleiche Dateien zählen.',
    '- Wichtig: explizite Dialog-/Auftragsreferenz, identischer Dialogschlüssel oder explizite NPC-Referenz in Auftragsdaten. Indirekte, nur skriptgesteuerte Verknüpfungen können unentdeckt bleiben. Die Markierung ist ein statischer Arbeitsindikator.',
    '- Stadt: explizite Kartenmetadaten bevorzugt; sonst bekannte Kartenpräfixe bzw. Basiskarten aus tests/helpers.js. Mit * markierte Karten nutzen diese Ableitung; unzuordenbare Karten stehen in eigener Gruppe.',
    '- Keine Grafiken, Spielregeln oder Registries geändert. Keine visuellen Qualitätsurteile.', '');
  for (const [city, rows] of sortedCities) {
    lines.push(`## ${esc(city)} (${rows.length} Figuren)`, '',
      '| Priorität | Figur (ID) | Karten | Dialog/Auftrag (Beleg) | Laufblatt | Porträt | Handlungs-Streifen | Kopf |',
      '|---|---|---|---|---|---|---|---|');
    const ordered = [...rows].sort((a, b) => Number(priority(b)) - Number(priority(a)) || a.id.localeCompare(b.id, 'de'));
    for (const f of ordered) {
      const cells = [priority(f) ? '**WICHTIG – LÜCKE**' : '–', f.id,
        unique(f.placements.map(p => `${p.mapId}${p.inferred ? '*' : ''}`)).join(', '),
        f.evidence.join('; ') || '–', fmtAsset(f.placements, 'walk'), fmtAsset(f.placements, 'portrait'),
        f.extra ?? 'fehlt', f.head ?? 'fehlt'];
      lines.push(`| ${cells.map(esc).join(' | ')} |`);
    }
    lines.push('');
  }
  return `${lines.join('\n')}\n`;
}

function selfTest() {
  const content = {
    maps: {
      kg_a: { city: 'kettlegate', npcs: [
        { id: 'a', dialogue: 'da' }, { id: 'b' }, { id: 'c', portrait: 'pc' },
        { id: 'd' }, { id: 'e' }, { id: 'f' },
      ] },
      wx_a: { city: 'wexmoor', npcs: [{ id: 'a' }, { id: 'cwz_bleisetzer' }, { id: 'ds_kraeuterfrau' }] },
    },
    quests: { q: { giver: 'b' } },
    dialogues: { da: {} },
  };
  const assets = {
    CHARACTER_SHEETS: {
      npc_a: 'fig_a', npc_b: 'fig_b',
      npc_cwz_bleisetzer: 'fig_cwz_bleisetzer',
      npc_ds_kraeuterfrau: 'ko_ds_kraeuterfrau',
    },
    SHEETS: {
      fig_a: { file: '/sprites/characters/a_walk.png' },
      fig_b: { file: 'characters/a_walk.png' },
      fig_e: { file: 'characters/e_walk.png' },
      fig_cwz_bleisetzer: { file: 'characters/fig_cwz_bleisetzer_walk.png' },
      ko_ds_kraeuterfrau: { file: 'characters/ko_ds_kraeuterfrau_walk.png' },
    },
    OVERWORLD_SHEETS: { npc_a: 'characters/unused.png', c: { file: 'characters/c_walk.png' }, npc_e: 'fig_e' },
    PORTRAITS: { a: 'portraits/a.png', b: 'portraits/a.png', pc: 'portraits/c.png' },
  };
  const existing = new Set([
    'characters/a_walk.png', 'characters/c_walk.png', 'characters/d.png', 'characters/e_walk.png',
    'characters/fig_cwz_bleisetzer_walk.png', 'characters/ko_ds_kraeuterfrau_walk.png',
    'portraits/a.png', 'characters/a_extra.png', 'portraits/heads/a.png',
  ]);
  const result = analyse(content, assets, p => existing.has(p));
  const byId = new Map(result.figures.map(f => [f.id, f]));
  const [a, b, c, d, e, f] = ['a', 'b', 'c', 'd', 'e', 'f'].map(id => byId.get(id));
  const samples = walkSamples(result.figures);
  const report = renderReport(result);
  let brokenAliasRejected = false;
  try {
    analyse(content, { ...assets, CHARACTER_SHEETS: { ...assets.CHARACTER_SHEETS, npc_a: 'nicht_registriert' } }, p => existing.has(p));
  } catch (error) {
    brokenAliasRejected = error.message.includes('CHARACTER_SHEETS[npc_a]') && error.message.includes('SHEETS[nicht_registriert]');
  }
  let brokenOverworldRejected = false;
  try {
    analyse(content, { ...assets, OVERWORLD_SHEETS: { ...assets.OVERWORLD_SHEETS, c: 'nicht_registriert' } }, p => existing.has(p));
  } catch (error) {
    brokenOverworldRejected = error.message.includes('OVERWORLD_SHEETS[c]');
  }
  const checks = [
    result.figures.length === 8 && result.placements.length === 9 && result.cities.size === 2,
    a.placements.every(p => p.walk.status === 'geteilt' && p.portrait.status === 'geteilt'),
    a.placements.every(p => p.walk.path === 'characters/a_walk.png' && p.walkTrace === 'CHARACTER_SHEETS[npc_a] → SHEETS[fig_a]'),
    b.placements[0].walk.sharedWith.includes('a'),
    a.extra && a.head && priority(a),
    priority(b) && b.evidence.includes('content.quests.q.giver'),
    c.placements[0].walk.status === 'eigen' && c.placements[0].walkTrace === 'OVERWORLD_SHEETS[c]' && c.placements[0].portrait.reason === 'PNG fehlt',
    d.placements[0].walk.path === 'characters/d.png' && d.placements[0].walk.status === 'eigen',
    e.placements[0].walk.path === 'characters/e_walk.png' && e.placements[0].walkTrace === 'OVERWORLD_SHEETS[npc_e] → SHEETS[fig_e]',
    f.placements[0].walk.path === 'characters/f.png' && f.placements[0].walk.reason === 'PNG fehlt',
    byId.get('cwz_bleisetzer').placements[0].walk.path === 'characters/fig_cwz_bleisetzer_walk.png',
    byId.get('ds_kraeuterfrau').placements[0].walk.path === 'characters/ko_ds_kraeuterfrau_walk.png',
    samples.length === 5 && new Set(samples.map(p => p.id)).size === 5 && samples.every(p => p.walk.path),
    samples[0].id === 'cwz_bleisetzer' && samples[1].id === 'ds_kraeuterfrau',
    report.includes('**WICHTIG – LÜCKE**') && report.includes('## Wexmoor'),
    report.includes('## Gegenprobe: fünf Figuren') && report.includes('public/sprites/characters/fig_cwz_bleisetzer_walk.png'),
    brokenAliasRejected,
    brokenOverworldRejected,
  ];
  if (!checks.every(Boolean)) throw new Error(`KG-Selbsttest fehlgeschlagen: ${checks.map(Number).join(',')}`);
  return checks.length;
}

export { analyse, renderReport };

async function main() {
  const args = process.argv.slice(2);
  if (args.some(arg => !['--write', '--self-test'].includes(arg))) {
    throw new Error('Aufruf: node tools/codex/figuren_luecken.mjs [--write | --self-test]');
  }
  if (args.includes('--self-test')) {
    if (args.includes('--write')) throw new Error('--self-test und --write getrennt aufrufen.');
    console.log(`KG-Selbsttest: ${selfTest()} Prüfungen bestanden.`);
    return;
  }
  const [{ loadContent }, assets] = await Promise.all([
    import('../../tests/helpers.js'),
    import('../../src/world/assets.js'),
  ]);
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const existsFile = relative => {
    try {
      return statSync(resolve(root, 'public/sprites', relative)).isFile();
    } catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false;
      throw error;
    }
  };
  const report = renderReport(analyse(loadContent(), assets, existsFile));
  if (args.includes('--write')) {
    const target = resolve(root, 'docs/qa/codex_KG.md');
    writeFileSync(target, report, 'utf8');
    console.log(`KG-Bericht geschrieben: ${target}`);
  } else {
    process.stdout.write(report);
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch(error => {
    console.error('KG-Inventur fehlgeschlagen:', error);
    process.exitCode = 1;
  });
}
