/**
 * Gespräche am Feuer (Seb 2026-11-29): Wer bei einem Begleiter schläft (Revier, Kahn, Speisewagen, Buchbinderei,
 * Bügelraum, Lotsenkammer), sitzt vorher noch eine Weile mit ihm am Ofen. Reine Texte, keine Spielwerte:
 * Beziehungs- und Vertrauenswerte werden nur gelesen, nie verändert.
 *  - RUNDEN: Gesprächsrunden je Feuerstelle und Kapitel, in Story-Reihenfolge, jede höchstens einmal. Einige reagieren auf
 *    Entscheidungen (Flags, Fallenden), einige bringen Begleiter zusammen oder lassen frühere Gefährten grüßen,
 *    eine je Feuer ist nur für den Koop (Spieler 2 redet mit).
 *  - PFAD_REAKTION: was jeder Begleiter zu deinem Pfad sagt (einmal je Pfad, auch nach einem Pfadwechsel neu),
 *    HALBGOTT_REAKTION: ab Seq 4. Im Koop kommt der Pfad von Spieler 2 dazu.
 *  - STILLE: kurze Sätze für Abende, an denen alles gesagt ist.
 * Zeile = [Sprecher, Deutsch, Englisch, Bedingung?]. Sprecher: NPC-Id, 'ich' (Spieler 1 / du), 'p2' (Spieler 2), '' (Erzähler).
 * Gesprochene Zeilen stehen ohne Anführungszeichen hier und bekommen sie beim Aufbau („…“ bzw. “…”).
 * Bedingungen einer Zeile: koop, solo, flag, nicht, ende, bond_min, bond_max, getroffen.
 * Das englische Wörterbuch (src/i18n/en/lagerfeuer.json) wird daraus erzeugt (lagerfeuerWoerterbuch).
 */

/** Begleiter: Kurzname [de, en], ob er heute am Feuer sitzt (da) und ob man ihn je getroffen hat (für Grüße aus früheren Kapiteln). */
export const BEGLEITER = {
  marlowe: { kurz: ['Marlowe', 'Marlowe'] },
  holt: { kurz: ['Holt', 'Holt'] },
  zunder: {
    kurz: ['Zunder', 'Tinder'],
    // Codex OD NS11: nach dem Lichtmeister-Ende kommt sie nicht mehr in den Kahn (der Nachhall sagt das auch)
    da: (s) => s.flags.has('k2_met_zunder') && !(s.flags.has('k2_zunder_gone') && !s.flags.has('k2_zunder_free')) && !s.flags.has('k2_end_lichtmeister'),
    getroffen: (s) => s.flags.has('k2_met_zunder'),
  },
  // Codex OD NS11: nach „Die Schicht ist vollzählig“ und dem Sturz bleibt Pfiffs Tür zu (so steht es auf ihrem Zettel)
  k3_pfiff: { kurz: ['Pfiff', 'Whistle'], da: (s) => !(s.flags.has('k3a_end_vollzaehlig') && s.flags.has('kapitel3_done')), getroffen: (s) => s.flags.has('k3a_akt1_done') || s.flags.has('kapitel3_done') },
  cw_crayford: { kurz: ['Klammer', 'Klammer'], getroffen: (s) => s.flags.has('k4_arrived') || s.flags.has('kapitel4_done') },
  cw_ida_bellcross: { kurz: ['Ida', 'Ida'], da: (s) => s.flags.has('k4s_ida') && !s.flags.has('cwa_ida_fort') },
  bh_bellweather: { kurz: ['Frost', 'Frost'], getroffen: (s) => s.flags.has('bha_akt1_done') || s.flags.has('kapitel5_done') },
  bh_orla_fencrest: { kurz: ['Orla', 'Orla'], da: (s) => s.flags.has('bha_akt3_done') && !s.flags.has('bha_end_schmerzlos') },
  vmn_tam_verrin: { kurz: ['Tam', 'Tam'], da: (s) => s.flags.has('k6_tam_weg') },
};

/** Feuerstellen: Karte → wer dort sitzen kann, und ein Bild zum Einstieg (zufällig eines). */
export const FEUER_ORTE = {
  revier: {
    wer: ['marlowe', 'holt'],
    intro: [
      ['Im Wachraum knackt der Kanonenofen. Holt hat die Stiefel auf den Kohleneimer gelegt, Marlowe liest eine Akte, die sie längst auswendig kennt.', 'In the guardroom the pot-bellied stove crackles. Holt has his boots up on the coal scuttle, Marlowe is reading a file she has long known by heart.'],
      ['Draußen tropft der Nebel von der Dachrinne. Drinnen riecht es nach nasser Wolle, Tinte und zu starkem Tee.', 'Outside, the fog drips from the gutter. Inside it smells of wet wool, ink and tea brewed far too strong.'],
      ['Die Nachtschicht ist ruhig. Jemand hat Kastanien auf die Ofenplatte gelegt, und keiner gibt zu, dass er es war.', 'The night shift is quiet. Someone has put chestnuts on the stove top, and nobody admits to it.'],
    ],
  },
  wx_kahn: {
    wer: ['zunder'],
    intro: [
      ['Im Kahn brennt die kleine Ölfunzel. Zunder sitzt auf ihrer umgedrehten Kiste, den Kanister zwischen den Knien, und unter den Planken gluckst das Wasser.', 'The little oil lamp is burning in the barge. Tinder sits on her upturned crate with the can between her knees, and the water gurgles beneath the planks.'],
      ['Regen trommelt auf das Deck. Zunder hat zwei Becher hingestellt, ohne zu fragen, ob du einen willst.', 'Rain drums on the deck. Tinder has set out two mugs without asking whether you want one.'],
      ['Die Luke steht einen Spalt offen. Draußen kreist das Licht des Turms über das Moor, drinnen zählt Zunder Münzen in eine Blechdose.', 'The hatch stands open a crack. Outside, the tower\'s light circles over the bog; inside, Tinder counts coins into a tin.'],
    ],
  },
  ds_speisewagen: {
    wer: ['k3_pfiff'],
    intro: [
      ['Im Speisewagen summt der Teekessel auf dem kleinen Ofen. Pfiff hat die Fallwand mit einem Tuch verhängt, damit die Abschriften nachts nicht starren.', 'In the dining car the kettle hums on the little stove. Whistle has hung a cloth over the case wall so the transcripts do not stare at night.'],
      ['Draußen rangiert ein Güterzug vorbei. Die Becher klirren im Schrank, und Pfiff hebt die Hand, als grüße er den Lokführer.', 'A goods train shunts past outside. The mugs clink in the cupboard, and Whistle raises a hand as if greeting the driver.'],
      ['Kalkstaub liegt auf dem Fensterbrett. Pfiff wischt ihn mit dem Ärmel fort, und am Morgen wird er wieder dort liegen.', 'Lime dust lies on the windowsill. Whistle wipes it away with his sleeve, and by morning it will be back.'],
    ],
  },
  cw_buchbinderei: {
    wer: ['cw_crayford', 'cw_ida_bellcross'],
    intro: [
      ['Der Ofen in der Werkstatt knackt. Klammer hat frisches Holz danebengelegt und die Leimtöpfe zugedeckt, damit über Nacht nichts eine Haut bekommt.', 'The stove in the workshop crackles. Klammer has laid fresh wood beside it and covered the glue pots so nothing skins over in the night.'],
      ['Zwischen den Pressen hängt der Geruch von Leim und Papier. Klammer schneidet noch einen Buchrücken zu, sehr gerade, sehr langsam.', 'The smell of glue and paper hangs between the presses. Klammer is trimming one more spine, very straight, very slowly.'],
      ['Draußen fauchen die Rohrpostleitungen. Bei jeder Kapsel hält Klammer kurz inne, als könnte eine davon für sie sein.', 'Outside, the pneumatic tubes hiss. With every capsule Klammer pauses briefly, as if one of them might be for her.'],
    ],
  },
  bh_buegelraum: {
    wer: ['bh_bellweather', 'bh_orla_fencrest'],
    intro: [
      ['Im Bügelraum hält die eigene Feuerstelle die Kälte draußen. Frost prüft das Manometer, obwohl es heute schon dreimal dasselbe gesagt hat.', 'In the ironing room the room\'s own fireplace keeps the cold out. Frost checks the pressure gauge, although it has already said the same thing three times today.'],
      ['Vor dem kleinen Fenster fällt Schnee. Die Rohre an der Wand ticken, wenn sie warm werden, und Frost antwortet ihnen manchmal mit einem Brummen.', 'Snow falls past the little window. The pipes on the wall tick as they warm up, and Frost sometimes answers them with a grunt.'],
      ['Frost legt Holz nach, ein Scheit, nicht zwei. Er heizt sparsam, wie jemand, der weiß, was ein Winter kostet.', 'Frost puts more wood on, one log, not two. He heats sparingly, like someone who knows what a winter costs.'],
    ],
  },
  vm_stegviertel: {
    wer: ['vmn_tam_verrin'],
    intro: [
      ['Tams Lotsenkoje schaukelt mit jeder Welle. Auf dem Kartentisch brennt eine Sturmlaterne, und Tam zieht mit Bleistift Linien, die nur sie lesen kann.', 'Tam\'s pilot berth rocks with every wave. A storm lantern burns on the chart table, and Tam draws pencil lines only she can read.'],
      ['Unten rauscht das Wasser, oben knarren die Planken. Tam hat den Kessel auf den Ofen gestellt und horcht mit schiefem Kopf auf die Pegelglocke.', 'Below, the water rushes; above, the planks creak. Tam has put the kettle on the stove and listens, head tilted, for the gauge bell.'],
      ['Die Flut leckt an den Pfählen. Tam sitzt im Türrahmen, die Stiefel über dem Wasser, und raucht eine Pfeife, die nicht brennt.', 'The tide licks at the stilts. Tam sits in the doorway, boots over the water, smoking a pipe that is not lit.'],
    ],
  },
};

/**
 * Gesprächsrunden. karte: Feuerstelle; wer: wer dabei sein muss; wenn: Bedingungen wie in Dialogen (state.meets);
 * ende: eines dieser Fallenden; bond_min: Vertrauen mindestens; koop: nur im Koop; prio: früher dran als die Reihenfolge.
 */
