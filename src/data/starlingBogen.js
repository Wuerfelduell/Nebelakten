/**
 * Starlings Bogen (Seb 2026-11-30, Brainstorm „Kapitelenden“): Starling ist dir immer genau eine Stufe voraus.
 *
 * - Kettlegate (Fall 9): Phase 1 besiegbar, Phase 2 Starling als Sequenz 4. Keine Sperren: Jeder Treffer, der durchgeht,
 *   wirft dich um, aber jeder Schlag ist parierbar. Wer ewig perfekt pariert, gewinnt (Erntelinse + Seq-4-Rest + Erfolg).
 *   Die Werte stehen in data/encounters.json (starling_fight, starling_stern), die Texte in fall9.json und case_09.json.
 * - Dunscar (Endbahnhof): Phase 1 Starling in Menschenform (besiegbar), Phase 2 seine Pfadgestalt der Sequenz 3. Sieht
 *   machbar aus (sein Leben fällt erst schnell), wird aber mit jeder Runde stärker und erntet ab der Hälfte zurück, was du ihm
 *   genommen hast, wenn du die Ernte nicht parierst. Niederlage: Er nimmt dich mit nach oben, du verbrennst vor dem Thron.
 *   Sieg (fast nie): Starlings Fahrschein + Seq-3-Rest + Erfolg, er flieht in den Zug. Wer ihm nachfährt, sitzt mit ihm im Waggon
 *   und steht neben ihm vor dem Thron (DS_ZUG_TEXT, Seb 02.12.2026: Der Sieger bekommt mindestens so viel Geschichte wie der Verlierer).
 *   Beide Wege enden mit dem Sturz und, nach dem Aufprall, der Kapitelende-Karte (data/aufstieg.js, k3EndeKarte).
 * - Thron (zweiter Aufstieg): Mit dem Fahrschein rufst du seine Gestalt sofort und sparst dir Phase 1.
 * - Wexmoor: Brandt ist Pfadgängerin (Seq 5, Laterne) und Starling unterstellt. Siehe applyWexmoorBrandt.
 *
 * Grundsatz (Seb): keine harten Locks. Kein Schadensdeckel, keine Lebensuntergrenze, kein „du kratzt nur“.
 * Alles wird geduzt.
 */
import { STURZ_ZIEL, STURZ_ENDE_EFFECTS } from './aufstieg.js';
import { K6_STARLING } from './zweiterAufstieg.js';
import { freieKachel } from './calderwickStory.js';

// Alles parierbar (sonst wäre der härteste Einzelschlag automatisch nicht parierbar, CombatGruppe): keine versteckte Sperre
const schlag = (name, damage, hits, extra = {}) => ({ name, damage, hits, unparryable: false, ...extra });

/** Belohnungen (core/StarlingBogen.js): Gegenstand für jeden Spieler + Rest des eigenen Pfades dieser Sequenz. */
export const STARLING_BEUTE = {
  k1: { item: 'starling_erntelinse', rest: 4 },
  k3: { item: 'starling_fahrschein', rest: 3 },
};
export const K1_SIEG = 'starling_k1_sieg';
export const K3_SIEG = 'starling_k3_sieg';
export const DS_STARLING = 'ds_starling';
export const DS_GESTALT = 'ds_starling_gestalt';
export const K6_GESTALT = 'hs2_starling_gestalt';

export const STARLING_ITEMS = {
  starling_erntelinse: {
    name: 'Starlings Erntelinse', kind: 'artifact', weight: 0.5, rarity: 'okkult',
    boons: [{ key: 'digest_mult', value: 2, text: 'Tränke verdauen doppelt so schnell.' }],
    curses: [{ key: 'unruhe_gain', value: 1.15, text: 'Was du schneller verdaust, rumort lauter: +15 % Unruhe.' }],
    desc: 'Ein Brennglas ohne Fassung, warm wie eine Hand. Starling hat damit Licht geerntet. In deiner Tasche erntet es für dich, und es hat es eilig. In jeder anderen Hand bleibt es kalt.',
  },
  starling_fahrschein: {
    name: 'Starlings Fahrschein', kind: 'key', weight: 0,
    desc: 'Ein Fahrschein nach oben, einmal gelocht, auf Starlings Namen. Er hat ihn auf dem Bahnsteig verloren. An der Endstation trägt ein Fahrschein den wahren Namen, die wahre Gestalt und das Ziel seines Fahrgastes, und wer ihn vorzeigt, darf verlangen, dass der Fahrgast sich ausweist. Hältst du ihn Starling am Thron entgegen, muss er dir sofort zeigen, was er ist.',
  },
  // Seb 2026-12-02: Starling stirbt am Thron und lässt den ersten Rest eines Erzengels zurück (Icon folgt mit Codex FJ–FO)
  rest_koenig_starling: {
    name: 'Starlings Rest', kind: 'key', weight: 1,
    desc: 'Der Rest eines Erzengels, kalt und schwer wie ein Stein aus Licht. Was Starling oben war, ohne den Menschen. Eine der drei Hauptzutaten für Sequenz 0.',
  },
  brandt_siegelring: {
    name: 'Brandts Siegelring', kind: 'artifact', weight: 0.2, rarity: 'okkult',
    boons: [{ key: 'dmg_mult', value: 1.12, text: '+12 % Schaden.' }, { key: 'max_hp', value: 30, text: '+30 maximales Leben.' }],
    curses: [{ key: 'honor_loss', value: 1.25, text: 'Ansehensverluste wiegen 25 % schwerer: Wer den Ring sieht, erkennt das Lichtamt.' }],
    desc: 'Der Siegelring der Lichtmeisterin. Innen, wo nur die Trägerin hinsieht, ist ein Stern eingraviert und ein einzelner Buchstabe: L. Kein Geschenk, ein Pfand: das Siegel ihrer Abmachung mit Starling.',
  },
};

