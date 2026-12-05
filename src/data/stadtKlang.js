/**
 * Stadtklang (2026-11-29): Umgebung je Stadt, Ort, Tageszeit und Wetter für Kettlegate, Wexmoor, Dunscar, Calderwick
 * und Briarholt, nach dem Vorbild der Varrowmouth-Gezeiten (data/gezeitenStimmung.js). Reine Zuordnung ohne Phaser,
 * getestet in tests/stadt_klang.test.js; core/sounds.js fragt hier nach, WorldScene spielt ab (Regler „Effekte“).
 *
 * Klänge: manifest-sfx6.json (tools/audio/sfx/generate_sfx6.py). Darin auch die Dunscar-Notenklänge aus
 * public/audio/musik/ds_klaenge_welt.json (Zugpfiff, Bremse, Schalterglocke, Gerüstwind, Stimmen, Phonograph …),
 * die vorher nie gespielt wurden; sie sind offline mit dem Spiel-Synthesizer zu Effekten gerendert.
 *
 * Nur Stimmung: keine Spielmechanik, kein Einfluss auf Kampf, Wetterwirkung oder Balance.
 */

export const STADT_KLANG_STAEDTE = ['kettlegate', 'wexmoor', 'dunscar', 'calderwick', 'briarholt'];

/** Straßen und Plätze mit eigener Tag- und Nachtschleife (wenn kein fester Ortsklang in core/sounds.js steht). */
const STRASSEN = {
  kettlegate: { tag: 'kg_gassen_tag', nacht: 'kg_gassen_nacht', karten: ['altmarkt', 'nordtor', 'ankerhof', 'pestgassen', 'ashgrove'] },
  wexmoor: { tag: 'wx_ufer_tag', nacht: 'wx_ufer_nacht', karten: ['wx_oberstadt', 'wx_salzmarkt'] },
  dunscar: { tag: 'ds_stimmen_murmeln', nacht: 'ds_geruest_wind', karten: ['ds_endbahnhof', 'ds_schwellenring', 'ds_arbeiterbogen', 'ds_kalkmarkt', 'ds_letzter_bahnsteig'] },
  calderwick: { tag: 'cw_terrassen_tag', nacht: 'cw_terrassen_nacht', karten: ['cw_gleisfuss', 'cw_setzergasse', 'cw_quittungsmarkt', 'cw_witwenterrasse', 'cw_kronenarchiv'] },
  briarholt: { tag: 'bh_warm_draussen', nacht: 'bh_warm_draussen', karten: ['bh_kutschenhof__warm', 'bh_kesselgrund__warm', 'bh_winterpromenade__warm', 'bh_kutschenhalle__warm', 'bh_verlassene_waescherei__warm', 'bh_buegelraum'] },
};
/** Dunscars Brüche: tags Wind im Gerüst, fernes Klopfen kommt als Zufallsklang dazu. */
const DS_BRUCH = ['ds_klopfbruch', 'ds_unterschicht', 'ds_schlackengrube'];
/** Schenken: tags gedämpft (atmo_taverne), abends voll (taverne_abend). Der Teesaal hat tags seinen Phonographen. */
const SCHENKEN = { tavern: 'atmo_taverne', wx_glocke: 'atmo_taverne', ds_gasthaus: 'atmo_taverne', ds_teesaal: 'ds_phonograph' };
/** Stuben, Ämter und Wohnungen: leises Raumrauschen mit Wanduhr. */
const STUBEN = /^(haus_|buero$|revier|uhrturm$|sternwarte$|theater$|ballsaal$|warehouse$|rostkapelle$|wx_zelle$|mietskaserne$|kontor_|waisenhaus$|atelier$|pfandhaus$|bestatter$|hafenmeisterei$|wx_(akademie|wachhaus|lichtamt|lucent)$|ds_(lohnbuero|apotheke|pruefhaus)$|cw_(villa|archivsaal|pfandhaus|kueche|gepaeckhalle)$|bh_(aktenraum|speisesaal)(__warm)?$|bh_(stillenhaeuser|wurzelkranz)__warm$)/;
/** Unter der Erde, in Zwischenwelten und Treffpunkten hört man kein Wetter. */
const OHNE_WETTER = /keller|katakomb|crypt|gruft|kanal|grube|fundament|unterschicht|resonanz|traum|^ns_|^treffen_|^o3_|^hs_|^vm_registerkeller/;