export const RUNDEN = [
  // --- Kapitel 1: Revier Kettlegate --------------------------------------------------------------
  { id: 'k1_erste_nacht', karte: 'revier', wer: ['holt', 'marlowe'], wenn: { hide_if_flags: ['kapitel2_done'] }, zeilen: [
    ['holt', 'Erste Nacht auf der Pritsche? Die Feder links unten piekst. Leg dich nach rechts.', 'First night on the cot? The spring at the bottom left jabs. Lie on the right.'],
    ['marlowe', 'Und schlaf wirklich. Ich will morgen keinen Bericht lesen, der im Halbschlaf geschrieben wurde.', 'And actually sleep. I do not want to read a report tomorrow that was written half asleep.'],
    ['ich', 'Schläfst du hier auch manchmal?', 'Do you ever sleep here?'],
    ['holt', 'Die Inspektorin schläft nicht. Sie wartet mit geschlossenen Augen, bis jemand Mist baut.', 'The Inspector does not sleep. She waits with her eyes closed until somebody makes a mess of things.'],
    ['marlowe', 'Holt.', 'Holt.'],
    ['holt', 'Gute Nacht, Inspektorin.', 'Good night, Inspector.'],
    ['', 'Spieler 2 hat sich die rechte Seite der Pritsche schon gesichert. Holt nickt anerkennend.', 'Player 2 has already claimed the right side of the cot. Holt nods approvingly.', { koop: true }],
  ] },
  { id: 'k1_vey', karte: 'revier', wer: ['marlowe'], wenn: { requires_quests_done: ['report_01'], hide_if_flags: ['kapitel2_done'] }, zeilen: [
    ['marlowe', 'Du willst wissen, wer Vey ist. Das sehe ich dir an.', 'You want to know who Vey is. I can see it on your face.'],
    ['ich', 'Du hast gesagt, du hättest den Namen zwölf Jahre nicht gehört.', 'You said you had not heard the name in twelve years.'],
    ['marlowe', 'Zwölf Jahre und vier Monate. Manche Namen zählt man mit, ob man will oder nicht.', 'Twelve years and four months. Some names you keep count of, whether you want to or not.'],
    ['', 'Holt steht auf und legt Kohlen nach, langsamer als nötig.', 'Holt gets up and adds coal, more slowly than he needs to.'],
    ['marlowe', 'Mehr erzähle ich dir, wenn ich es beweisen kann. Bis dahin ist es nur eine Geschichte, und Geschichten hat diese Stadt genug.', 'I will tell you more when I can prove it. Until then it is only a story, and this city has stories enough.'],
  ] },
  { id: 'k1_schatten', karte: 'revier', wer: ['holt', 'marlowe'], wenn: { requires_quests_done: ['case_03'], hide_if_flags: ['kapitel2_done'] }, zeilen: [
    ['holt', 'Price sagt, du hättest letzte Woche mit einem Schatten geredet. Und der Schatten hätte geantwortet.', 'Price says you talked to a shadow last week. And the shadow answered.'],
    ['ich', 'Price redet viel.', 'Price talks a lot.'],
    ['holt', 'Price redet immer viel. Diesmal hat er dabei gezittert.', 'Price always talks a lot. This time he was shaking while he did it.'],
    ['marlowe', 'In den Akten steht „ungeklärte Umstände“. Das steht dort seit vierzig Jahren, in jeder zweiten Akte.', 'The files say “unexplained circumstances”. They have said so for forty years, in every other file.'],
    ['marlowe', 'Ich frage dich nicht, was du gesehen hast. Ich frage dich, ob du es beim nächsten Mal wieder sehen willst.', 'I am not asking you what you saw. I am asking whether you want to see it again next time.'],
    ['', 'Du antwortest nicht. Marlowe nickt, als wäre das Antwort genug.', 'You do not answer. Marlowe nods, as if that were answer enough.'],
  ] },
  { id: 'k1_faden', karte: 'revier', wer: ['holt', 'marlowe'], wenn: { requires_quests_done: ['case_06'], hide_if_flags: ['kapitel2_done'] }, zeilen: [
    ['marlowe', 'Die Fälle hängen zusammen. Ich sehe den Faden, aber nicht die Hand, die ihn hält.', 'The cases are connected. I can see the thread, but not the hand that holds it.'],
    ['holt', 'Bei mir hängen nur die Socken über dem Ofen zusammen.', 'The only things connected around here are my socks over the stove.'],
    ['marlowe', 'Deine Socken sind ein Beweisstück, Holt. Für irgendetwas Schlimmes.', 'Your socks are evidence, Holt. Of something terrible.'],
    ['', 'Holt lacht so laut, dass unten jemand gegen die Decke klopft.', 'Holt laughs so loudly that someone downstairs knocks on the ceiling.'],
    ['marlowe', 'Schlaf. Morgen ziehen wir an dem Faden und sehen, wer zuckt.', 'Get some sleep. Tomorrow we pull on that thread and see who flinches.'],
  ] },
  { id: 'k1_vey_fort', karte: 'revier', wer: ['marlowe'], wenn: { requires_flags: ['vey_fled'] }, prio: 5, zeilen: [
    ['marlowe', 'Vey ist fort.', 'Vey is gone.'],
    ['ich', 'Ich weiß.', 'I know.'],
    ['marlowe', 'Du weißt, dass sie gegangen ist. Ich weiß, wie lange ich sie gesucht habe.', 'You know that she left. I know how long I searched for her.'],
    ['', 'Sie klappt die Akte zu, ohne hineinzusehen.', 'She closes the file without looking at it.'],
    ['marlowe', 'Vielleicht war es richtig. Ich werde es nur nie aufschreiben.', 'Perhaps it was right. I will simply never write it down.'],
  ] },
  { id: 'k1_koop', karte: 'revier', wer: ['holt', 'marlowe'], koop: true, zeilen: [
    ['holt', 'Zu zweit also. Das Revier zahlt trotzdem nur einen Tee.', 'Two of you, then. The precinct still only pays for one tea.'],
    ['p2', 'Dann teilen wir.', 'Then we will share.'],
    ['holt', 'Teilen. So fängt jede Verschwörung an.', 'Sharing. That is how every conspiracy starts.'],
    ['marlowe', 'Lass die beiden, Holt. Wer sich in dieser Stadt aufeinander verlassen kann, hat schon mehr als die meisten.', 'Leave them be, Holt. Anyone in this city who can rely on each other already has more than most.'],
  ] },
  { id: 'k1_heimkehr', karte: 'revier', wer: ['holt', 'marlowe'], wenn: { requires_flags: ['kapitel2_done'] }, prio: 3, zeilen: [
    ['marlowe', 'Du bist zurück. Und du bist nicht mehr dieselbe Person, die hier auf der Pritsche gelegen hat.', 'You are back. And you are not the same person who once lay on this cot.'],
    ['holt', 'Die Feder piekst noch. Manche Dinge ändern sich nicht.', 'The spring still jabs. Some things never change.'],
    ['marlowe', 'Erzähl mir nichts, was ich aufschreiben müsste. Erzähl mir, ob du gut schläfst.', 'Tell me nothing I would have to write down. Tell me whether you sleep well.'],
    ['ich', 'Nicht immer.', 'Not always.'],
    ['marlowe', 'Dann bleib heute Nacht. Hier zählt nur, wer zur Wache gehört. Und du gehörst dazu.', 'Then stay tonight. In here, all that counts is who belongs to the watch. And you do.'],
  ] },

  // --- Kapitel 2: Zunders Kahn in Wexmoor ---------------------------------------------------------
  { id: 'k2_erste', karte: 'wx_kahn', wer: ['zunder'], zeilen: [
    ['zunder', 'Die Koje gehörte meinem Onkel. Sie riecht nach Lampenöl, und das geht nicht mehr raus. Gewöhn dich dran.', 'The berth belonged to my uncle. It smells of lamp oil, and that will never come out. Get used to it.'],
    ['ich', 'Warum hilfst du einem Gesuchten?', 'Why are you helping a wanted fugitive?'],
    ['zunder', 'Weil auf deinem Steckbrief ein Gesicht ist, das nicht nach Mörder aussieht. Und weil die Grauspäher dich wollen. Was die wollen, kriegen sie von mir nicht.', 'Because the face on your poster does not look like a murderer\'s. And because the Grey Scouts want you. What they want, they do not get from me.'],
    ['', 'Sie dreht die Funzel kleiner.', 'She turns the lamp down.'],
    ['zunder', 'Schlaf. Wenn einer an die Luke klopft, bist du mein Vetter aus Kettlegate und hast Fieber.', 'Sleep. If anyone knocks at the hatch, you are my cousin from Kettlegate and you have a fever.'],
  ] },
  { id: 'k2_elf', karte: 'wx_kahn', wer: ['zunder'], wenn: { requires_flags: ['k2_akt1_done'] }, zeilen: [
    ['zunder', 'Weißt du, was das Schlimmste am Turm ist? Man gewöhnt sich an ihn. Das Licht kommt alle elf Atemzüge vorbei, und irgendwann zählst du im Schlaf mit.', 'You know the worst thing about the tower? You get used to it. The light comes round every eleven breaths, and at some point you count along in your sleep.'],
    ['ich', 'Elf?', 'Eleven?'],
    ['zunder', 'Elf. Hab ich als Kind gezählt, jede Nacht, bis Mutter …', 'Eleven. I counted them as a child, every night, until Mother …'],
    ['', 'Sie bricht ab und poliert den Kanister, der schon glänzt.', 'She breaks off and polishes the can, which is already shining.'],
    ['zunder', 'Egal. Elf Atemzüge. Merk dir das, falls du mal im Dunkeln schleichen musst.', 'Never mind. Eleven breaths. Remember that, in case you ever have to sneak about in the dark.'],
    ['zunder', 'Und wenn du mal mitzählst und bei zwölf ankommst, weck mich. Dann stimmt was nicht.', 'And if you ever count along and get to twelve, wake me. Then something is wrong.', { bond_min: { zunder: 2 } }],
  ] },
  { id: 'k2_oel', karte: 'wx_kahn', wer: ['zunder'], wenn: { requires_flags: ['k2_akt2_done'] }, zeilen: [
    ['zunder', 'Ich hab ihm Öl verkauft, einen ganzen Monat lang. Das Geld lag jedes Mal unter der Matte, abgezählt, mit einem Dankeszettel. Höflich. Die Schlimmen sind immer höflich.', 'I sold him oil for a whole month. The money lay under the mat every time, counted out, with a thank-you note. Polite. The bad ones are always polite.'],
    ['ich', 'Du konntest es nicht wissen.', 'You could not have known.'],
    ['zunder', 'Nee. Aber ich hätte fragen können, wofür ein Professor so viel Öl braucht, wenn der Turm keins nimmt.', 'No. But I could have asked what a professor needs that much oil for, when the tower takes none.'],
    ['', 'Sie trinkt ihren Becher in einem Zug leer.', 'She drains her mug in one go.'],
    ['zunder', 'Nächstes Mal frag ich. Versprochen. Dir und mir.', 'Next time I ask. Promise. To you and to me.'],
  ] },
  { id: 'k2_hut', karte: 'wx_kahn', wer: ['zunder'], wenn: { requires_flags: ['k2_akt4_done'] }, zeilen: [
    ['zunder', 'Maren hat Hüte gemacht. Hab ich dir das erzählt? Hüte mit Federn von Vögeln, die es im Moor gar nicht gibt.', 'Maren made hats. Did I tell you that? Hats with feathers from birds that do not even live in the bog.'],
    ['ich', 'Hast du noch einen davon?', 'Do you still have one?'],
    ['zunder', 'Einen. Unter der Koje, in der Kiste mit dem Schloss, das du nicht knacken sollst.', 'One. Under the berth, in the box with the lock you are not supposed to pick.'],
    ['zunder', 'Wenn das hier vorbei ist, zeig ich ihn dir. Vielleicht.', 'When this is over, I will show it to you. Maybe.', { bond_min: { zunder: 2 } }],
    ['zunder', 'Frag nicht weiter. Noch nicht.', 'Do not ask any more. Not yet.', { bond_max: { zunder: 1 } }],
  ] },
  { id: 'k2_wachhaus', karte: 'wx_kahn', wer: ['zunder'], wenn: { requires_flags: ['k2_zunder_free'] }, prio: 5, zeilen: [
    ['zunder', 'Du bist reingekommen. Ins Wachhaus. Für mich.', 'You came in. Into the guardhouse. For me.'],
    ['ich', 'Auf dem Zettel stand „Komm rein“.', 'The note said “Come in”.'],
    ['zunder', 'Da stand auch „Nicht reinkommen, du Idiot“. Ich wollte sehen, welchen Teil du liest.', 'It also said “Do not come in, you idiot”. I wanted to see which part you would read.'],
    ['', 'Sie grinst, aber die Hand mit dem Becher zittert noch ein bisschen.', 'She grins, but the hand holding the mug is still trembling a little.'],
    ['zunder', 'Danke. Sag es keinem. Ich hab einen Ruf.', 'Thanks. Do not tell anyone. I have a reputation.'],
  ] },
  { id: 'k2_boten', karte: 'wx_kahn', wer: ['zunder'], wenn: { requires_flags: ['k2v_telegramm_entscheidung0'] }, prio: 2, zeilen: [
    ['zunder', 'Die Botennamen, die du nicht abgeschrieben hast. Einer davon ist mein Vetter. Der echte.', 'The messengers\' names you did not copy down. One of them is my cousin. The real one.'],
    ['zunder', 'Er weiß nicht, dass du ihn geschützt hast. Soll er auch nicht. Aber ich weiß es.', 'He does not know you protected him. He is not meant to. But I know.'],
  ] },
  { id: 'k2_siegel', karte: 'wx_kahn', wer: ['zunder'], wenn: { requires_flags: ['k2v_telegramm_entscheidung1'] }, prio: 2, zeilen: [
    ['zunder', 'Die versiegelte Abschrift liegt unter meiner Kiste. Ich hab sie nicht aufgemacht. Ich hab dran gedacht, dreimal.', 'The sealed copy is under my crate. I have not opened it. I thought about it, three times.'],
    ['zunder', 'Wer seine Geheimnisse bei mir lässt, kriegt sie heil zurück. Das ist das Einzige, was meine Familie je gut konnte.', 'Whoever leaves their secrets with me gets them back in one piece. It is the only thing my family was ever good at.'],
  ] },
  { id: 'k2_abschied', karte: 'wx_kahn', wer: ['zunder'], ende: ['k2_rein', 'k2_moor', 'k2_meer'], prio: 8, zeilen: [ // Prüfung NY: nach dem Ring kommt Zunder nicht mehr zum Kahn
    ['zunder', 'Also gehst du. Nach oben, in die Berge, wo die Züge in den Fels fahren.', 'So you are going. Up into the mountains, where the trains run into the rock.'],
    ['zunder', 'Brandt vor Gericht. Ich hätte nie gedacht, dass ich mal einem Richter applaudiere.', 'Brandt in court. I never thought I would applaud a judge.', { ende: 'k2_rein' }],
    ['zunder', 'Der Turm ist aus. Zum ersten Mal in meinem Leben ist es nachts dunkel über dem Moor. Ich weiß noch nicht, ob ich das mag.', 'The tower is out. For the first time in my life it is dark over the bog at night. I do not know yet whether I like it.', { ende: 'k2_moor' }],
    ['zunder', 'Wir sind dem Licht davongerudert. Kit erzählt es schon jedem, und jedes Mal wird das Boot kleiner und die Wellen größer.', 'We rowed away from the light. Kit is already telling everyone, and every time the boat gets smaller and the waves get bigger.', { ende: 'k2_meer' }],
    ['', 'Sie drückt dir einen ihrer Becher in die Hand.', 'She presses one of her mugs into your hand.'],
    ['zunder', 'Der ist nicht geschenkt, der ist geliehen. Heißt, du musst ihn zurückbringen.', 'That is not a present, it is a loan. Which means you have to bring it back.'],
  ] },
  { id: 'k2_koop', karte: 'wx_kahn', wer: ['zunder'], koop: true, zeilen: [
    ['zunder', 'Zwei Gesuchte in einem Kahn. Wenn die Grauspäher klopfen, seid ihr meine Vettern, und einer von euch hat Fieber.', 'Two fugitives in one barge. If the Grey Scouts knock, you are my cousins, and one of you has a fever.'],
    ['p2', 'Wer?', 'Which one?'],
    ['zunder', 'Der, der schlechter lügt.', 'Whoever lies worse.'],
    ['', 'Sie sieht euch beide lange an.', 'She looks at the two of you for a long time.'],
    ['zunder', 'Ihr habt beide Fieber.', 'You both have a fever.'],
  ] },

  // --- Kapitel 3: Pfiffs Speisewagen in Dunscar ---------------------------------------------------
  { id: 'k3_erste', karte: 'ds_speisewagen', wer: ['k3_pfiff'], zeilen: [
    ['k3_pfiff', 'Du nimmst das untere Bett, das obere bleibt frei. Frag nicht, wer oben liegt. Ich frage es auch nicht mehr.', 'You take the lower bunk; the upper one stays free. Do not ask who lies up there. I have stopped asking too.'],
    ['ich', 'Hörst du jemanden?', 'Do you hear someone?'],
    ['k3_pfiff', 'Manchmal dreht sich einer um. Er stört nicht. Wer vierzig Jahre Signale gestellt hat, weiß, dass nicht jedes Geräusch eine Meldung ist.', 'Sometimes someone turns over. He is no bother. Anyone who has set signals for forty years knows that not every noise is a report.'],
    ['k3_pfiff', 'Trink deinen Tee aus. Hier oben wird man vom Kalk durstig, ohne es zu merken.', 'Finish your tea. Up here the lime makes you thirsty without you noticing.'],
  ] },
  { id: 'k3_pfiffe', karte: 'ds_speisewagen', wer: ['k3_pfiff'], wenn: { requires_flags: ['k3a_akt1_done'] }, zeilen: [
    ['k3_pfiff', 'Weißt du, warum sie mich Pfiff nennen? Nicht wegen der Pfeife.', 'Do you know why they call me Whistle? Not because of the pipe.'],
    ['ich', 'Weswegen dann?', 'Why, then?'],
    ['k3_pfiff', 'Ich konnte jede Lok am Pfiff erkennen, durch den ganzen Berg. Die Rangierlok von Schacht drei klang wie ein Kind, das nicht schlafen will.', 'I could tell every engine by its whistle, right through the mountain. The shunter from shaft three sounded like a child that will not go to sleep.'],
    ['k3_pfiff', 'Neulich hab ich einen Pfiff gehört, den ich nicht kenne. Das ist mir in fünfzig Jahren nicht passiert.', 'The other day I heard a whistle I did not know. That has not happened to me in fifty years.'],
  ] },
  { id: 'k3_walze', karte: 'ds_speisewagen', wer: ['k3_pfiff'], wenn: { requires_flags: ['k3a_akt3_done'] }, zeilen: [
    ['k3_pfiff', 'Ich hab mir die Walze gestern noch einmal angehört. Ihre Stimme. Sie sagt immer denselben Satz, den Fahrplan für den Zug um sechs.', 'I listened to the cylinder again yesterday. Her voice. She always says the same sentence, the timetable for the six o\'clock train.'],
    ['ich', 'Tut es weh?', 'Does it hurt?'],
    ['k3_pfiff', 'Es tut gut, und das ist schlimmer. Man will immer noch einmal hin.', 'It feels good, and that is worse. You always want to go back once more.'],
    ['k3_pfiff', 'Danke, dass du mir gesagt hast, was ich da höre. Eine Lüge hätte ich dir länger geglaubt. Und danach nie wieder etwas.', 'Thank you for telling me what I was hearing. I would have believed a lie from you for longer. And after that, never anything again.'],
  ] },
  { id: 'k3_weiche', karte: 'ds_speisewagen', wer: ['k3_pfiff'], wenn: { requires_flags: ['k3a_akt4_done'] }, zeilen: [
    ['k3_pfiff', 'Als Signalwart lernst du eins: Jede Weiche, die du stellst, schickt einen Zug woandershin. Es gibt keine Weiche, die alle glücklich macht.', 'As a signalman you learn one thing: every set of points you throw sends a train somewhere else. There are no points that make everyone happy.'],
    ['ich', 'Und wie entscheidest du?', 'So how do you decide?'],
    ['k3_pfiff', 'Laut. Ich sage, wer den Preis zahlt, bevor ich den Hebel ziehe. Wer das nicht über die Lippen bringt, sollte keinen Hebel anfassen.', 'Out loud. I say who pays the price before I pull the lever. Anyone who cannot bring themselves to say it should not touch a lever.'],
  ] },
  { id: 'k3_paeckchen', karte: 'ds_speisewagen', wer: ['k3_pfiff'], wenn: { requires_flags: ['k3a_akt1_done'] }, bond_min: { zunder: 2 }, prio: 1, zeilen: [
    ['k3_pfiff', 'Mit der Morgenpost kam ein Päckchen für dich. Kein Absender, nur Rußfinger auf dem Papier.', 'A small parcel came for you with the morning post. No sender, just sooty fingerprints on the paper.'],
    ['', 'Darin liegen ein Stück Lampendocht und ein Zettel: „Iss was. Und lass dich nicht wieder einsperren. Z.“', 'Inside are a length of lamp wick and a note: “Eat something. And do not get locked up again. Z.”'],
    ['k3_pfiff', 'Eine Freundin aus Wexmoor? Die Schrift sieht aus, als hätte sie jemand im Laufen geschrieben.', 'A friend from Wexmoor? The handwriting looks as if someone wrote it on the run.'],
    ['ich', 'So schreibt sie immer.', 'That is how she always writes.'],
    ['k3_pfiff', 'Dann schreib zurück. Leute, die im Laufen schreiben, warten nicht gern.', 'Then write back. People who write on the run do not like to wait.'],
  ] },
  { id: 'k3_still', karte: 'ds_speisewagen', wer: ['k3_pfiff'], ende: ['k3_feierabend', 'k3_stilllegung', 'k3_gegenstimme', 'k3_vollzaehlig'], prio: 8, zeilen: [
    ['k3_pfiff', 'Es ist still im Berg.', 'It is quiet in the mountain.'],
    ['k3_pfiff', 'Sie haben Feierabend gemacht. Alle. Ich hab ihnen am Bahnsteig nachgewinkt wie ein alter Narr, und keiner hat es gesehen außer dir.', 'They have clocked off. All of them. I waved after them on the platform like an old fool, and nobody saw it but you.', { ende: 'k3_feierabend' }],
    ['k3_pfiff', 'Die Rufbrücke ist eingestürzt. Vierzig Jahre hab ich auf sie aufgepasst, und jetzt bin ich froh, dass sie fort ist. Merkwürdig, wie das geht.', 'The call bridge has collapsed. I looked after it for forty years, and now I am glad it is gone. Strange how that works.', { ende: 'k3_stilllegung' }],
    ['k3_pfiff', 'Deine Stimme hält da unten etwas fest. Wenn du müde wirst, sag es mir. Ein Signal stellt man nicht allein, nicht auf Dauer.', 'Your voice is holding something in place down there. If you get tired, tell me. Nobody keeps a signal set alone, not for long.', { ende: 'k3_gegenstimme' }],
    ['k3_pfiff', 'Vollzählig. Das Wort stand auf der Karte, und du hast es gelesen. Ich hätte es nicht gekonnt.', 'All present. The word was on the card, and you read it. I could not have.', { ende: 'k3_vollzaehlig' }],
    ['k3_pfiff', 'Der Zug nach oben fährt, wann du willst. Das obere Bett bleibt frei. Vielleicht jetzt für immer.', 'The train up leaves whenever you want. The upper bunk stays free. Perhaps for good now.'],
  ] },
  { id: 'k3_koop', karte: 'ds_speisewagen', wer: ['k3_pfiff'], koop: true, zeilen: [
    ['k3_pfiff', 'Zwei Ermittler und ein pensionierter Signalwart in einem Speisewagen. Klingt wie der Anfang eines Witzes, den man sich im Depot erzählt.', 'Two investigators and a retired signalman in a dining car. Sounds like the start of a joke they tell in the depot.'],
    ['p2', 'Und wie geht er weiter?', 'And how does it go on?'],
    ['k3_pfiff', 'Der Signalwart schläft als Letzter ein, weil die beiden anderen zu laut schnarchen.', 'The signalman is the last to fall asleep, because the other two snore too loudly.'],
    ['', 'Pfiff lacht leise in seinen Tee. Das obere Bett knarrt, als lache jemand mit.', 'Whistle laughs quietly into his tea. The upper bunk creaks, as if someone were laughing along.'],
  ] },

  // --- Kapitel 4: Klammers Buchbinderei in Calderwick ---------------------------------------------
  { id: 'k4_erste', karte: 'cw_buchbinderei', wer: ['cw_crayford'], zeilen: [
    ['cw_crayford', 'Die Koje ist schmal. Schlaf auf der Seite ohne Leim, ich meine das ernst.', 'The berth is narrow. Sleep on the side without glue; I mean that.'],
    ['ich', 'Warum nimmst du mich auf?', 'Why are you taking me in?'],
    ['cw_crayford', 'Weil du vom Himmel gefallen bist und dabei nicht geschrien hast. Das sagt etwas über einen Menschen.', 'Because you fell out of the sky and did not scream. That says something about a person.'],
    ['cw_crayford', 'Und weil ich Buchbinderin bin. Ich nehme Dinge auf, die auseinandergefallen sind.', 'And because I am a bookbinder. I take in things that have come apart.'],
  ] },
  { id: 'k4_suppe', karte: 'cw_buchbinderei', wer: ['cw_crayford', 'cw_ida_bellcross'], zeilen: [
    ['', 'Ida sitzt mit einer Decke um die Schultern auf dem Schemel am Ofen. Noel hat sie hergebracht, mit einem Topf Suppe, und ist wieder gegangen, bevor jemand danken konnte.', 'Ida sits on the stool by the stove with a blanket round her shoulders. Noel brought her over with a pot of soup and left again before anyone could thank him.'],
    ['cw_ida_bellcross', 'Er macht immer Suppe, wenn er nicht weiß, was er sagen soll. Diesmal hat er drei Töpfe gemacht.', 'He always makes soup when he does not know what to say. This time he made three pots.'],
    ['cw_crayford', 'Dann hat er sehr viel nicht gesagt.', 'Then he left a great deal unsaid.'],
    ['', 'Die Narben aus Licht auf Idas Rücken glimmen schwach, als sie lacht.', 'The scars of light on Ida\'s back glow faintly as she laughs.'],
    ['cw_ida_bellcross', 'Du warst das in der Grube. Ich hab mich nie richtig bedankt.', 'That was you in the pit. I never properly thanked you.'],
    ['ich', 'Du lebst. Das reicht.', 'You are alive. That is enough.'],
    ['cw_ida_bellcross', 'Nein. Das reicht nicht. Aber für heute nehme ich es.', 'No. It is not enough. But for today I will take it.'],
  ] },
  { id: 'k4_spalten', karte: 'cw_buchbinderei', wer: ['cw_crayford', 'cw_ida_bellcross'], wenn: { requires_flags: ['k4s_akte'] }, zeilen: [
    ['cw_ida_bellcross', 'Du bindest zu fest, Klammer. Die Seiten können nicht atmen.', 'You bind too tight, Klammer. The pages cannot breathe.'],
    ['cw_crayford', 'Und du setzt zu eng. Zwischen deinen Zeilen passt kein Gedanke.', 'And you set too close. There is no room for a thought between your lines.'],
    ['cw_ida_bellcross', 'Das ist Absicht. Wer zwischen den Zeilen liest, soll sich anstrengen.', 'That is deliberate. Anyone reading between the lines should have to work for it.'],
    ['cw_crayford', 'Wer zwischen meinen Lagen liest, findet nur Leim.', 'Anyone reading between my sections finds nothing but glue.'],
    ['', 'Sie streiten noch eine Weile über Spaltenbreiten. Du schläfst ein, bevor sie sich einig werden. Sie werden sich nie einig.', 'They go on arguing about column widths for a while. You fall asleep before they agree. They will never agree.'],
  ] },
  { id: 'k4_ida_fort', karte: 'cw_buchbinderei', wer: ['cw_crayford'], wenn: { requires_flags: ['cwa_ida_fort'] }, prio: 5, zeilen: [
    ['cw_crayford', 'Sie hat gesagt, sie setzt langsam. Damit er sie braucht, solange der Satz nicht fertig ist.', 'She said she is setting slowly. So that he needs her as long as the text is not finished.'],
    ['ich', 'Wir holen sie raus.', 'We will get her out.'],
    ['cw_crayford', 'Ich weiß. Bis dahin binde ich ihr Lieblingsbuch neu. Der Rücken war ohnehin gebrochen.', 'I know. Until then I am rebinding her favourite book. The spine was broken anyway.'],
    ['', 'Sie arbeitet die halbe Nacht. Als du aufwachst, liegt das Buch fertig auf dem Ofen, warm, mit einem Lesebändchen in Idas Farbe.', 'She works half the night. When you wake, the book lies finished on the stove, warm, with a ribbon marker in Ida\'s colour.'],
  ] },
  { id: 'k4_schublade', karte: 'cw_buchbinderei', wer: ['cw_crayford'], wenn: { requires_flags: ['cwa_klammer_vertraut'] }, prio: 3, zeilen: [
    ['cw_crayford', 'Die Schublade ist leer. Ich hab alles herausgenommen und auf den Tisch gelegt, wie du verlangt hast.', 'The drawer is empty. I took everything out and laid it on the table, as you asked.'],
    ['cw_crayford', 'Seltsam. Ich dachte, ohne Geheimnisse wäre die Werkstatt größer. Sie ist nur heller.', 'Strange. I thought the workshop would be bigger without secrets. It is only brighter.'],
    ['ich', 'Gewöhn dich dran.', 'Get used to it.'],
    ['cw_crayford', 'Ich halte dir die Tür. Das hab ich versprochen. Und ich binde nichts mehr, was du nicht lesen darfst.', 'I will hold the door for you. I promised that. And I will never again bind anything you are not allowed to read.'],
  ] },
  { id: 'k4_abstand', karte: 'cw_buchbinderei', wer: ['cw_crayford'], wenn: { requires_flags: ['cwa_klammer_abstand'] }, prio: 3, zeilen: [
    ['cw_crayford', 'Du sitzt auf der anderen Seite vom Ofen. Das ist in Ordnung. Leim braucht auch Abstand, sonst klebt er an der falschen Stelle.', 'You are sitting on the other side of the stove. That is all right. Glue needs distance too, or it sticks in the wrong place.'],
    ['cw_crayford', 'Ich frage nicht, ob du mir wieder vertraust. Ich arbeite einfach weiter, bis die Frage sich selbst beantwortet.', 'I will not ask whether you trust me again. I will just keep working until the question answers itself.'],
  ] },
  { id: 'k4_freie_fahrt', karte: 'cw_buchbinderei', wer: ['cw_crayford'], wenn: { requires_flags: ['kapitel3_done', 'k4_arrived'], hide_if_flags: ['k3a_end_vollzaehlig'] }, prio: 1, zeilen: [
    ['cw_crayford', 'Mit der Rohrpost kam heute ein Telegramm für dich, aus Dunscar. Nur Zahlen und ein Wort.', 'A telegram came for you by tube today, from Dunscar. Only numbers and one word.'],
    ['', 'Auf dem Streifen steht eine Signalfolge, darunter: „Freie Fahrt.“', 'The strip shows a sequence of signals, and beneath it: “Line clear.”'],
    ['ich', 'Pfiff. Ein alter Signalwart.', 'Whistle. An old signalman.'],
    ['cw_crayford', 'Freie Fahrt. Das schönste Wort, das ich seit Langem auf Papier gesehen habe. Ich klebe es dir vorne in die Akte.', 'Line clear. The loveliest words I have seen on paper in a long time. I will paste them into the front of your file.'],
  ] },
  { id: 'k4_akte_zu', karte: 'cw_buchbinderei', wer: ['cw_crayford'], ende: ['cwa_widerspruch', 'cwa_amtsinhaber', 'cwa_buecher', 'cwa_ordnung'], prio: 8, zeilen: [
    ['cw_crayford', 'Die Akte ist geschlossen. Ich hab sie gebunden, mit doppeltem Rücken.', 'The file is closed. I have bound it, with a double spine.'],
    ['cw_crayford', 'Drei Bücher, und keins stimmt mit dem anderen überein. Ida sagt, das gefällt ihr. Mir gefällt, dass sie es sagen kann.', 'Three books, and none agrees with the others. Ida says she likes that. I like that she can say it.', { ende: 'cwa_widerspruch' }],
    ['cw_crayford', 'Du sitzt jetzt auf einem Stuhl, von dem man in dieser Stadt sonst fällt. Ich binde dir keine Krone. Nur ein Notizbuch für alles, was du unterschreibst.', 'You now sit in a chair people in this city usually fall from. I will not bind you a crown. Only a notebook for everything you sign.', { ende: 'cwa_amtsinhaber' }],
    ['cw_crayford', 'Die Liste ist leer. Alle sind gefahren. Die Werkstatt ist so still, dass ich den Leim trocknen höre.', 'The list is empty. Everyone has gone. The workshop is so quiet I can hear the glue drying.', { ende: 'cwa_buecher' }],
    ['cw_crayford', 'Unter der Sammelurkunde ist eine Zeile leer geblieben. Ich hab sie nicht zugeklebt. Manche Lücken muss man offenlassen, damit man sich erinnert.', 'One line beneath the collective deed has stayed empty. I have not pasted over it. Some gaps must be left open so that we remember.', { ende: 'cwa_ordnung' }],
    ['cw_crayford', 'Lass die Klammer liegen, wenn du gehst. Ich halte dir die Tür. Auch von hier aus.', 'Leave the clamp where it is when you go. I will hold the door for you. Even from here.'],
  ] },
  { id: 'k4_koop', karte: 'cw_buchbinderei', wer: ['cw_crayford'], koop: true, zeilen: [
    ['cw_crayford', 'Zwei Paar Hände. Legt sie beide sichtbar hin.', 'Two pairs of hands. Put them both where I can see them.'],
    ['p2', 'Immer noch?', 'Still?'],
    ['cw_crayford', 'Immer. Hände erzählen mehr als Münder. Deine zum Beispiel haben heute etwas angefasst, das nach Archiv riecht.', 'Always. Hands say more than mouths. Yours, for example, touched something today that smells of the archive.'],
    ['', 'Spieler 2 versteckt die Hände hinter dem Rücken. Klammer lächelt zum ersten Mal an diesem Abend.', 'Player 2 hides both hands behind their back. Klammer smiles for the first time this evening.'],
  ] },

  // --- Kapitel 5 und 6: Frosts Bügelraum in Briarholt ---------------------------------------------
  { id: 'k5_erste', karte: 'bh_buegelraum', wer: ['bh_bellweather'], zeilen: [
    ['bh_bellweather', 'Die Liege ist frei. Du musst heute nichts erklären.', 'The cot is free. You do not have to explain anything today.'],
    ['ich', 'Und morgen?', 'And tomorrow?'],
    ['bh_bellweather', 'Morgen auch nicht. Hier fragt niemand, wo du herkommst. Briarholt fragt genug.', 'Not tomorrow either. Nobody here asks where you come from. Briarholt asks enough.'],
    ['bh_bellweather', 'Fass das Rohr links nicht an. Es kennt dich nicht.', 'Do not touch the pipe on the left. It does not know you.'],
  ] },
  { id: 'k5_tage', karte: 'bh_buegelraum', wer: ['bh_bellweather'], wenn: { requires_flags: ['bha_akt1_done'] }, zeilen: [
    ['bh_bellweather', 'Die Kurgäste oben bekommen weiße Mäntel und Tee, der nach nichts schmeckt. Danach erinnern sie sich an weniger.', 'The spa guests upstairs get white coats and tea that tastes of nothing. Afterwards they remember less.'],
    ['ich', 'Und das wollen sie?', 'And they want that?'],
    ['bh_bellweather', 'Manche. Wer gefallen ist, will manchmal nur einen Tag vergessen. Das Problem ist, dass keiner fragt, welchen.', 'Some do. Those who have fallen sometimes want to forget just one day. The trouble is that nobody asks which one.'],
    ['bh_bellweather', 'Ich heize die Klinik seit elf Jahren. Ich weiß, wie viel Wärme ein vergessener Tag kostet. Zu viel.', 'I have heated the clinic for eleven years. I know how much warmth a forgotten day costs. Too much.'],
  ] },
  { id: 'k5_zweiter_stuhl', karte: 'bh_buegelraum', wer: ['bh_bellweather', 'bh_orla_fencrest'], zeilen: [
    ['', 'Orla sitzt auf dem zweiten Stuhl, den Frost an den Tisch gerückt hat. Sie hält ihre Tasse mit beiden Händen und trinkt erst, als du auch trinkst.', 'Orla sits on the second chair Frost pulled up to the table. She holds her cup with both hands and only drinks once you do.'],
    ['bh_orla_fencrest', 'Oben hat man mir gesagt, was ich fühlen soll. Hier sagt mir keiner was.', 'Upstairs they told me what I ought to feel. Here nobody tells me anything.'],
    ['bh_bellweather', 'Ich weiß nicht, was du fühlen sollst. Ich weiß nur, wie warm der Raum ist.', 'I do not know what you ought to feel. I only know how warm the room is.'],
    ['bh_orla_fencrest', 'Das ist mehr, als die Ärzte wussten.', 'That is more than the doctors knew.'],
    ['bh_orla_fencrest', 'Du lässt Menschen Nein sagen, hab ich gehört. Dann sage ich jetzt Nein zum Reden und Ja zum Sitzen.', 'I hear you let people say no. Then I say no to talking and yes to sitting.'],
    ['', 'Ihr sitzt. Frost legt ein zweites Scheit nach, ausnahmsweise.', 'You sit. Frost puts on a second log, just this once.'],
  ] },
  { id: 'k5_bild_abstand', karte: 'bh_buegelraum', wer: ['bh_bellweather'], wenn: { requires_flags: ['bha_bruder_abstand'] }, prio: 3, zeilen: [
    ['bh_bellweather', 'Du hast nicht nachgebohrt. Danke.', 'You did not push. Thank you.'], // Codex OA L9: die Frage war gestellt, nur nicht vertieft
    ['bh_bellweather', 'Er hat mir den Schlüssel geschenkt, mit dem ich hier jeden Ofen aufkriege. Den guten. Mehr erzähle ich nicht. Noch nicht.', 'He gave me the key that opens every stove in here. The good one. I will not say more. Not yet.'],
  ] },
  { id: 'k5_bild_spaeter', karte: 'bh_buegelraum', wer: ['bh_bellweather'], wenn: { requires_flags: ['bha_bruder_spaeter'] }, prio: 3, zeilen: [
    ['bh_bellweather', 'Das Bild steht wieder. Ich hab es heute zweimal angesehen und einmal fast in eine Kapsel geschaut.', 'The picture is standing again. I looked at it twice today and almost looked into a capsule once.'],
    ['bh_bellweather', 'Fast. Das ist mehr als im ganzen letzten Winter.', 'Almost. That is more than in the whole of last winter.'],
  ] },
  { id: 'k5_bild_druck', karte: 'bh_buegelraum', wer: ['bh_bellweather'], wenn: { requires_flags: ['bha_bruder_entschieden'], hide_if_flags: ['bha_bruder_abstand', 'bha_bruder_spaeter'] }, prio: 3, zeilen: [
    ['', 'Frost dreht dir beim Heizen den Rücken zu.', 'Frost keeps his back to you while he stokes the fire.'],
    ['bh_bellweather', 'Wenn ich über ihn rede, dann weil ich will. Nicht weil jemand drückt. Gerade du solltest das wissen.', 'If I talk about him, it is because I want to. Not because someone pushes. You of all people should know that.'],
  ] },
  { id: 'k5_paket', karte: 'bh_buegelraum', wer: ['bh_bellweather'], wenn: { requires_flags: ['kapitel4_done'] }, prio: 1, zeilen: [
    ['bh_bellweather', 'Ein Paket aus Calderwick, mit der Linie gekommen. Gebunden, nicht verschnürt. Wer verschickt Pakete mit Buchrücken?', 'A parcel from Calderwick, come down the line. Bound, not tied. Who sends parcels with a spine?'],
    ['ich', 'Eine Buchbinderin.', 'A bookbinder.'],
    ['', 'Darin liegen ein leeres Notizbuch und ein Zettel: „Für die Seiten, die man in Briarholt vergisst. Schreib sie auf. K.“', 'Inside are an empty notebook and a note: “For the pages people forget in Briarholt. Write them down. K.”'],
    ['bh_bellweather', 'Kluge Frau. Ich lege dir das Buch neben die Liege, warm, damit der Leim nicht reißt.', 'Clever woman. I will put the book beside your cot, somewhere warm, so the glue does not crack.'],
  ] },
  { id: 'k5_ende', karte: 'bh_buegelraum', wer: ['bh_bellweather'], ende: ['bha_wahl', 'bha_winter', 'bha_verwahrt', 'bha_schmerzlos'], prio: 8, zeilen: [
    // Codex OA S10: Das Wahl-Ende verspricht „ohne neue Entnahmen“. Frost erzählt von der Rückgabe, nicht von neuen Tagen
    ['bh_bellweather', 'Sie geben jetzt zurück, was noch in den Kapseln liegt. Jeder wird gefragt, ob er seinen Tag wiederhaben will. Und man darf Nein sagen. Heute hab ich zum ersten Mal einen Gast Nein sagen hören, und er hat dabei gelacht.', 'They are giving back what is still in the capsules now. Everyone gets asked whether they want their day back. And you are allowed to say no. Today, for the first time, I heard a guest say no, and he laughed as he said it.', { ende: 'bha_wahl' }],
    ['bh_bellweather', 'Der Garten ist stillgelegt. Die Klinik ist kalt bis auf ein Fenster. Ich heize jetzt nur noch für die, die bleiben wollen. Weniger Arbeit, mehr Sinn.', 'The garden is shut down. The clinic is cold except for one window. I heat only for those who want to stay now. Less work, more sense.', { ende: 'bha_winter' }],
    ['bh_bellweather', 'Die Tage liegen gekühlt hinter der Klappe, jeder mit Unterschrift. Ordentlich. Ich prüfe die Kühlung jeden Abend, als wären es Kinder.', 'The days lie chilled behind the hatch, each one signed for. Orderly. I check the cooling every evening, as if they were children.', { ende: 'bha_verwahrt' }],
    ['bh_bellweather', 'Niemand weint mehr in Briarholt. Ich dachte, es würde leiser. Es ist nur leerer.', 'Nobody cries in Briarholt any more. I thought it would be quieter. It is only emptier.', { ende: 'bha_schmerzlos' }],
    ['bh_bellweather', 'Bleib, solange der Ofen brennt. Er brennt lange.', 'Stay as long as the stove is burning. It burns for a long time.'],
  ] },
  { id: 'k6_stiefel', karte: 'bh_buegelraum', wer: ['bh_bellweather'], wenn: { requires_flags: ['kapitel5_done'], hide_if_flags: ['kapitel6_done'] }, prio: 6, zeilen: [
    ['bh_bellweather', 'Du willst wieder nach oben. Ich sehe es an deinen Stiefeln, die stehen schon an der Tür.', 'You want to go back up. I can tell by your boots, they are already standing by the door.'],
    ['ich', 'Einmal bin ich schon gefallen.', 'I have fallen once already.'],
    ['bh_bellweather', 'Und bist hier unten aufgefangen worden. Wer zweimal steigt, weiß wenigstens, wie tief es runtergeht.', 'And you were caught down here. Whoever climbs twice at least knows how far down it goes.'],
    ['bh_bellweather', 'Nimm Wärme mit. Da oben, sagen die Gefallenen, ist es hell, aber nie warm.', 'Take some warmth with you. Up there, the fallen say, it is bright but never warm.'],
  ] },
  { id: 'k6_thron', karte: 'bh_buegelraum', wer: ['bh_bellweather'], wenn: { requires_flags: ['kapitel6_done'] }, prio: 7, zeilen: [
    ['bh_bellweather', 'Du warst am Thron. Du riechst nach Höhe, nach Luft, die zu dünn ist.', 'You were at the throne. You smell of height, of air that is too thin.'],
    ['bh_bellweather', 'Hast du dich hingesetzt?', 'Did you sit down?'],
    ['ich', 'Das bleibt zwischen mir und dem Thron.', 'That stays between me and the throne.'],
    ['bh_bellweather', 'Gut. Manche Antworten sollte man nicht in einen warmen Raum tragen. Sie tauen auf.', 'Good. Some answers should not be carried into a warm room. They thaw.'],
    ['bh_bellweather', 'Die Linie fährt jetzt weiter, sagen sie, bis ans Meer. Varrowmouth. Nimm einen Schal mit, da zieht es von allen Seiten.', 'The line runs further now, they say, all the way to the sea. Varrowmouth. Take a scarf, the wind comes from every side there.'],
  ] },
  { id: 'k5_koop', karte: 'bh_buegelraum', wer: ['bh_bellweather'], koop: true, zeilen: [
    ['bh_bellweather', 'Zwei auf einer Liege, das geht nicht. Einer nimmt den Stuhl.', 'Two on one cot will not work. One of you takes the chair.'],
    ['p2', 'Ich nehme den Stuhl.', 'I will take the chair.'],
    ['bh_bellweather', 'Der Stuhl wackelt links. Das ist kein Fehler, das ist seine Art.', 'The chair wobbles on the left. That is not a fault, that is its nature.'],
    ['', 'Spieler 2 schläft trotzdem ein, den Kopf an der warmen Wand, und Frost legt wortlos eine Decke über die Schultern.', 'Player 2 falls asleep anyway, head against the warm wall, and Frost wordlessly lays a blanket over their shoulders.'],
  ] },

  // --- Kapitel 7: Tams Lotsenkammer in Varrowmouth ------------------------------------------------
  { id: 'k7_erste', karte: 'vm_stegviertel', wer: ['vmn_tam_verrin'], zeilen: [
    ['vmn_tam_verrin', 'Die Koje gehört dir, solange du sie brauchst. Ich schlafe ohnehin selten, die Gezeiten halten sich an keine Uhr.', 'The berth is yours as long as you need it. I rarely sleep anyway; the tides keep to no clock.'],
    ['ich', 'Und wenn die Flut kommt?', 'And when the tide comes in?'],
    ['vmn_tam_verrin', 'Dann schaukelt es mehr. Das Stegviertel steht auf Pfählen, die älter sind als der Zoll. Die halten. Der Zoll eher nicht.', 'Then it rocks more. The Stilt Quarter stands on piles older than the customs house. They will hold. The customs house, less so.'],
  ] },
  { id: 'k7_namen', karte: 'vm_stegviertel', wer: ['vmn_tam_verrin'], wenn: { requires_flags: ['k6_akt2_done'] }, zeilen: [
    ['vmn_tam_verrin', 'In Varrowmouth steht jeder Name zweimal. Einmal im Register und einmal auf dem Wasser, wenn es einen holt.', 'In Varrowmouth every name is written twice. Once in the register, and once on the water when it takes someone.'],
    ['ich', 'Und deiner?', 'And yours?'],
    ['vmn_tam_verrin', 'Meiner steht auf keiner Liste, die ich je gesehen habe. Das ist der einzige Grund, warum ich noch Boote fahre.', 'Mine is on no list I have ever seen. That is the only reason I still pilot boats.'],
    ['vmn_tam_verrin', 'Schlaf. Ich wecke dich, wenn die Glocke dreimal schlägt. Dreimal heißt laufen.', 'Sleep. I will wake you if the bell rings three times. Three times means run.'],
  ] },
  { id: 'k7_kreide', karte: 'vm_stegviertel', wer: ['vmn_tam_verrin'], wenn: { requires_flags: ['k6_nell_gefragt'] }, prio: 2, zeilen: [
    ['vmn_tam_verrin', 'Nell hat heute wieder mit Kreide auf die Stufen geschrieben. Namen. Sie weiß nicht, wem sie gehören.', 'Nell was writing on the steps in chalk again today. Names. She does not know whose they are.'],
    ['ich', 'Hast du sie gefragt?', 'Have you asked her?'],
    ['vmn_tam_verrin', 'Ich frage sie jeden Tag, ob sie Hunger hat. Das andere frage ich nicht. Sie ist ein Kind, kein Register.', 'I ask her every day whether she is hungry. I do not ask the other thing. She is a child, not a register.'],
    ['vmn_tam_verrin', 'Sie hat Ja gesagt. Zu dir. Ich hoffe, du weißt, was das von einem Kind bedeutet.', 'She said yes. To you. I hope you know what that means, coming from a child.', { flag: 'k6_nell_stimmt_zu' }],
    ['vmn_tam_verrin', 'Sie hat Nein gesagt. Gut. Wer Nein sagen kann, lernt auch schwimmen.', 'She said no. Good. Anyone who can say no can learn to swim as well.', { flag: 'k6_nell_lehnt_ab' }],
  ] },
  { id: 'k7_feuer_frueher', karte: 'vm_stegviertel', wer: ['vmn_tam_verrin'], wenn: { requires_flags: ['k6_akt1_done'] }, zeilen: [
    ['vmn_tam_verrin', 'Wer hat dir beigebracht, auf fremden Pritschen zu schlafen? Du tust es wie jemand mit Übung.', 'Who taught you to sleep on strangers\' bunks? You do it like someone with practice.'],
    ['ich', 'Eine Inspektorin, die nie schläft.', 'An inspector who never sleeps.'],
    ['ich', 'Eine Schmugglerin in Wexmoor, die mir ihren Becher geliehen hat.', 'A smuggler in Wexmoor who lent me her mug.', { getroffen: 'zunder' }],
    ['ich', 'Ein Signalwart, der jede Lok am Pfiff erkennt.', 'A signalman who knows every engine by its whistle.', { getroffen: 'k3_pfiff' }],
    ['ich', 'Eine Buchbinderin, die mir die Tür hält.', 'A bookbinder who holds the door for me.', { getroffen: 'cw_crayford' }],
    ['ich', 'Ein Heizer, der nie mehr als ein Scheit nachlegt.', 'A stoker who never puts on more than one log.', { getroffen: 'bh_bellweather' }],
    ['vmn_tam_verrin', 'Viele Feuer für einen Menschen. Dann ist das hier nur ein weiteres. Setz dich näher.', 'A lot of fires for one person. Then this is only one more. Sit closer.'],
  ] },
  { id: 'k7_leihen', karte: 'vm_stegviertel', wer: ['vmn_tam_verrin'], wenn: { requires_flags: ['k6_akt4_done'] }, zeilen: [
    ['vmn_tam_verrin', 'Mein Vater war Lotse. Er hat immer gesagt: Das Meer nimmt nichts, es leiht nur. Irgendwann will es alles zurück.', 'My father was a pilot. He always said: the sea takes nothing, it only lends. Some day it wants it all back.'],
    ['ich', 'Glaubst du das?', 'Do you believe that?'],
    ['vmn_tam_verrin', 'Ich glaube, das Meer führt schlecht Buch. Darum gibt es den Zoll. Und darum gibt es Leute wie dich.', 'I believe the sea keeps poor accounts. That is why there is a customs house. And why there are people like you.'],
  ] },
  { id: 'k7_ende', karte: 'vm_stegviertel', wer: ['vmn_tam_verrin'], ende: ['k6_ende_schliessen', 'k6_ende_verbrennen', 'k6_ende_uebergeben', 'k6_ende_teilen', 'k6_ende_koenig', 'k6_ende_ismay', 'k6_ende_wuerdig'], prio: 8, zeilen: [
    ['vmn_tam_verrin', 'Zum ersten Mal zeichne ich einen Fahrplan ohne Fluchtwege. Meine Hand weiß gar nicht, wohin.', 'For the first time I am drawing a chart without escape routes. My hand does not know where to go.', { ende: 'k6_ende_schliessen' }],
    ['vmn_tam_verrin', 'Die Boote waren voll. Niemand ist für einen Koffer zurückgelaufen. Mehr hab ich nie verlangt.', 'The boats were full. Nobody ran back for a suitcase. I never asked for more than that.', { ende: 'k6_ende_verbrennen' }],
    ['vmn_tam_verrin', 'Nell trägt jetzt die Namen. Sprich mit ihr, bevor du für sie sprichst. Jeden Tag.', 'Nell carries the names now. Talk to her before you talk for her. Every day.', { ende: 'k6_ende_uebergeben' }],
    ['vmn_tam_verrin', 'Zwei Hände am selben Ruder. Wechselt euch ab. Wer zu lange allein rudert, fährt im Kreis.', 'Two hands on the same oar. Take turns. Whoever rows alone too long goes round in circles.', { ende: 'k6_ende_teilen' }],
    ['vmn_tam_verrin', 'Du hast nach einem Fels gefragt. Ich kenne die Küste. Wenn du gehst, zeichne ich dir den Weg. Aber du gehst nicht allein.', 'You asked about a rock. I know the coast. When you go, I will draw you the way. But you are not going alone.', { ende: 'k6_ende_koenig' }],
    ['vmn_tam_verrin', 'Ich hab dich aus dem Wasser gezogen. Das mach ich nur einmal pro Mensch. Merk dir das.', 'I pulled you out of the water. I only do that once per person. Remember that.', { ende: 'k6_ende_ismay' }],
    ['vmn_tam_verrin', 'Du bist zurückgekommen ohne eine einzige Abwehrwunde. Ich frag nicht. Ich koch nur Tee.', 'You came back without a single defensive wound. I am not asking. I am just making tea.', { ende: 'k6_ende_wuerdig' }],
    ['vmn_tam_verrin', 'Die Koje gehört dir auch dann noch, wenn du weiterziehst. Ein Lotse hält immer einen Platz frei.', 'The berth stays yours, even if you move on. A pilot always keeps a place free.'],
  ] },
  { id: 'k7_koop', karte: 'vm_stegviertel', wer: ['vmn_tam_verrin'], koop: true, zeilen: [
    ['vmn_tam_verrin', 'Zwei Leute in einer Lotsenkoje. Wie auf einem Schmugglerboot. Wer oben schläft, hält Wache.', 'Two people in one pilot berth. Like on a smuggling boat. Whoever sleeps on top keeps watch.'],
    ['p2', 'Und wer unten schläft?', 'And whoever sleeps below?'],
    ['vmn_tam_verrin', 'Hält die Füße trocken. Das ist schwerer, glaubt mir.', 'Keeps their feet dry. That is harder, believe me.'],
  ] },
];