// ---------------------------------------------------------------------------------------------------------------------
// Dunscar: Starling am Endbahnhof

/**
 * Starlings Begrüßung richtet sich nach der Nacht in Kettlegate (Seb 02.12.2026, Codex-Bericht Punkt 5): Er hat dich zu Boden gelegt
 * (Niederlage, auch für alte Stände), du hast seine Erscheinung zerschlagen (Sieg), oder ihr seid euch nie begegnet, weil die Razzia
 * zu früh kam oder Miriam Vey beschuldigt wurde. `bed`: Bedingungen der Variante (die erste passende gilt, sonst die Niederlage).
 */
export const DS_DAMALS = {
  niederlage: { text: 'als ich dich auf den Boden gelegt habe.' },
  sieg: { bed: { requires_flags: [K1_SIEG] }, text: 'als du in der Sternwarte mein Abbild zerschlagen hast. Ein Bild auf Glas. Heute bin ich ganz hier.' },
  vey: { bed: { requires_flags: ['c9_wrong'], hide_if_flags: ['starling_k1_niederlage'] }, text: 'als ganz Kettlegate eine Frau mit geliehenem Gesicht gesucht hat und keiner nach oben sah. Wie geht es Miriam Vey? Sie bezahlt immer noch für meine Ernte.' },
  razzia: { bed: { requires_flags: ['star_fallen'], hide_if_flags: ['starling_k1_niederlage'] }, text: 'als ihr am hellen Mittag eine leere Kuppel gestürmt habt. Begegnet sind wir uns dort nie. Das holen wir heute nach.' },
};
const dsIntro = (nacht) => `Starling steht am Ende des Bahnsteigs, wo die Gleise nicht weiterführen, sondern nach oben. ${nacht === 'razzia' ? 'Er sieht älter aus, als du ihn dir vorgestellt hast, und zugleich leichter.' : 'Er sieht älter aus als in Kettlegate und zugleich leichter.'}\n\n„Du bist gewachsen“, sagt er, ohne sich umzudrehen. „Halbgott. Genau da, wo ich damals stand, ${DS_DAMALS[nacht].text}“ Er dreht sich um. „Einundvierzig Jahre ging alles, was ich geerntet habe, nach oben. Seit Kettlegate darf ich behalten. Seitdem hatte ich genauso viel Zeit wie du, mein Bester. Als in Dunscar die Signale auf Grün sprangen, wusste ich, dass sich die Reise lohnt.“`;
/** Varianten [{ text, ...Bedingungen }] eines Textes, der die Begrüßung enthält (Lesestelle `texte`, Kampf `intro_varianten`). */
const dsVarianten = (bau) => Object.entries(DS_DAMALS).filter(([, v]) => v.bed).map(([nacht, v]) => ({ ...v.bed, text: bau(nacht) }));
const DS_FELS = '„Unten suchen sie ihn unter dem Fels, mit Opfermarken und Grubenlicht“, sagt er. „Dort hat er nur angefangen. Sitzen tut er oben.“';
/**
 * Was dir aus Wexmoor nachgerufen wurde (uebergaenge.js, Abschied; Storybericht 02.12.: beide Versprechen blieben unbezahlt):
 * Zunder will die genaue Zahl wissen (Ende moor), Hale will ihn lebend vor Gericht (Ende rein). Am Bahnsteig fragst du.
 */