/** Hört man an diesem Ort das Wetter durch Dach und Fenster? */
export function wetterHoerbar(mapId = '') {
  return !OHNE_WETTER.test(mapId);
}

/**
 * Ortsschleife nach Tageszeit oder null (dann entscheidet core/sounds.js wie bisher).
 * `vorrang` = true: gilt auch vor den festen Ortsklängen (Schenken abends).
 */
export function stadtAmbience(mapId = '', { night = false, city = null } = {}) {
  if (SCHENKEN[mapId]) return { id: night ? 'taverne_abend' : SCHENKEN[mapId], vorrang: true };
  for (const s of Object.values(STRASSEN)) if (s.karten.includes(mapId)) return { id: night ? s.nacht : s.tag, vorrang: false };
  if (DS_BRUCH.includes(mapId)) return { id: 'ds_geruest_wind', vorrang: false };
  if (STUBEN.test(mapId) && (!city || STADT_KLANG_STAEDTE.includes(city))) return { id: 'innen_ruhe', vorrang: false };
  return null;
}

/**
 * Wetterschleife. Draußen: Regen, Sturm, Nebelwind. Drinnen (über der Erde): Regen auf dem Dach, Sturm an den Fenstern.
 * Gibt undefined zurück, wenn core/sounds.js wie bisher entscheiden soll.
 */
export function stadtWetterLoop({ mapId = '', outdoor = false, wetter = null, ambience = null } = {}) {
  if (!wetterHoerbar(mapId)) return outdoor ? undefined : null;
  if (outdoor) {
    if (wetter === 'sturm') return 'atmo_sturm';
    if (wetter === 'nebel' && ambience !== 'atmo_wind_nebel') return 'atmo_wind_nebel';
    return undefined;
  }
  if (wetter === 'regen') return 'regen_dach';
  if (wetter === 'sturm') return 'sturm_drinnen';
  return null;
}