/** Was jeder Begleiter zu deinem Pfad sagt. */
export const PFAD_REAKTION = {
  marlowe: {
    laterne: ['Du siehst Dinge, bevor die Lampen angehen. Gut. Aber schreib nur auf, was auch andere sehen können.', 'You see things before the lamps come on. Good. But only write down what others can see too.'],
    schluessel: ['Keine Tür im Revier ist mehr abgeschlossen, seit du hier bist. Ich hoffe, das ist Zufall.', 'No door in the precinct has stayed locked since you arrived. I hope that is a coincidence.'],
    echo: ['Du hörst hin, wenn die Toten reden. Hör auch hin, wenn die Lebenden lügen. Das ist schwerer.', 'You listen when the dead talk. Listen when the living lie, too. That is harder.'],
    maske: ['Price hat dich heute zweimal nicht erkannt. Ich schon. Merk dir das.', 'Price failed to recognise you twice today. I did not. Remember that.'],
    faden: ['Du verknüpfst Dinge, die nicht zusammengehören. Meistens behältst du recht. Das macht mir Sorgen.', 'You connect things that do not belong together. Mostly you turn out to be right. That worries me.'],
    sq_uhr: ['Du kommst immer pünktlich, auch wenn du zu spät losgegangen bist. Erklär mir das nicht.', 'You always arrive on time, even when you set off late. Do not explain it to me.'],
    sq_waage: ['Du wägst jede Aussage ab, bevor du sie glaubst. Das hätte ich dir nicht beibringen können.', 'You weigh every statement before you believe it. I could not have taught you that.'],
    eisen: ['Holt sagt, du hättest einen Karren angehoben, für den er zwei Constables braucht. Er ist beleidigt.', 'Holt says you lifted a cart he needs two constables for. He is offended.'],
    kessel: ['Deine Tasche riecht nach Apotheke. Misch nichts im Revier, das explodieren könnte.', 'Your bag smells like an apothecary\'s. Do not mix anything in the precinct that might explode.'],
    sq_moor: ['Deine Verbände heilen schneller als die von anderen. Und deine Stiefel sind immer nass. Ich frage nicht.', 'Your bandages heal faster than other people\'s. And your boots are always wet. I am not asking.'],
  },
  zunder: {
    laterne: ['Du siehst im Dunkeln wie eine Katze. Pass auf, dass der Turm dich nicht für eine seiner Lampen hält.', 'You see in the dark like a cat. Watch out the tower does not mistake you for one of its lamps.'],
    schluessel: ['Du hast mein Schloss geknackt. Das gute. Ich bin beeindruckt und sauer, ungefähr halb und halb.', 'You picked my lock. The good one. I am impressed and annoyed, about half and half.'],
    echo: ['Du hörst Sachen, oder? Im Moor reden die Toten viel. Glaub nicht alles, die meisten waren schon zu Lebzeiten Lügner.', 'You hear things, do you not? The dead talk a lot in the bog. Do not believe all of it, most of them were liars while they were alive.'],
    maske: ['Gestern dachte ich kurz, du bist der Pedell von der Akademie. Mach das nie wieder in meinem Kahn.', 'Yesterday for a moment I thought you were the beadle from the academy. Never do that in my barge again.'],
    faden: ['Du ziehst an Leuten wie an Fäden. Bei mir nicht, ja? Ich bin schon verknotet genug.', 'You tug on people like on threads. Not on me, all right? I am knotted up enough already.'],
    sq_uhr: ['Du stehst manchmal still, mitten im Satz, und dann bist du schon an der Luke. Unheimlich. Mach weiter.', 'Sometimes you stand still in the middle of a sentence, and then you are already at the hatch. Creepy. Keep it up.'],
    sq_waage: ['Du wiegst alles ab. Sogar meine Münzen. Die stimmen, falls du fragst. Fast alle.', 'You weigh everything. Even my coins. They are honest, if you are asking. Nearly all of them.'],
    eisen: ['Du hast den Kahn allein vom Steg geschoben. Allein. Der Onkel hat dafür ein Pferd gebraucht.', 'You pushed the barge off the jetty by yourself. By yourself. My uncle needed a horse for that.'],
    kessel: ['Was immer du da kochst, es riecht besser als mein Lampenöl. Und schlimmer als alles andere.', 'Whatever you are brewing smells better than my lamp oil. And worse than everything else.'],
    sq_moor: ['Das Moor mag dich. Ich hab gesehen, wie es dir Platz gemacht hat. Das macht es sonst für niemanden.', 'The bog likes you. I saw it make way for you. It does not do that for anyone.'],
  },
  k3_pfiff: {
    laterne: ['Du siehst die Signale, bevor sie umspringen. Das ist eine Gabe. Und eine Last, wenn sie auf Rot stehen.', 'You see the signals before they change. That is a gift. And a burden when they show red.'],
    schluessel: ['Der Spind war abgeschlossen. Jetzt ist er offen und du siehst unschuldig aus. Ich sage nichts.', 'The locker was locked. Now it is open and you look innocent. I am saying nothing.'],
    echo: ['Du hörst sie auch, die Stimmen im Fels. Dann weißt du jetzt, warum ich nachts den Kessel summen lasse.', 'You hear them too, the voices in the rock. Then now you know why I let the kettle hum at night.'],
    maske: ['Heute Morgen hast du ausgesehen wie der alte Stellwerksmeister. Fast hätte ich salutiert.', 'This morning you looked like the old signal box master. I nearly saluted.'],
    faden: ['Du siehst, wie alles zusammenhängt. Wie ein Gleisplan. Pass auf die Weichen auf, die du nicht siehst.', 'You see how everything connects. Like a track plan. Watch out for the points you cannot see.'],
    sq_uhr: ['Du gehst mit der Zeit um wie ich mit Fahrplänen. Nur dass sich bei dir die Uhren daran halten.', 'You handle time the way I handle timetables. Except that with you, the clocks actually keep to it.'],
    sq_waage: ['Du wägst ab, bevor du den Hebel ziehst. Wir hätten im Stellwerk mehr von deiner Sorte gebraucht.', 'You weigh things up before you pull the lever. We could have used more of your sort in the signal box.'],
    eisen: ['Du hast die Kohlenkiste getragen, die zwei Rangierer nicht hochkriegen. Die beiden reden seit Tagen von nichts anderem.', 'You carried the coal box two shunters cannot lift. Those two have talked about nothing else for days.'],
    kessel: ['Brau ruhig weiter. Der Speisewagen hat schon schlimmere Gerüche überlebt. Den Kohlsuppenwinter zum Beispiel.', 'Brew away. The dining car has survived worse smells. The cabbage soup winter, for one.'],
    sq_moor: ['Du heilst schneller, als der Kalk dich austrocknen kann. Das hab ich hier oben noch nie gesehen.', 'You heal faster than the lime can dry you out. I have never seen that up here.'],
  },
  cw_crayford: {
    laterne: ['Du liest im Dunkeln. Gut für dich, schlecht für meine Lampenrechnung, die jetzt niemand mehr bezahlt.', 'You read in the dark. Good for you, bad for my lamp bill, which nobody pays any more.'],
    schluessel: ['Keine Schublade in dieser Werkstatt hält dich auf. Gut. Ich habe beschlossen, keine mehr zu brauchen.', 'No drawer in this workshop stops you. Good. I have decided I no longer need any.'],
    echo: ['Du hörst Bücher flüstern? Sag mir, welches, dann binde ich es fester.', 'You hear books whispering? Tell me which one, and I will bind it tighter.'],
    maske: ['Du hast heute dreimal ein anderes Gesicht getragen. Deine Hände waren immer dieselben. Hände lügen nicht.', 'You wore a different face three times today. Your hands were always the same. Hands do not lie.'],
    faden: ['Faden. Endlich jemand, der versteht, worauf es ankommt. Ein Faden taugt erst, wenn seine Enden etwas halten.', 'Thread. At last someone who understands what matters. A thread is only worth something when its ends hold something.'],
    sq_uhr: ['Der Leim trocknet bei dir schneller. Oder langsamer. Ich bin mir nicht sicher, und das ärgert mich.', 'The glue dries faster around you. Or slower. I am not sure, and that annoys me.'],
    sq_waage: ['Du wiegst jedes Wort ab. In dieser Stadt, wo alle nur stempeln, ist das fast schon Aufruhr.', 'You weigh every word. In this city, where everyone just stamps things, that is almost sedition.'],
    eisen: ['Leg die Presse wieder hin. Nein, nicht mit einer Hand. Doch, offenbar mit einer Hand.', 'Put the press back down. No, not with one hand. Yes, apparently with one hand.'],
    kessel: ['Koch deine Sude bitte nicht im Leimtopf. Ich musste gestern eine ganze Lage neu binden, die gekichert hat.', 'Please do not cook your brews in the glue pot. Yesterday I had to rebind a whole section that was giggling.'],
    sq_moor: ['Du riechst nach Torf und heilst wie altes Leder. Das ist das Seltsamste, was ich je in meiner Werkstatt hatte.', 'You smell of peat and heal like old leather. That is the strangest thing I have ever had in my workshop.'],
  },
  bh_bellweather: {
    laterne: ['Licht hast du genug. Wärme fehlt dir. Setz dich näher.', 'You have light enough. What you lack is warmth. Sit closer.'],
    schluessel: ['Du kriegst jeden Ofen hier auf, ohne meinen Schlüssel. Tu es nicht. Manche Öfen sind aus gutem Grund zu.', 'You can open every stove here without my key. Do not. Some stoves are shut for good reason.'],
    echo: ['Wenn du die Rohre reden hörst: Das ist kein Geist. Das ist Druck. Meistens.', 'If you hear the pipes talking: that is not a ghost. That is pressure. Mostly.'],
    maske: ['Ein Gesicht tauschen ist leicht. Ein Gesicht behalten ist schwer. Sieh zu, dass du deins wiederfindest.', 'Changing a face is easy. Keeping one is hard. Make sure you find yours again.'],
    faden: ['Du verbindest Leute miteinander. Mich auch, wenn ich nicht aufpasse. Ich passe auf.', 'You connect people to each other. Me as well, if I am not careful. I am careful.'],
    sq_uhr: ['Du weißt, wie viel ein Tag wert ist. Das macht dich hier gefährlich. Für die da oben.', 'You know what a day is worth. That makes you dangerous here. To the people upstairs.'],
    sq_waage: ['Du wägst ab. Gut. Die Klinik oben wiegt nur, was sich verkaufen lässt.', 'You weigh things up. Good. The clinic upstairs only weighs what can be sold.'],
    eisen: ['Eisen hält Wärme. Fass trotzdem nicht mit bloßen Händen hin. Ein Pfad ersetzt keine Vorsicht.', 'Iron holds warmth. Even so, do not touch it with bare hands. A path is no substitute for caution.'],
    kessel: ['Kessel kenne ich. Deiner brodelt ohne Feuer. Das gefällt mir nicht, aber er ist dicht.', 'I know about boilers. Yours bubbles without a fire. I do not like that, but it is sealed.'],
    sq_moor: ['Du heilst wie Erde nach dem Frost. Langsam und dann auf einmal.', 'You heal like soil after a frost. Slowly, and then all at once.'],
  },
  vmn_tam_verrin: {
    laterne: ['Du siehst bei Nacht wie ein Leuchtfeuer. Bleib trotzdem von der Leuchtbank weg. Dort zieht es Lichter an.', 'You see at night like a beacon. Even so, keep away from the light bank. It draws lights in.'],
    schluessel: ['Die Zollschranke war zu, als ich hinsah, und offen, als du durchgingst. Das habe ich nicht gesehen.', 'The customs barrier was closed when I looked and open when you walked through. I did not see that.'],
    echo: ['Das Wrackfeld redet bei Ebbe. Wenn es deinen Namen sagt, antworte nicht.', 'The wreck field talks at low tide. If it says your name, do not answer.'],
    maske: ['Du hast heute den Zöllner so gut gespielt, dass er dir salutiert hat. Mach das nicht zu oft, die Stadt gewöhnt sich daran.', 'You played the customs officer so well today that he saluted you. Do not do it too often, the town gets used to it.'],
    faden: ['Du siehst Verbindungen wie ich Strömungen. Der Unterschied: Strömungen lügen nicht.', 'You see connections the way I see currents. The difference is that currents do not lie.'],
    sq_uhr: ['Du kennst die Flut, bevor die Glocke schlägt. Bleib in Varrowmouth, und ich mache dich zur Lotsin.', 'You know the tide before the bell rings. Stay in Varrowmouth and I will make a pilot of you.'],
    sq_waage: ['Du wägst Schuld ab wie der Zoll Fracht. Nur gerechter, hoffe ich.', 'You weigh guilt the way customs weighs cargo. More fairly, I hope.'],
    eisen: ['Du hast das Boot allein über den Schlick gezogen. Die Fischer erzählen sich schon Geschichten.', 'You hauled the boat across the mud by yourself. The fishermen are already telling stories.'],
    kessel: ['Dein Sud hat das Salz aus meinem Mantel geholt. Ich weiß nicht, ob ich danke sagen oder mich fürchten soll.', 'Your brew got the salt out of my coat. I do not know whether to thank you or be afraid.'],
    sq_moor: ['Schlick und Moor sind Geschwister. Er erkennt dich. Tritt trotzdem nur auf die Bretter.', 'Mud and bog are siblings. It recognises you. Even so, only step on the boards.'],
  },
};