export const DS_WEXMOOR = {
  moor: { flag: 'k2_end_moor', text: '„Wie viele waren es in Wexmoor?“, fragst du. „Die genaue Zahl.“ Starling sieht dich an, als hättest du nach dem Wetter gefragt. „Ich zähle nicht, was ich ernte. Ich wiege es. Gezählt hat immer nur Wexmoor.“' },
  rein: { flag: 'k2_end_rein', text: '„Hale will dich lebend“, sagst du. „Vor Gericht.“ Starling lächelt beinahe freundlich. „Das Ministerium nennt mich einen Zeugen, und sie will einen Angeklagten. Sag ihr, das Gericht, vor dem ich stehe, tagt weiter oben.“' },
};
/** Bahnsteig-Varianten: erst Wexmoor-Ende mal Kettlegater Nacht, dann nur die Nacht (die erste passende gilt). */
const dsBahnsteigVarianten = () => [
  ...Object.entries(DS_WEXMOOR).flatMap(([wex, w]) => [
    ...dsVarianten((nacht) => dsStarlingText(nacht, wex)).map((v) => ({ ...v, requires_flags: [...(v.requires_flags ?? []), w.flag] })),
    { requires_flags: [w.flag], text: dsStarlingText('niederlage', wex) },
  ]),
  ...dsVarianten(dsStarlingText),
];
export const dsStarlingText = (nacht, wex = null) => `${dsIntro(nacht)}\n\n${DS_FELS}${wex ? `\n\n${DS_WEXMOOR[wex].text}` : ''}\n\nHinter ihm wartet ein Zug ohne Lok, die Türen offen. Er stellt seinen Koffer ab. Du kennst diese Art Zug. Nachts hört man in Dunscar Züge auf Gleisen fahren, die längst stillgelegt sind. Dieser hier hält.`;
const dsKampfIntro = (nacht) => `${dsIntro(nacht)}\n\n„Fangen wir klein an. So, wie du mich kennst.“`;

// Der Sieger fährt Starling nach (auf_zug_nach_oben): Gespräch im Waggon, Thron, Sturz. Starling weiß nicht, dass du seinen Fahrschein hast
// (Kapitel 6: „Du hast ihn aufgehoben?“), und sein eigener Fall bleibt Kapitel 4 vorbehalten (Ruth Malliver liest den Eintrag vor).
const DS_ZUG_TEILE = [
  'Du steigst ein. Die Türen schließen sich ohne Laut, und der Boden unter dem Zug kippt weg. Kein Rattern, kein Pfiff, nur ein langes Steigen durch Rauch, dann durch Wolken, dann durch etwas, das heller ist als jedes Licht, das du kennst.',
  'Starling sitzt einen Waggon weiter, den Mantel bis zum Kragen geschlossen. Er steht nicht auf, als du die Tür aufschiebst. „Setz dich“, sagt er. „Hier oben schlägt man sich nicht. Hier wird gewogen.“ Zum ersten Mal sieht er müde aus.',
  '„Bis hierher durfte ich dich nicht töten, und du solltest wachsen“, sagt er. „Er will dich sehen. Als Halbgott, nicht vorher. Warum, hat er mir nie gesagt.“ Er betrachtet seine Hände, als fehle eine. „Dass du mir dabei die Gestalt zerbrichst, stand in keinem Fahrplan.“',
  'Der Zug hält, wo nichts ist außer Licht und einem Thron, auf dem niemand sitzt und der trotzdem voll ist. Starling steigt mit dir aus und bleibt neben dir stehen, nicht vor dir. „Mich zu schlagen macht dich nicht schwer“, sagt er leise. „Hier wiegt man, was man geerntet hat. Du hast nur gewonnen. Das ist nicht dasselbe.“',
  'Dann trifft dich das Licht. Es frisst dich nicht, es wiegt dich, und du bist zu leicht. Starling sieht zu, die Hände in den Manteltaschen, und sieht nicht weg. „Ich kenne den Weg nach unten“, sagt er noch. „Besser, als du denkst. Steh schneller wieder auf als die anderen.“',
  // Seb 07.12. (Entscheidung 13): Der Fall selbst gehört der Zwischenszene, der Text endet beim Licht. Der Fahrschein bleibt.
  'In deiner Tasche steckt sein Fahrschein. Er hat nicht gemerkt, dass er fehlt.',
];
export const DS_ZUG_TEXT = DS_ZUG_TEILE.join('\n\n');
/** Seb 07.12. (Entscheidung 14): zu zweit steigt ihr beide ein. */
// Prüfung NY: die Türen schließen sich nur einmal, erst wenn ihr beide drin seid
export const DS_ZUG_KOOP_EINSTIEG = 'Du steigst ein, dein Mitspieler direkt hinter dir. Die Tür schließt sich erst, als ihr beide drin seid, als hätte der Zug gezählt. Dann kippt der Boden unter dem Zug weg. Kein Rattern, kein Pfiff, nur ein langes Steigen durch Rauch, dann durch Wolken, dann durch etwas, das heller ist als jedes Licht, das du kennst.';
export const DS_ZUG_TEXT_KOOP = [DS_ZUG_KOOP_EINSTIEG, ...DS_ZUG_TEILE.slice(1)].join('\n\n');