/** Zufallsklänge je Stadt, Tageszeit und Wetter; `every` in Sekunden wie in core/sounds.js randomSoundsFor. */
export function stadtRandomSounds(mapId = '', { night = false, wetter = null, outdoor = false, city = null } = {}) {
  const out = [];
  const add = (id, every) => out.push({ id, every });
  // Wetter, überall, wo man es hört
  if (wetterHoerbar(mapId) && city && city !== 'himmel' && city !== 'varrowmouth') {
    if (wetter === 'regen' || wetter === 'sturm') add('tropfen_rinne', outdoor ? 7 : 13);
    if (wetter === 'sturm') { add('donner_fern', outdoor ? 38 : 48); add('fensterladen', outdoor ? 26 : 34); }
  }
  if (STUBEN.test(mapId)) add('dielen_knarren', 42);
  switch (city) {
    case 'kettlegate':
      if (!outdoor) break;
      if (!night && /^(altmarkt|nordtor|ankerhof|docks|pestgassen)$/.test(mapId)) add('hufe_vorbei', 48);
      if (night && /^(altmarkt|nordtor|ankerhof|docks)$/.test(mapId)) add('schenke_laerm', 34); // die Schenken haben noch offen
      if (night && /^(nordtor|ankerhof|pestgassen|ashgrove|marsch)$/.test(mapId)) add('hund_fern', 55);
      if (night && /^(ashgrove|ebba|kraterwald|marsch)$/.test(mapId)) add('eule', 60);
      if (night && /^(altmarkt|nordtor)$/.test(mapId)) add('turmuhr_schlag', 150);
      break;
    case 'wexmoor':
      if (!outdoor) break;
      if (!night && /^wx_(bojenhafen|altstadt)$/.test(mapId)) add('ruder', 40);
      if (night && /^wx_(altstadt|salzmarkt|bojenhafen)$/.test(mapId)) add('schenke_laerm', 38); // aus der Glocke
      if (night && /^wx_(oberstadt|salzmarkt|pfahldorf)$/.test(mapId)) add('hund_fern', 70);
      if (night && /^wx_(torfstich|pfahldorf|vergessmoor|flossfriedhof|oberstadt)$/.test(mapId)) add('eule', 55);
      break;
    case 'dunscar':
      if (mapId === 'ds_speisewagen' || mapId === 'ns_speisewagen') add('ds_walze_start', 120);
      if (/^ds_(endbahnhof|lohnbuero)$/.test(mapId) && !night) add('ds_schalter_klingel', 45);
      if (!outdoor) break;
      if (/^ds_(klopfbruch|unterschicht|schlackengrube|bruchstufen)$/.test(mapId)) add('ds_klopfen_fern', night ? 60 : 24);
      add('ds_kalkstaub', wetter === 'sturm' ? 14 : 36);
      if (/^ds_(endbahnhof|letzter_bahnsteig|signalhang|rangierwueste|schwellenring)$/.test(mapId)) add('ds_zug_pfiff_fern', night ? 140 : 95);
      if (!night && /^ds_(endbahnhof|letzter_bahnsteig)$/.test(mapId)) add('ds_zug_bremse', 170);
      if (night && /^ds_(arbeiterbogen|kalkmarkt)$/.test(mapId)) { add('schenke_laerm', 40); add('hund_fern', 75); }
      break;
    case 'calderwick':
      if (/^cw_(archivsaal|pfandhaus|villa|kronenarchiv)$/.test(mapId)) add('cw_stempel', night ? 70 : 26);
      if (!outdoor) break;
      if (STRASSEN.calderwick.karten.includes(mapId)) add('cw_rohrpost_ankunft', night ? 110 : 55);
      if (/^cw_(gleisfuss|witwenterrasse)$/.test(mapId)) add('cw_aufzug_halt', night ? 140 : 70);
      if (night && /^cw_(kronenarchiv|witwenterrasse|quittungsmarkt)$/.test(mapId)) add('turmuhr_schlag', 130);
      if (night && mapId === 'cw_witwenterrasse') add('hund_fern', 80);
      break;
    case 'briarholt':
      if (!outdoor) break;
      if (!night && /^bh_(kutschenhof|kutschenhalle)/.test(mapId)) add('hufe_vorbei', 50);
      if (!night && /^bh_(winterpromenade|pavillon|kutschenhof)/.test(mapId)) add('bh_kurglocke', 120);
      if (night && /^bh_(glasgaerten|stillenhaeuser|winterpromenade|wurzelkranz)$/.test(mapId)) add('eule', 70);
      break;
    default: break;
  }
  return out;
}

/** Innenböden aus Stein oder Fliesen (Hallen, Ämter, Kliniken): heller Absatz statt Pflaster. */
const FLIESEN = /^(theater|cw_(archivsaal|sortierhalle|druckerei|kueche)|bh_(stille|klinik|labor|mutterhaus)|b_sanatorium|r_(lucent|wachhaus|akademie)|j_resonanzkammer)/;
/** Briarholts kalte Fassungen: der Boden ist überfroren. */
const BH_KALT = /^bh_\w+_kalt$/;

/**
 * Schritt-Untergrund nach Stadt und Wetter, angewandt auf das Ergebnis von core/sounds.js footstepSound.
 * Nasses Pflaster bei Regen und Sturm, Reif bei Frost und in Briarholts kalter Fassung, Fliesen in Hallen.
 */
export function stadtSchritt(step, theme = '', ch = '', { outdoor = false, wetter = null, mapId = '' } = {}) {
  const hart = step === 'schritt_pflaster' || step === 'schritt_terrasse' || step === 'schritt_kalk';
  if (!outdoor) {
    if ((step === 'schritt_pflaster' || step === 'schritt_terrasse') && '.s'.includes(ch) && ch && FLIESEN.test(theme)) return 'schritt_fliese';
    return step;
  }
  if (/^vm_|^hs_/.test(mapId) || /^vm_/.test(theme)) return step; // Varrowmouth hat eigene Schritte, die Himmelsstadt kein Wetter
  if (wetter === 'regen' || wetter === 'sturm') {
    if (step === 'schritt_kalk') return 'schritt_schlick'; // nasser Kalk wird zu Brei
    if (hart) return 'schritt_nass';
  }
  if (hart && (wetter === 'frost' || BH_KALT.test(theme))) return 'schritt_reif';
  return step;
}