/** Ab Seq 4 (Halbgott): was der Begleiter an dir bemerkt. */
export const HALBGOTT_REAKTION = {
  marlowe: ['Du siehst älter aus, auf eine Art, die keine Falten macht. Ich frage nicht, was du geworden bist. Ich frage, ob du noch zur Wache gehörst.', 'You look older, in a way that leaves no wrinkles. I will not ask what you have become. I will ask whether you still belong to the watch.'],
  zunder: ['Du leuchtest. Nicht richtig, nur wenn man nicht hinsieht. Mach das nicht im Kahn. Der Kahn ist aus Holz.', 'You glow. Not really, only when no one is looking. Do not do that in the barge. The barge is made of wood.'],
  k3_pfiff: ['Der Berg ist still geworden, als du reingekommen bist. Nicht ängstlich. Respektvoll. Wie bei einem Zug, der ohne Fahrplan fährt.', 'The mountain went quiet when you came in. Not afraid. Respectful. As for a train running without a timetable.'],
  cw_crayford: ['Deine Hände. Ich kenne sie jetzt, aber sie sind schwerer geworden. Leg sie trotzdem sichtbar hin.', 'Your hands. I know them now, but they have grown heavier. Put them where I can see them anyway.'],
  bh_bellweather: ['Die Rohre ticken anders, wenn du im Raum bist. Als hätten sie Respekt. Ich habe keinen. Iss deine Suppe.', 'The pipes tick differently when you are in the room. As if they had respect. I have none. Eat your soup.'],
  vmn_tam_verrin: ['Das Wasser weicht dir aus, wenn du über den Steg gehst. Nur eine Handbreit. Ich habe es gesehen. Die Möwen auch.', 'The water draws back from you when you cross the jetty. Only a hand\'s breadth. I saw it. So did the gulls.'],
};