function dsStarling() {
  return {
    id: DS_STARLING, name: 'Lucius Starling', sprite: 'npc:cultist', sheet: 'enemy_starling', tint: '#f4f8ff', occult: false,
    chapter: 3, boss: true, tier_seq: 3, hp: 3400, armor: 40, fleeable: false, duo_hp_mult: 1.6,
    intro: dsKampfIntro('niederlage'), intro_varianten: dsVarianten(dsKampfIntro),
    attacks: [schlag('Brennglas', 34, [900, 1300]), schlag('Sternregen', 15, [500, 750, 1000, 1250, 1500]),
      { name: 'Geliehener Schatten', action: 'guard', value: 10, text: 'Ein fremder Schatten legt sich wie ein Mantel um ihn: +10 Abwehr.' },
      schlag('Fallender Stern', 46, [2100])],
    on_win: { heal: 'full', nerves: 40, combat: DS_GESTALT },
    lose_text: 'Starling hilft dir auf, ohne Eile. „Nicht einmal die Menschenform? Komm wieder, wenn du wach bist. Der Zug wartet. Ich auch.“',
    win_text: 'Starling taumelt gegen den Prellbock. Für einen Atemzug sieht er aus wie der alte Professor aus der Sternwarte, grau und klein.\n\nDann lacht er. „Gut. Dann eben richtig.“ Licht reißt ihn auseinander und setzt ihn neu zusammen, größer, heller, mit zu vielen Händen. Du kommst wieder zu Atem (volles Leben, +40 Nerven).',
  };
}

const DS_GESTALT_INTRO = (zeichen) => `Die Pfadgestalt füllt den Bahnsteig. ${zeichen}\n\n„Pariere alles“, sagt Starling mit zwölf Stimmen. „Dann hast du eine Chance. Rechnerisch.“`;
const DS_GESTALT_SIEG = (ausruf) => `Die Gestalt bricht. Nicht ganz, nur an den Rändern, aber Starling geht auf ein Knie, und zwölf Hände greifen ins Leere. Eine davon bricht ab und verlischt auf den Schwellen. Seinen Körper hast du nicht getroffen, nur das, was er aus fremdem Licht gebaut hat.\n\n${ausruf}, sagt er, und es klingt nicht wütend. „Du hältst dich nicht an den Fahrplan.“ Er rafft sich auf und springt in den Zug. Auf dem Bahnsteig bleibt etwas liegen, ein gelochter Fahrschein auf seinen Namen.\n\nDie Türen bleiben offen. Vor ihnen steht ein Schaffner ohne Gesicht.`;

