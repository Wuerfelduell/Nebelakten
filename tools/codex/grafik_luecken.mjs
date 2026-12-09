// KF: statische Gegner-Grafikprüfung; keine Änderungen an Spieldaten.
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { resolve as resolvePath } from 'node:path';
import { loadContent } from '../../tests/helpers.js';
import * as assets from '../../src/world/assets.js';

function inspect({content, assets, exists, measure}) {
  const { GEGNER_VARIANTEN: variants, ENCOUNTER_SHEETS: sheets, ANIM_ALIASES: aliases, OVERWORLD_SHEETS: world, bestiaryUrl } = assets;
  for (const [name, value] of Object.entries({ GEGNER_VARIANTEN: variants, ENCOUNTER_SHEETS: sheets, ANIM_ALIASES: aliases, OVERWORLD_SHEETS: world })) {
    if (!value || typeof value !== 'object') throw new Error('Registry nicht importierbar: ' + name);
  }
  if (typeof bestiaryUrl !== 'function') throw new Error('bestiaryUrl ist nicht importierbar');
  const entries = obj => obj instanceof Map ? [...obj.entries()] : Array.isArray(obj) ?
    obj.map((v, i) => [v?.id ?? v?.key ?? String(i), v]) : Object.entries(obj ?? {});
  const keys = id => [...new Set([id, 'enemy_' + id, 'battle_' + id, 'encounter_' + id])];
  const get = (obj, key) => obj instanceof Map ? obj.get(key) :
    Array.isArray(obj) ? obj.find(v => v?.id === key || v?.key === key || (Array.isArray(v) && v[0] === key)) :
    Object.hasOwn(obj ?? {}, key) ? obj[key] : undefined;
  const hits = (obj, id) => keys(id).map(k => [k, get(obj, k)]).filter(([,v]) => v !== undefined && v !== null);
  const localPng = (value, folder) => {
    if (typeof value !== 'string') return null;
    let s = value.split(/[?#]/)[0].replace(/\\/g, '/');
    if (!/\.png$/i.test(s)) return null;
    const at = s.indexOf('/sprites/');
    if (at >= 0) s = 'public' + s.slice(at);
    else if (s.startsWith('sprites/')) s = 'public/' + s;
    else if (/^(battle|characters|ui|portraits|items)\//.test(s)) s = 'public/sprites/' + s;
    else if (!s.includes('/') && folder) s = 'public/sprites/' + folder + '/' + s;
    if (!s.startsWith('public/sprites/') || s.split('/').some(p => p === '..' || p === '.')) return null;
    return s;
  };
  const pos = n => Number.isInteger(n) && n > 0;
  const dims = v => {
    if (!v || typeof v !== 'object') return {};
    if (Array.isArray(v)) {
      // Tuple mit genau zwei aufeinanderfolgenden positiven Ganzzahlen nach der Datei/ID.
      const i = v.findIndex(x => typeof x === 'string');
      return i >= 0 && pos(v[i+1]) && pos(v[i+2]) ? { fw:v[i+1], fh:v[i+2] } : {};
    }
    const f = v.frameConfig ?? v.frame ?? v.cell ?? v.frameSize ?? v.config ?? {};
    const fw = v.frameWidth ?? v.frameW ?? v.cellWidth ?? v.fw ?? f.frameWidth ?? f.width ?? f.w;
    const fh = v.frameHeight ?? v.frameH ?? v.cellHeight ?? v.fh ?? f.frameHeight ?? f.height ?? f.h;
    return { ...(pos(fw) ? {fw} : {}), ...(pos(fh) ? {fh} : {}),
      ...(pos(v.columns ?? v.cols) ? {cols:v.columns ?? v.cols} : {}),
      ...(pos(v.rows) ? {rows:v.rows} : {}) };
  };
  const refFields = ['file','filename','path','url','src','png','image','texture','textureKey','sheet','sheetId','sheetKey','sprite','spriteKey','asset','assetKey','key','id','base','baseId','base_id','source','sourceId','of','from','target','alias','anim','animKey','enemy','enemyId','variantOf'];
  function resolve(id, registries, folder, extra = []) {
    const found = new Map(), unresolved = new Set(), active = new Set();
    function add(file, meta, inferred, via) {
      const values = found.get(file) ?? [];
      values.push({meta, inferred, via});
      found.set(file, values);
    }
    function visit(v, meta, via, depth = 0) {
      if (depth > 20 || v == null) return;
      if (typeof v === 'string') {
        const png = localPng(v, folder);
        if (png) { add(png, meta, false, via); return; }
        let matched = false;
        for (const [label, registry] of registries) {
          for (const [k, spec] of hits(registry, v)) {
            const token = label + ':' + k;
            if (active.has(token)) continue;
            matched = true;
            active.add(token);
            visit(spec, meta, via + ' → ' + token, depth+1);
            active.delete(token);
          }
        }
        // Nur eine existierende Datei aus einem expliziten Registry-Schlüssel ableiten.
        if (!matched && /^[a-zA-Z0-9_-]+$/.test(v)) {
          const candidate = localPng(v + '.png', folder);
          if (candidate && exists(candidate)) add(candidate, meta, true, via);
          else unresolved.add(v);
        }
        return;
      }
      if (typeof v !== 'object') return;
      const next = { ...meta, ...dims(v) };
      if (Array.isArray(v)) {
        for (const part of v) if (typeof part === 'string' || (part && typeof part === 'object')) visit(part, next, via, depth+1);
      } else {
        for (const field of refFields) if (Object.hasOwn(v, field)) visit(v[field], next, via, depth+1);
      }
    }
    let registered = false;
    for (const [label, registry] of registries) {
      for (const k of [...new Set([...keys(id), ...extra])]) {
        const spec = get(registry,k);
        if (spec == null) continue;
        registered = true;
        const token = label + ':' + k;
        active.add(token);
        visit(spec, {}, token);
        active.delete(token);
      }
    }
    const explicit = [...found].filter(([,values]) => values.some(v => !v.inferred));
    const selected = explicit.length ? explicit : [...found];
    if (selected.length !== 1) return {
      status: selected.length > 1 || registered ? 'unklar' : 'nicht registriert',
      note: selected.length > 1 ? 'mehrdeutig: ' + selected.map(([p]) => p).join(', ') :
        [...unresolved].join(', '), registered,
    };
    const [file, specs] = selected[0];
    const meta = {};
    let conflict = false;
    for (const field of ['fw','fh','cols','rows']) {
      const vals = [...new Set(specs.map(s => s.meta[field]).filter(pos))];
      if (vals.length === 1) meta[field] = vals[0];
      if (vals.length > 1) conflict = true;
    }
    return { file, meta, conflict, registered, inferred: specs.every(s => s.inferred),
      via: [...new Set(specs.map(s => s.via))].join('; '),
      status: exists(file) ? 'vorhanden' : 'Datei fehlt' };
  }

  const cities = { kettlegate:1, wexmoor:2, dunscar:3, calderwick:4, briarholt:5, himmelsstadt:6 };
  const num = v => {
    if (typeof v === 'number' && v >= 1 && v <= 7 && Number.isInteger(v)) return v;
    if (typeof v !== 'string') return null;
    const s = v.trim().toLowerCase();
    const m = /^(?:kapitel\s*|chapter\s*|k)?([1-7])(?:$|[_ -])/.exec(s);
    if (m) return Number(m[1]);
    return Object.entries(cities).find(([c]) => s === c || s.startsWith(c+'_') || s.startsWith(c+'-'))?.[1] ?? null;
  };
  const explicitChapter = v => {
    if (!v || typeof v !== 'object') return null;
    for (const k of ['chapter','kapitel','chapterId','chapter_id','kapitelId','city','cityId','stadt','region']) {
      const n = num(v[k]); if (n) return n;
    }
    return null;
  };
  const prefixChapter = id => {
    const n = num(id); if (n) return n;
    return /^(kg|wx|ds)[_-]/.test(id) ? ({kg:1,wx:2,ds:3})[id.split(/[_-]/)[0]] : null;
  };
  const encounterEntries = entries(content.encounters).map(([k,v]) => [String(Array.isArray(content.encounters) ? (v?.id ?? k) : k),v]);
  if (!encounterEntries.length || encounterEntries.some(([,e]) => !e || typeof e !== 'object')) {
    throw new Error('content.encounters ist leer oder hat ein nicht unterstütztes Format');
  }
  if (new Set(encounterEntries.map(([id]) => id)).size !== encounterEntries.length) throw new Error('Doppelte Begegnungs-ID');
  const encounterIds = new Set(encounterEntries.map(([id]) => id));
  const mapChapters = new Map(), chapterRefs = new Map();
  function findRefs(obj, ids, cb, seen = new Set()) {
    if (typeof obj === 'string') { if (ids.has(obj)) cb(obj); return; }
    if (!obj || typeof obj !== 'object' || seen.has(obj)) return;
    seen.add(obj);
    for (const [k,v] of entries(obj)) {
      if (ids.has(k)) cb(k);
      findRefs(v, ids, cb, seen);
    }
  }
  const maps = entries(content.maps);
  for (const [id,map] of maps) {
    const c = explicitChapter(map) ?? prefixChapter(String(id));
    if (c) mapChapters.set(String(id), c);
  }
  // Kampagnenkapitel können Karten ohne Stadt-/Kapitelpräfix zuordnen.
  const campaignChapters = content.campaign?.chapters ?? content.campaign?.kapitel ?? {};
  for (const [key, chapter] of entries(campaignChapters)) {
    const c = explicitChapter(chapter) ?? num(chapter?.id) ?? (!Array.isArray(campaignChapters) ? num(key) : null);
    if (!c) continue;
    findRefs(chapter, new Set(maps.map(([id]) => String(id))), id => { if (!mapChapters.has(id)) mapChapters.set(id,c); });
    findRefs(chapter, encounterIds, id => {
      if (!chapterRefs.has(id)) chapterRefs.set(id,new Set());
      chapterRefs.get(id).add(c);
    });
  }
  for (const [mapId,map] of maps) {
    const c = mapChapters.get(String(mapId));
    if (!c) continue;
    findRefs(map, encounterIds, id => {
      if (!chapterRefs.has(id)) chapterRefs.set(id,new Set());
      chapterRefs.get(id).add(c);
    });
  }
  function chapterFor(id,e) {
    const n = explicitChapter(e);
    if (n) return { chapters:[n], source:'Begegnungsdaten' };
    const map = e.mapId ?? e.map_id ?? e.map;
    if (typeof map === 'string' && mapChapters.has(map)) return {chapters:[mapChapters.get(map)],source:'Karten-ID'};
    const refs = [...(chapterRefs.get(id) ?? [])].sort((a,b)=>a-b);
    if (refs.length) return {chapters:refs,source:'Kampagne/Kartenreferenz'};
    const p = prefixChapter(id);
    return p ? {chapters:[p],source:'ID-Präfix (Heuristik)'} : {chapters:[],source:'nicht zugeordnet'};
  }
  const rank = e => {
    const tags = [e.type,e.kind,e.rank,e.tier,e.difficulty,e.enemy?.type,e.enemy?.rank].map(v=>String(v ?? '').toLowerCase());
    const boss = [e.boss,e.isBoss,e.is_boss,e.enemy?.boss].some(v=>v === true || v === 1) || tags.includes('boss');
    const elite = [e.elite,e.isElite,e.is_elite,e.enemy?.elite].some(v=>v === true || v === 1) || tags.includes('elite');
    return [boss ? 'Boss' : '',elite ? 'Elite' : ''].filter(Boolean).join(' / ') || '—';
  };
  const name = e => {
    const n = e.name ?? e.title ?? e.enemy?.name ?? e.label ?? e.namen;
    return typeof n === 'string' ? n : n?.de ?? n?.en ?? '—';
  };
  const battleRegistries = [['ENCOUNTER_SHEETS',sheets],['GEGNER_VARIANTEN',variants],['ANIM_ALIASES',aliases]];
  const rows = encounterEntries.map(([id,e]) => {
    const battle = resolve(id,battleRegistries,'battle');
    const variant = hits(variants,id).length > 0, alias = hits(aliases,id).length > 0;
    const extra = [e.overworld,e.overworldSheet,e.overworldSprite,e.mapSprite,e.sprite,e.enemy?.sprite].filter(v=>typeof v === 'string');
    const overworld = resolve(id,[['OVERWORLD_SHEETS',world]],'characters',extra);
    let card;
    try {
      const url = bestiaryUrl(id), file = localPng(url,'ui');
      card = file ? {file,status:exists(file)?'vorhanden':'Datei fehlt'} :
        {status:url ? 'unklar' : 'keine URL',note:url ? String(url) : ''};
    } catch (error) { card = {status:'unklar',note:String(error.message ?? error)}; }
    let size = {error:'kein aufgelöstes Kampfblatt'};
    if (battle.status === 'vorhanden') {
      if (battle.conflict) size = {error:'widersprüchliche Zellmaße in Registry'};
      else try { size = measure(battle.file,battle.meta); } catch(error) { size = {error:String(error.message ?? error)}; }
    }
    return {id,name:name(e),rank:rank(e),...chapterFor(id,e),battle,card,overworld,variant,alias,size};
  });
  for (const kind of ['battle','card','overworld']) {
    const groups = new Map();
    for (const row of rows) {
      const item = row[kind];
      if (item.status !== 'vorhanden') continue;
      if (!groups.has(item.file)) groups.set(item.file,[]);
      groups.get(item.file).push(row.id);
    }
    for (const row of rows) row[kind].shared = (groups.get(row[kind].file) ?? []).filter(id=>id!==row.id).sort();
  }
  rows.sort((a,b)=>a.id.localeCompare(b.id,'de'));
  return rows;
}

function readAlphaFrame(file, meta, read, inflate) {
  const png = read(file);
  if (png.length < 33 || png.subarray(0,8).toString('hex') !== '89504e470d0a1a0a') throw new Error('keine PNG-Signatur');
  let width, height, depth, color, interlace, transparency, data = [];
  for (let offset=8; offset+12<=png.length;) {
    const len=png.readUInt32BE(offset), type=png.toString('ascii',offset+4,offset+8);
    if (offset+12+len>png.length) throw new Error('PNG-Chunk unvollständig');
    const chunk=png.subarray(offset+8,offset+8+len);
    if (type==='IHDR') {
      width=chunk.readUInt32BE(0); height=chunk.readUInt32BE(4);
      depth=chunk[8]; color=chunk[9]; interlace=chunk[12];
      if (chunk[10]!==0 || chunk[11]!==0) throw new Error('PNG-Kompression/Filter unbekannt');
    } else if (type==='tRNS') transparency=chunk;
    else if (type==='IDAT') data.push(chunk);
    else if (type==='IEND') break;
    offset+=12+len;
  }
  const fw=meta.fw ?? (meta.cols ? width/meta.cols : undefined);
  const fh=meta.fh ?? (meta.rows ? height/meta.rows : undefined);
  const info={width,height,fw,fh};
  if (!Number.isInteger(fw)||!Number.isInteger(fh)||fw<=0||fh<=0||width%fw||height%fh)
    return {...info,error:'Zellgröße fehlt oder passt nicht zum PNG'};
  if (interlace!==0) return {...info,error:'Adam7-Interlace nicht unterstützt'};
  const channels=({0:1,2:3,3:1,4:2,6:4})[color];
  if (!channels || ![1,2,4,8,16].includes(depth) ||
      ([2,4,6].includes(color)&&depth<8) || (color===3&&depth===16))
    return {...info,error:'PNG-Farbtyp/Bittiefe nicht unterstützt'};
  const stride=Math.ceil(width*channels*depth/8), bpp=Math.max(1,Math.ceil(channels*depth/8));
  if (!Number.isSafeInteger(stride*height)||stride*height>128*1024*1024) return {...info,error:'PNG zu groß'};
  const raw=inflate(Buffer.concat(data),{maxOutputLength:(stride+1)*height});
  if (raw.length!==(stride+1)*height) return {...info,error:'PNG-Datenlänge falsch'};
  const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;};
  let prev=Buffer.alloc(stride), top=fh,bottom=-1;
  for (let y=0;y<fh;y++) {
    const start=y*(stride+1), filter=raw[start], line=Buffer.alloc(stride);
    if (filter>4) return {...info,error:'PNG-Filter unbekannt'};
    for(let i=0;i<stride;i++){
      const a=i>=bpp?line[i-bpp]:0,b=prev[i],c=i>=bpp?prev[i-bpp]:0;
      line[i]=(raw[start+1+i]+[0,a,b,Math.floor((a+b)/2),paeth(a,b,c)][filter])&255;
    }
    const sample=i=>depth===16?line.readUInt16BE(i*2):depth===8?line[i]:
      (line[Math.floor(i*depth/8)]>>(8-depth-(i*depth)%8))&((1<<depth)-1);
    for(let x=0;x<fw;x++){
      const i=x*channels;
      let opaque=true;
      if(color===6||color===4) opaque=sample(i+channels-1)>0;
      else if(color===3) opaque=(transparency?.[sample(i)]??255)>0;
      else if(color===0&&transparency?.length>=2) opaque=sample(i)!==transparency.readUInt16BE(0);
      else if(color===2&&transparency?.length>=6) opaque=![0,1,2].every(k=>sample(i+k)===transparency.readUInt16BE(k*2));
      if(opaque){top=Math.min(top,y);bottom=y;}
    }
    prev=line;
  }
  return {...info,alphaHeight:bottom<0?0:bottom-top+1};
}

function report(rows) {
  const esc = v => String(v ?? '—').replace(/\\/g,'\\\\').replace(/\|/g,'\\|').replace(/[\r\n]+/g,' ');
  const table = vals => '| ' + vals.map(esc).join(' | ') + ' |';
  const missing = x => ['Datei fehlt','nicht registriert','keine URL'].includes(x.status);
  const unclear = x => x.status==='unklar' || x.inferred;
  const shared = x => x.shared.length>0;
  const variants = r => r.variant || r.alias;
  const noHeight = r => r.size.alphaHeight===undefined;
  const groups = [...Array.from({length:7},(_,i)=>({label:'Kapitel '+(i+1),rows:rows.filter(r=>r.chapters.includes(i+1))})),
    {label:'Kapitel offen',rows:rows.filter(r=>!r.chapters.length)}];
  const gap = r => missing(r.battle)||missing(r.card)||missing(r.overworld)||shared(r.battle)||shared(r.card)||shared(r.overworld)||variants(r)||unclear(r.battle)||unclear(r.card)||unclear(r.overworld)||noHeight(r)||r.size.alphaHeight===0;
  const line = (label, rs) => table([label,rs.length,...[
    r=>missing(r.battle),r=>shared(r.battle),r=>r.variant,r=>r.alias,r=>unclear(r.battle),
    r=>missing(r.card),r=>shared(r.card),r=>unclear(r.card),
    r=>missing(r.overworld),r=>shared(r.overworld),r=>unclear(r.overworld),
    noHeight,r=>r.size.alphaHeight===0,gap
  ].map(fn=>rs.filter(fn).length)]);
  const out=['# KF – Gegner ohne eigene Grafik', '',
    'Erzeugt aus `loadContent()` (`tests/helpers.js`) und den importierten Registries aus `src/world/assets.js`. Keine Grafik oder Spieldaten geändert.', '',
    '**Priorität:** Kapitel 1–3 (Early Access), anschließend Kapitel 4–7. Kapitel ohne belegbare Zuordnung werden separat geführt.',
    '', '## Zusammenfassung', '',
    '| Kapitel | Begegnungen | Kampf fehlt | Kampf geteilt | Variante | Anim-Alias | Kampf unklar | Bestiar fehlt | Bestiar geteilt | Bestiar unklar | Kartenfigur fehlt | Kartenfigur geteilt | Kartenfigur unklar | Höhe offen | Frame leer | Befund |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
    ...groups.map(g=>line(g.label,g.rows)),line('Gesamt (eindeutige IDs)',rows),'',
    'Zählung je Begegnungs-ID, Kategorien können überlappen. Begegnungen mit Referenzen in mehreren Kapiteln stehen in jedem dieser Kapitel; die Gesamtzeile zählt jede ID einmal. Ein geteiltes PNG zählt für alle betroffenen IDs; daraus folgt nicht automatisch, welche ID das ursprüngliche Motiv besitzt.',
    '„Fehlt“ umfasst fehlende Registry-Zuordnung, fehlende URL bzw. einen belegten Pfad ohne Datei. „Unklar“ umfasst mehrdeutige/nicht auflösbare Registry-Werte und aus einem Schlüssel abgeleitete Dateipfade. Ein Animationsalias allein beweist keine geliehene Bilddatei. Eine eingetragene Variante wird separat gezählt; die Umfärbung wird nicht visuell geprüft.',
    'Höhe = kleinste vertikale Alpha-Spanne aller Pixel mit Alpha > 0 in der linken oberen Zelle, inklusive sichtbarer Effekte und Schatten. 0 bedeutet leere Zelle. Keine Schätzung von Zellmaßen bei fehlenden Metadaten; Adam7-PNGs werden als nicht messbar ausgewiesen.',
    'Kapitelzuordnung: explizite Begegnungsdaten vor Karten-ID/Kampagnen- oder Kartenreferenzen; danach ID-Präfix als gekennzeichnete Heuristik. Keine stillschweigende Einordnung unbekannter IDs in Kapitel 1. Boss/Elite: explizite Flags oder Typ/Rang; — bedeutet kein erkanntes Kennzeichen.',
    '', '## Einzelbefunde', ''];
  function graphic(x) {
    const state = x.status==='vorhanden' ? (x.shared.length?'geteilt':'einzigartig in diesem Bestand') : x.status;
    return [state,x.file,x.inferred?'Pfad abgeleitet':null,x.shared.length?'mit '+x.shared.join(', '):null,x.via,x.note].filter(Boolean).join('; ');
  }
  function severity(r) {
    if (missing(r.battle)||r.size.alphaHeight===0) return 0;
    if (missing(r.card)||missing(r.overworld)||unclear(r.battle)||unclear(r.card)||unclear(r.overworld)||noHeight(r)) return 1;
    return gap(r)?2:3;
  }
  for (const g of groups) {
    out.push('### '+g.label,'', '| ID | Name | Boss/Elite | Kampfblatt | Bestiar-Karte | Kartenfigur | Zellgröße / Höhe Frame 1 | Befund | Kapitelbeleg |',
      '|---|---|---|---|---|---|---|---|---|');
    for (const r of [...g.rows].sort((a,b)=>severity(a)-severity(b)||a.id.localeCompare(b.id,'de'))) {
      const notes = [];
      if (missing(r.battle)) notes.push('Kampfblatt fehlt/keine direkte Registrierung');
      if (shared(r.battle)) notes.push('Kampfblatt geteilt');
      if (r.variant) notes.push('Variante eingetragen');
      if (r.alias) notes.push('Animationsalias eingetragen');
      if (missing(r.card)) notes.push('Bestiar fehlt');
      if (shared(r.card)) notes.push('Bestiar geteilt');
      if (missing(r.overworld)) notes.push('Kartenfigur fehlt/keine direkte Registrierung');
      if (shared(r.overworld)) notes.push('Kartenfigur geteilt');
      for (const [label,item] of [['Kampf',r.battle],['Bestiar',r.card],['Kartenfigur',r.overworld]]) if (unclear(item)) notes.push(label+' unklar');
      if (noHeight(r)) notes.push('Höhe offen');
      if (r.size.alphaHeight===0) notes.push('Frame 1 leer');
      const sz = (Number.isInteger(r.size.fw)&&Number.isInteger(r.size.fh)?r.size.fw+' × '+r.size.fh+' px':'Zelle offen')+' / '+
        (noHeight(r)?'offen ('+r.size.error+')':r.size.alphaHeight+' px');
      const label=['Blocker-Kandidat','Verwirrung/Prüfbedarf','Kleinigkeit/Art-Backlog','kein erkannter Befund'][severity(r)];
      out.push(table([r.id,r.name,r.rank,graphic(r.battle),graphic(r.card),graphic(r.overworld),sz,label+(notes.length?': '+notes.join('; '):''),r.source]));
    }
    if (!g.rows.length) out.push(table(['—','—','—','—','—','—','—','Keine zugeordneten Begegnungen','—']));
    out.push('');
  }
  out.push('## Grenzen der statischen Prüfung','','Die Auswertung prüft Dateien, Registry-Zuordnungen und Alpha-Rahmen. Laufzeit-Fallbacks, dynamische Texturen und tatsächliche Sichtbarkeit auf der Karte sind damit nicht nachgewiesen. Unklare Registry-Einträge müssen im Spiel oder durch einen gezielten Import überprüft werden.','');
  return out.join('\n');
}

const root = fileURLToPath(new URL('../../', import.meta.url));
const abs = file => resolvePath(root, file);
const exists = file => {
  try { return statSync(abs(file)).isFile(); }
  catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false;
    throw error;
  }
};
const args = process.argv.slice(2);
if (args.some(arg => arg !== '--write')) throw new Error('Aufruf: node tools/codex/grafik_luecken.mjs [--write]');
const rows = inspect({content:loadContent(), assets, exists,
  measure:(file, meta)=>readAlphaFrame(file,meta,f=>readFileSync(abs(f)),inflateSync)});
const markdown = report(rows);
if (args.includes('--write')) {
  const destination = abs('docs/qa/codex_KF.md');
  writeFileSync(destination,markdown+'\n','utf8');
  console.log('Bericht geschrieben: docs/qa/codex_KF.md ('+rows.length+' Begegnungen)');
} else console.log(markdown);