/** Stille Abende: wenn alles gesagt ist (je Feuerstelle). */
export const STILLE = {
  revier: [
    ['Holt schnarcht im Sitzen. Marlowe deckt ihn mit seinem eigenen Mantel zu und liest weiter.', 'Holt snores sitting up. Marlowe covers him with his own coat and goes on reading.'],
    ['Niemand sagt etwas. Der Ofen tickt, draußen fährt eine Droschke durch den Nebel.', 'Nobody says anything. The stove ticks; outside, a cab rolls through the fog.'],
  ],
  wx_kahn: [
    ['Zunder summt ein Lied vom Bojenhafen, falsch und mit voller Überzeugung.', 'Tinder hums a song from the buoy harbour, off key and with complete conviction.'],
    ['Ihr sitzt schweigend da und zählt die Lichtkegel. Bei sieben schläfst du ein.', 'You sit in silence and count the sweeps of light. At seven you fall asleep.'],
  ],
  ds_speisewagen: [
    ['Pfiff liest dir den Fahrplan von morgen vor, obwohl kein Zug davon für dich fährt. Es klingt wie ein Gute-Nacht-Gedicht.', 'Whistle reads you tomorrow\'s timetable, though none of the trains are for you. It sounds like a bedtime poem.'],
    ['Der Kessel summt. Irgendwo im Berg antwortet ein Pfiff, und Pfiff nickt, als kenne er ihn.', 'The kettle hums. Somewhere in the mountain a whistle answers, and Whistle nods as if he knew it.'],
  ],
  cw_buchbinderei: [
    ['Klammer bindet schweigend. Das Geräusch der Nadel durch Papier ist das Ruhigste in ganz Calderwick.', 'Klammer binds in silence. The sound of the needle through paper is the calmest thing in all of Calderwick.'],
    ['Eine Rohrpostkapsel fällt in den Korb. Klammer liest sie, lächelt und legt sie ungeöffnet in die Schublade für später.', 'A tube capsule drops into the basket. Klammer reads the label, smiles, and puts it unopened in the drawer for later.'],
  ],
  bh_buegelraum: [
    ['Frost dreht das Ventil eine Viertelumdrehung zu. Es wird nicht kälter, nur stiller.', 'Frost turns the valve a quarter turn. It does not get colder, only quieter.'],
    ['Draußen knirscht Schnee unter den Schritten eines Kurgasts. Frost wartet, bis sie vorbei sind, dann legt er nach.', 'Outside, snow crunches under a spa guest\'s footsteps. Frost waits until they have passed, then adds a log.'],
  ],
  vm_stegviertel: [
    ['Tam zeichnet die Flut von morgen. Du siehst ihr zu, bis die Linien verschwimmen.', 'Tam draws tomorrow\'s tide. You watch her until the lines blur.'],
    ['Die Pegelglocke schlägt einmal. Einmal heißt schlafen, sagt Tam.', 'The gauge bell rings once. Once means sleep, says Tam.'],
  ],
};