function dsGestalt() {
  // Leben fällt anfangs fast so schnell wie in Phase 1 (Köder), aber jede Runde schlägt er härter (ramp) und ab der Hälfte
  // erntet er: Ein Ernte-Treffer, der durchgeht, heilt ihn um einen Teil seines Lebens. Alles ist parierbar.
  // Seb 06.12.2026 (Balancebericht HU: Laterne, Maske, Moor und Uhr schlugen ihn in 3 von 4 Proben, gewollt ist „fast nie“):
  // - occult: false. Die Gestalt ist ein Heiliger aus geerntetem Licht, heiliger Schaden zählt gegen ihn nicht doppelt
  //   (Laterne gewann über ihren doppelten heiligen Grundschaden, okkulte Waffen über ihren Bonus).
  // - nur_parade: Die Lichtfäden der Ernte folgen dir. Ausweichen hilft nicht (auch kein „nächster Angriff geht ins Leere“),
  //   nur die Parade. Uhr, Maske und Moor überlebten die Ernte sonst über Ausweichen. „Pariere alles“ gilt jetzt wörtlich.
  // Messung: tools/sim/starling_bogen.mjs und tools/balance/hu-lauf.mjs; Geübte gewinnen mit keinem Pfad, wer perfekt pariert, schon.
  const ernte = (name, damage, hits, anteil) => schlag(name, damage, hits, { ernte: anteil, nerves: 6, nur_parade: true });
  return {
    id: DS_GESTALT, name: 'Lucius Starling, Sequenz 3', sprite: 'npc:cultist', sheet: 'enemy_starling_s3', tint: '#fff8e0', occult: false,
    chapter: 3, boss: true, tier_seq: 3, hp: 9000, armor: 40, ramp: 0.12, fleeable: false, duo_hp_mult: 1.6,
    intro: DS_GESTALT_INTRO('Über ihr hängt das Zeichen, das du aus Kettlegate kennst, nur eine Stufe höher: Sequenz 3. Heiliger.'),
    intro_varianten: [DS_DAMALS.vey, DS_DAMALS.razzia].map((v) => ({ ...v.bed, text: DS_GESTALT_INTRO('Über ihr hängt ein Zeichen, das du nie gesehen hast und trotzdem lesen kannst: Sequenz 3. Heiliger.') })),
    attacks: [schlag('Zwölf Hände', 40, [600, 900, 1200, 1500]), schlag('Brennglas des Heiligen', 78, [900, 1500]), schlag('Sternregen', 32, [500, 750, 1000, 1250, 1500])],
    phase2: {
      meldung: 'Starling öffnet die Hände. Aus deinen Wunden steigen dünne Lichtfäden zu ihm hinauf. Jetzt erntet er. Du erkennst die Hände. Eine löscht Licht, eine raubt Stimmen, eine löst Schatten, eine zieht Namen, eine greift nach Traumfäden, eine hält einen Fahrschein, eine trägt das Siegel des Lichtamts. Die Fäden folgen dir, wohin du auch ausweichst. Nur eine Parade schneidet sie ab.',
      attacks: [ernte('Ernte', 100, [1100, 1700], 0.1), schlag('Zwölf Hände', 54, [500, 800, 1100, 1400]), ernte('Die große Ernte', 140, [2200], 0.16)],
    },
    on_win: { sets_flags: [K3_SIEG], honor: 20, honor_reason: 'Einen Heiligen geschlagen', starling_beute: 'k3' },
    on_lose: { ...STURZ_ENDE_EFFECTS, sets_flags: [...STURZ_ENDE_EFFECTS.sets_flags, 'starling_k3_niederlage'] },
    // Seb 14.12.: Die Niederlage trägt die Geschichte weiter (kein Albtraum-Tod, Reisestempel im Ergebnis)
    story_niederlage: true, reise_stempel: true,
    lose_to: STURZ_ZIEL, lose_money: 0,
    lose_text: 'Du liegst auf dem Bahnsteig, und Starling hebt dich auf, als wögest du nichts. Für ihn wiegst du nichts.\n\n„Du bist gewachsen“, sagt er. „Ich auch. Komm, ich zeig dir, wofür wir wachsen.“ Leiser, mehr zu sich selbst: „Er will dich sehen. Als Halbgott, nicht vorher. Bis hierher durfte ich dich nicht töten, und du solltest wachsen. Warum, hat er mir nie gesagt.“\n\nEr trägt dich in den Zug. Die Türen schließen sich ohne Laut, der Boden kippt weg, und ihr steigt, durch Rauch, durch Wolken, durch etwas, das heller ist als jedes Licht, das du kennst. Oben setzt er dich vor einem Thron ab, auf dem niemand sitzt und der trotzdem voll ist.\n\nDann trifft dich das Licht. Es frisst dich nicht, es wiegt dich, und du bist zu leicht. Starling sieht zu, die Hände in den Manteltaschen.',
    // Seb 07.12. (Entscheidung 14): zu zweit trägt er euch beide
    lose_text_koop: 'Ihr liegt beide auf dem Bahnsteig. Starling hebt dich auf, als wögest du nichts, und nimmt deinen Mitspieler unter den anderen Arm. Für ihn wiegt ihr nichts.\n\n„Du bist gewachsen“, sagt er. „Ich auch. Komm, ich zeig dir, wofür wir wachsen.“ Leiser, mehr zu sich selbst: „Er will dich sehen. Als Halbgott, nicht vorher. Bis hierher durfte ich dich nicht töten, und du solltest wachsen. Warum, hat er mir nie gesagt.“\n\nEr trägt euch beide in den Zug. Die Türen schließen sich ohne Laut, der Boden kippt weg, und ihr steigt, durch Rauch, durch Wolken, durch etwas, das heller ist als jedes Licht, das du kennst. Oben setzt er euch vor einem Thron ab, auf dem niemand sitzt und der trotzdem voll ist.\n\nDann trifft euch das Licht. Es frisst euch nicht, es wiegt euch, und ihr seid zu leicht. Starling sieht zu, die Hände in den Manteltaschen.',
    // „Schon wieder“ sagt er nur, wenn du schon in Kettlegate seine Erscheinung geschlagen hast
    win_text: DS_GESTALT_SIEG('„Sieh an“'), win_texte: [{ requires_flags: [K1_SIEG], text: DS_GESTALT_SIEG('„Schon wieder“') }],
  };
}

/** Kapitel 6, Thron: Mit dem Fahrschein sofort die Gestalt (Phase 2 von hs2_starling, halbes Leben). */
function k6Gestalt(base) {
  return {
    ...base, id: K6_GESTALT, sheet: 'enemy_starling_s1', hp: Math.round(base.hp / 2), phase2: undefined,
    // Als Eröffnung gilt die Mindestzeit bis zum ersten Treffer (500 ms), in Phase 2 durfte er früher ansetzen
    attacks: base.phase2.attacks.map((a) => (a.hits?.[0] < 500 ? { ...a, hits: a.hits.map((h) => h + 500 - a.hits[0]) } : a)),
    intro: 'Du hältst ihm den Fahrschein entgegen. An der Endstation muss sich jeder Fahrgast ausweisen, der seinen Schein vorgezeigt bekommt. Starling sieht ihn an, dann dich. „Du hast ihn aufgehoben?“ Er seufzt. „Dann bringen wir es hinter uns.“\n\nEr steht auf, und der Thron hinter ihm lässt ihn. Keine Menschenform diesmal, kein Mantel, kein Frieren.',
  };
}

function applyDunscar(content) {
  content.encounters[DS_STARLING] = dsStarling();
  content.encounters[DS_GESTALT] = dsGestalt();
  content.loot[DS_STARLING] = { money: [0, 0], drops: [] };
  content.loot[DS_GESTALT] = { money: [3000, 3000], drops: [] };
  const b = content.maps.ds_endbahnhof;
  if (!b) return;
  const it = (id) => b.interactables.find((i) => i.id === id);
  const bahnsteig = it('auf_starling_bahnsteig');
  if (bahnsteig) Object.assign(bahnsteig, { text: dsStarlingText('niederlage'), texte: dsBahnsteigVarianten() });
  // Der Kampf: so lange sichtbar, bis Starling entweder dich mitgenommen hat (Sturz) oder du ihn geschlagen hast
  b.interactables.push({ id: 'ds_starling_kampf', kind: 'combat', encounter: DS_STARLING, tile: bahnsteig?.tile ?? [8, 10], prompt: 'Starling stellen', marker: true,
    visible_if: { requires_flags: ['auf_starling_gesehen'], hide_if_flags: [K3_SIEG, 'auf_verbrannt'] } });
  // Schaffner und Zug gibt es nur noch, wenn Starling geflohen ist (bei einer Niederlage nimmt er dich selbst mit)
  for (const id of ['auf_schaffner_tuer', 'auf_zug_nach_oben']) {
    const x = it(id);
    if (x) x.visible_if = { ...x.visible_if, requires_flags: [...(x.visible_if?.requires_flags ?? []).filter((f) => f !== 'auf_starling_gesehen'), K3_SIEG] };
  }
  // Rückweg (Koop: Spieler 2 kam erst nach „Finde Starling“ dazu, ist unter Seq 4 und ihr seid gestürzt): Der Lastenzug bringt euch
  // nach Dunscar, „der Schaffner am Endbahnhof lässt dich dann durch“. Ohne Sieg über Starling gäbe es sonst keinen Schaffner und keinen Zug zurück.
  const schaffner = it('auf_schaffner_tuer');
  if (schaffner) {
    const { requires_flags: rf = [], ...rest } = schaffner.visible_if;
    schaffner.visible_if = { ...rest, requires_flags: rf.filter((f) => f !== K3_SIEG), requires_n_flags: { n: 1, of: [K3_SIEG, 'auf_rueckweg'] } };
  }
  const zug = it('auf_zug_nach_oben');
  if (zug) Object.assign(zug, { text: DS_ZUG_TEXT, text_koop: DS_ZUG_TEXT_KOOP });
  const q = content.quests.k3_starling;
  if (q) {
    q.steps = [
      q.steps[0],
      // Neulings-Durchlauf K3 (22.12.): Der Kampf ist erst nach dem Gespräch mit dem Mann im hellen Mantel sichtbar. Bis dahin zeigt
      // der Wegweiser auf ihn, danach auf den Kampf (vorher stand im HUD nur „Endbahnhof · hier“)
      { text: 'Starling am Endbahnhof stellen', done: { requires_n_flags: { n: 1, of: [K3_SIEG, 'auf_verbrannt'] } },
        ziele: [{ map: 'ds_endbahnhof', id: 'ds_starling_kampf' }], target: { map: 'ds_endbahnhof', id: 'auf_starling_bahnsteig' } },
      // Seb 07.12. (Entscheidung 4): Nach dem Sieg fehlte der Schritt zum Schaffner, der Marker zeigte auf den noch unsichtbaren Zug
      q.steps[2],
      { ...q.steps[3], text: 'Nach oben', done: { requires_flags: ['auf_verbrannt'] } },
    ];
  }
}

/**
 * Sieg am Thron. „Steig. Werd schwer“ hat Starling nur dem gesagt, der in Kettlegate gegen ihn verloren hat (encounters.json,
 * starling_fight). Wer sein Abbild schlug, Vey beschuldigte oder zu früh zugriff, hat den Satz nie gehört (Storybericht 02.12.).
 */