/** Oberfläche. */
export const FEUER_UI = {
  titel: ['Am Feuer', 'By the fire'],
  du: ['Du', 'You'],
  p1: ['Spieler 1', 'Player 1'],
  p2: ['Spieler 2', 'Player 2'],
  pfad_p2: ['{name} wendet sich an Spieler 2.', '{name} turns to Player 2.'],
  fuss: ['Danach schläfst du ein.', 'Then you fall asleep.'],
};

const de = (p) => p?.[0] ?? '';
const en = (p) => p?.[1] ?? '';

/** Gesprochene Zeile in Anführungszeichen (deutsch „…“, englisch “…”). */
export const sprechDe = (t) => `„${t}“`;
export const sprechEn = (t) => `“${t}”`;

/** Kurzname eines Sprechers (deutsch). */
export function sprecherName(wer, koop = false) {
  if (wer === 'ich') return de(koop ? FEUER_UI.p1 : FEUER_UI.du);
  if (wer === 'p2') return de(FEUER_UI.p2);
  return BEGLEITER[wer] ? de(BEGLEITER[wer].kurz) : '';
}

/** Englisches Wörterbuch aller Texte am Feuer (so, wie sie im Spiel stehen). */
export function lagerfeuerWoerterbuch() {
  const out = {};
  const add = (d, e) => { if (d && e) out[d] = e; };
  const pair = (p) => add(de(p), en(p));
  const zeile = ([wer, d, e]) => (wer ? add(sprechDe(d), sprechEn(e)) : add(d, e));
  for (const b of Object.values(BEGLEITER)) pair(b.kurz);
  for (const o of Object.values(FEUER_ORTE)) o.intro.forEach(pair);
  for (const r of RUNDEN) r.zeilen.forEach(zeile);
  for (const list of Object.values(PFAD_REAKTION)) for (const p of Object.values(list)) add(sprechDe(de(p)), sprechEn(en(p)));
  for (const p of Object.values(HALBGOTT_REAKTION)) add(sprechDe(de(p)), sprechEn(en(p)));
  for (const list of Object.values(STILLE)) list.forEach(pair);
  for (const [k, p] of Object.entries(FEUER_UI)) {
    if (k === 'pfad_p2') { for (const b of Object.values(BEGLEITER)) add(de(p).replace('{name}', de(b.kurz)), en(p).replace('{name}', en(b.kurz))); } else pair(p);
  }
  return out;
}