const THRON_GESAGT = {
  damals: '„Das hab ich dir in Kettlegate gesagt. Jetzt erntest du.“',
  nie: '„Gesagt habe ich es dir nie. Gemeint habe ich es vom ersten Fall an. Jetzt erntest du.“',
};
const K1_ANDERS = { requires_n_flags: { n: 1, of: [K1_SIEG, 'c9_wrong', 'star_fallen'] }, hide_if_flags: ['starling_k1_niederlage'] };
export const thronSieg = (vorbei, gesagt) => [
  'Starling fällt auf die Stufen. Der Stein unter ihm wird weich, und er sinkt hinein, wie in Wasser. Er sieht zu dir hoch. „Du hast mich eingeholt.“',
  ...(vorbei ? ['„Nein“, sagst du. „Ich bin an dir vorbei.“'] : []),
  `„Steig. Werd schwer“, sagt er, und es klingt fast erleichtert. ${THRON_GESAGT[gesagt]}`,
  '„Einundvierzig Jahre. Ich hatte vergessen, wie es ist, zu fallen.“ Er sinkt, aber nicht ganz. Was er hier oben war, bleibt auf den Stufen liegen: kein Körper, ein Gewicht, kalt und schwer wie ein Stein aus Licht. Der Rest eines Erzengels. Der Mensch fällt allein.',
  'Irgendwo unter den Wolken wird Vera Darnell bald einen Namen ins Fallbuch schreiben, den sie schon einmal abgeschrieben hat. Diesmal mit einer zweiten Zeile.',
].join('\n\n');

function applyThron(content) {
  const base = content.encounters[K6_STARLING];
  if (!base) return;
  // Duzen (Seb 2026-11-30)
  // Duzen (Seb 2026-11-30). Seb 2026-12-02: Starling ist Erzengel (Sequenz 1), stirbt nach dem Fall und lässt seinen Rest zurück.
  // Bist du selbst schon Sequenz 1, hast du ihn nicht nur eingeholt (win_texte).
  base.intro = 'Starling sitzt auf der untersten Stufe des Thrones und friert. Er trägt zwei Mäntel übereinander. „Du hast die Leitung abgedreht“, sagt er. „Natürlich. Mein bester Ermittler.“\n\nEr steht auf, langsam, wie ein alter Mann. Dann nicht mehr langsam. „Hier oben ist man so schwer, wie man geerntet hat. Ich habe genug geerntet für die erste Sequenz. Erzengel.“ Er lächelt schief. „Nur nicht genug für ihn.“';
  base.win_text = thronSieg(false, 'damals');
  // Erste passende Fassung zählt: selbst schon König („vorbei“) und/oder eine Kettlegater Nacht ohne Niederlage
  base.win_texte = [{ requires_seq: 1, ...K1_ANDERS, text: thronSieg(true, 'nie') }, { requires_seq: 1, text: thronSieg(true, 'damals') }, { ...K1_ANDERS, text: thronSieg(false, 'nie') }];
  content.loot[K6_STARLING] = { ...(content.loot[K6_STARLING] ?? { money: [20000, 20000] }), drops: [{ item: 'rest_koenig_starling', chance: 1 }] };
  const gestalt = k6Gestalt(base);
  content.encounters[K6_GESTALT] = gestalt;
  content.loot[K6_GESTALT] = content.loot[K6_STARLING] ?? { money: [20000, 20000], drops: [] };
  const map = Object.values(content.maps).find((m) => m.interactables?.some((i) => i.id === K6_STARLING));
  if (!map) return;
  const orig = map.interactables.find((i) => i.id === K6_STARLING);
  const tile = freieKachel(map, { near: [orig.tile[0] + 2, orig.tile[1]], seed: K6_GESTALT }) ?? orig.tile;
  // Sieg über die Gestalt zählt wie der Sieg über Starling (Thron, Fall-Schritte, Erfolg)
  gestalt.on_win = { ...(gestalt.on_win ?? {}), sets_flags: [...(gestalt.on_win?.sets_flags ?? []), `won_${K6_STARLING}`] };
  map.interactables.push({ id: 'hs2_starling_fahrschein', kind: 'combat', encounter: K6_GESTALT, tile, prompt: 'Starlings Fahrschein hochhalten', marker: true,
    visible_if: { requires_items: ['starling_fahrschein'], hide_if_flags: [`won_${K6_STARLING}`] } });
}

// ---------------------------------------------------------------------------------------------------------------------
// Wexmoor: Ilse Brandt, Lichtmeisterin, Pfadgängerin der Laterne (Seq 5) und Starlings Dienerin

/** Wer genug in der Hand hat, kennt ihre Schwäche (mindestens zwei davon): Die Wache, Zunders Mutter, Sedges Wissen, das Ratsbuch, Lucent. */
export const BRANDT_SCHWAECHE = { requires_n_flags: { n: 2, of: ['k2_hale_ally', 'k2_s_fenn_done', 'k2_s_sedge_done', 'k2_ratsbuch', 'k2_starling_witness'] } };
export const BRANDT_KAEMPFE = { wx_brandt_rein: 'k2_rein', wx_brandt_moor: 'k2_moor', wx_brandt_meister: 'k2_lichtmeister' };

function brandt(ending) {
  // Stärker als gewöhnliche Seq-5-Gegner (Seb: „Wir geben ihr beides“): das Feuer des Turms (ramp, Heilung) und Starlings Siegelring (Phase 2)
  return {
    name: 'Ilse Brandt, Lichtmeisterin', sprite: 'npc:brandt', sheet: 'enemy_wx_brandt', occult: true, chapter: 2, boss: true, fleeable: false,
    // Seb 07.12.: mit 520 Leben lag sie auf Seq 5 (K2-Ende-Ausrüstung) in 2–3 Runden. 1400 Leben und fester Koop-Aufschlag ×2
    // geben ~6–10 Runden, Sieg nicht sicher (Sim: node tools/sim/brandt.mjs). Schaden bleibt, Dunscar-Bosse liegen weiter deutlich drüber.
    hp: 1400, duo_hp_mult: 2, armor: 5, ramp: 0.05, min_seq: 5, ward_mult: 0.2,
    intro: 'Brandt hebt die Hand mit dem Ring, und das Leuchtfeuer fällt ihr in den Mantel. Sie ist keine alte Frau mehr. Sie ist eine Laterne, und du stehst in ihrem Licht.',
    attacks: [schlag('Lichtpeitsche', 20, [900, 1400]), schlag('Funkenregen', 10, [600, 850, 1100, 1350, 1600]),
      { name: 'Licht aus dem Turm', action: 'heal', value: 30, text: 'Brandt zieht Licht aus dem Feuer hinter sich. +30 Leben.' },
      schlag('Linsenblick', 28, [1300], { nerves: 4 })],
    phase2: {
      meldung: 'Brandt dreht den Siegelring nach innen. Der Stern darauf leuchtet auf, und das Feuer wird weiß. Das Siegel ihrer Abmachung.',
      attacks: [schlag('Weißes Feuer', 38, [2200]), schlag('Siegel des Lichtamts', 24, [900, 1500]),
        { name: 'Licht aus dem Turm', action: 'heal', value: 40, text: 'Brandt trinkt aus dem Feuer. +40 Leben.' },
        schlag('Funkenregen', 12, [600, 850, 1100, 1350, 1600])],
    },
    weak_if: BRANDT_SCHWAECHE,
    weak_text: 'Du weißt genug über sie. Jedes Mal, wenn du einen Namen nennst, den sie verbrannt hat, flackert ihr Licht.',
    on_win: { sets_flags: ['k2_brandt_besiegt'], ending },
    lose_to: { map: 'wx_kahn', spawn: 'default' },
    lose_text: 'Du wachst im Kahn auf, die Augen verbunden. „Sie hat dich runtergeworfen wie einen Sack Torf“, sagt Zunder. „Und dann hat sie dir eine Decke nachgeworfen. Die will dich lebend. Geh wieder hoch, wenn du kannst.“',
    win_text: 'Brandt sinkt auf die Stufen. Das Feuer läuft aus ihrem Mantel zurück in den Turm wie Wasser aus einem Sieb, und der Ring rutscht ihr vom Finger. Für einen Atemzug wenden sich alle Flammen im Turm in dieselbe Richtung. Die Namen auf den Täfelchen verblassen und kehren zurück. Aus jedem Licht spricht Starlings Stimme dasselbe Wort, das du nicht verstehst, und etwas sieht dich an, ohne Augen. Dann ist es vorbei. Im Feuerkorb liegt eine Zutat, die vorher nicht da war, kalt wie Sternglas, und zerfällt, als du sie berührst.',
  };
}

function applyWexmoorBrandt(content) {
  for (const [id, ending] of Object.entries(BRANDT_KAEMPFE)) {
    content.encounters[id] = { id, ...brandt(ending) };
    content.loot[id] = { money: [60, 90], drops: [{ item: 'brandt_siegelring', chance: 1 }, { item: 'sternglas', chance: 1, n: [1, 2] }] };
  }
}

/** In buildContent vor gateStarlingHinweise: Gegenstände, Dunscar, Thron, Wexmoor. */
export function applyStarlingBogen(content) {
  Object.assign(content.items, STARLING_ITEMS);
  applyDunscar(content);
  applyThron(content);
  applyWexmoorBrandt(content);
}
