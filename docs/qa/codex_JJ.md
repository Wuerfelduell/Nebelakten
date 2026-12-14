# Auftrag JJ – Deutsche Textprüfung der Kapitel 1–3

Geprüft auf dem Stand `e78e3f9e`. In Kettlegate wurden 38 Textvorkommen korrigiert, in Dunscar 25. Zusammen ergeben sie 60 verschiedene deutsche Texte. In Wexmoor gab es keine eindeutige Korrektur innerhalb des Auftrags.

| Kapitel | Geprüfter Bereich |
| --- | --- |
| 1 · Kettlegate | 43 Karten aus Basiskarten, Gebäuden und Zirkelorten. Die Suche mit `rg -l` nach Kartennamen und Kennungen wurde um zugehörige Dialogdateien, Paketergänzungen und in JavaScript erzeugte Orts- und Dialogtexte ergänzt. |
| 2 · Wexmoor | `src/data/wexmoor.json` und die vier Pakete `k2_akte`, `k2_akten`, `k2_gilde` und `k2_orte`, zusammen 45 JSON-Dateien. |
| 3 · Dunscar | 12 Dateien unter `src/data/dunscar*.js` und 80 Dateien in den sieben Paketen `src/data/packs/k3_*`. |

## Textänderungen

Jede Zeile enthält den vollständigen alten und neuen deutschen Text. Mehrfach verwendete Texte sind mit der Anzahl ihrer Vorkommen in derselben Datei gekennzeichnet. Die englischen Werte der 60 umbenannten Schlüssel sind zeichengetreu erhalten.

### `src/data/packs/kg_leben/dialogues.json`

Englisches Wörterbuch · [geplauder.json](../../src/i18n/en/geplauder.json).

| Alt | Neu | Vorkommen |
| --- | --- | ---: |
| „Für dich nehme ich mir einen Augenblick.“ Meine Leiter hat mehr Dienstjahre als der Inspektor. Sie darf trotzdem nicht in Pension. | „Für dich nehme ich mir einen Augenblick. Meine Leiter hat mehr Dienstjahre als der Inspektor. Sie darf trotzdem nicht in Pension.“ | 1 |
| „Guten Abend oder guten Morgen, je nach Dienstplan.“ Meine Leiter hat mehr Dienstjahre als der Inspektor. Sie darf trotzdem nicht in Pension. | „Guten Abend oder guten Morgen, je nach Dienstplan. Meine Leiter hat mehr Dienstjahre als der Inspektor. Sie darf trotzdem nicht in Pension.“ | 1 |
| „Ich kenne dich noch nicht gut genug für Versprechen.“ Meine Leiter hat mehr Dienstjahre als der Inspektor. Sie darf trotzdem nicht in Pension. | „Ich kenne dich noch nicht gut genug für Versprechen. Meine Leiter hat mehr Dienstjahre als der Inspektor. Sie darf trotzdem nicht in Pension.“ | 1 |
| „Für dich nehme ich mir einen Augenblick.“ Die frischen Blätter sind noch warm. Die Berichtigungen von gestern leider auch. | „Für dich nehme ich mir einen Augenblick. Die frischen Blätter sind noch warm. Die Berichtigungen von gestern leider auch.“ | 1 |
| „Guten Abend oder guten Morgen, je nach Dienstplan.“ Die frischen Blätter sind noch warm. Die Berichtigungen von gestern leider auch. | „Guten Abend oder guten Morgen, je nach Dienstplan. Die frischen Blätter sind noch warm. Die Berichtigungen von gestern leider auch.“ | 1 |
| „Ich kenne dich noch nicht gut genug für Versprechen.“ Die frischen Blätter sind noch warm. Die Berichtigungen von gestern leider auch. | „Ich kenne dich noch nicht gut genug für Versprechen. Die frischen Blätter sind noch warm. Die Berichtigungen von gestern leider auch.“ | 1 |
| „Für dich nehme ich mir einen Augenblick.“ Der Fisch ist frisch, der Kanal nicht. Verwechsle mir die beiden nicht. | „Für dich nehme ich mir einen Augenblick. Der Fisch ist frisch, der Kanal nicht. Verwechsle mir die beiden nicht.“ | 1 |
| „Guten Abend oder guten Morgen, je nach Dienstplan.“ Der Fisch ist frisch, der Kanal nicht. Verwechsle mir die beiden nicht. | „Guten Abend oder guten Morgen, je nach Dienstplan. Der Fisch ist frisch, der Kanal nicht. Verwechsle mir die beiden nicht.“ | 1 |
| „Ich kenne dich noch nicht gut genug für Versprechen.“ Der Fisch ist frisch, der Kanal nicht. Verwechsle mir die beiden nicht. | „Ich kenne dich noch nicht gut genug für Versprechen. Der Fisch ist frisch, der Kanal nicht. Verwechsle mir die beiden nicht.“ | 1 |
| „Für dich nehme ich mir einen Augenblick.“ Glück bringe ich nur gegen Termin. Ruß bringe ich leider immer. | „Für dich nehme ich mir einen Augenblick. Glück bringe ich nur gegen Termin. Ruß bringe ich leider immer.“ | 1 |
| „Guten Abend oder guten Morgen, je nach Dienstplan.“ Glück bringe ich nur gegen Termin. Ruß bringe ich leider immer. | „Guten Abend oder guten Morgen, je nach Dienstplan. Glück bringe ich nur gegen Termin. Ruß bringe ich leider immer.“ | 1 |
| „Ich kenne dich noch nicht gut genug für Versprechen.“ Glück bringe ich nur gegen Termin. Ruß bringe ich leider immer. | „Ich kenne dich noch nicht gut genug für Versprechen. Glück bringe ich nur gegen Termin. Ruß bringe ich leider immer.“ | 1 |
| „Für dich nehme ich mir einen Augenblick.“ Mein Pferd kennt alle Abkürzungen. Es verweigert sie aus beruflichem Stolz. | „Für dich nehme ich mir einen Augenblick. Mein Pferd kennt alle Abkürzungen. Es verweigert sie aus beruflichem Stolz.“ | 1 |
| „Guten Abend oder guten Morgen, je nach Dienstplan.“ Mein Pferd kennt alle Abkürzungen. Es verweigert sie aus beruflichem Stolz. | „Guten Abend oder guten Morgen, je nach Dienstplan. Mein Pferd kennt alle Abkürzungen. Es verweigert sie aus beruflichem Stolz.“ | 1 |
| „Ich kenne dich noch nicht gut genug für Versprechen.“ Mein Pferd kennt alle Abkürzungen. Es verweigert sie aus beruflichem Stolz. | „Ich kenne dich noch nicht gut genug für Versprechen. Mein Pferd kennt alle Abkürzungen. Es verweigert sie aus beruflichem Stolz.“ | 1 |
| „Für dich nehme ich mir einen Augenblick.“ Ein sauberes Tuch ist kein Urteil. Das verwechseln hier sogar die Lebenden. | „Für dich nehme ich mir einen Augenblick. Ein sauberes Tuch ist kein Urteil. Das verwechseln hier sogar die Lebenden.“ | 1 |
| „Guten Abend oder guten Morgen, je nach Dienstplan.“ Ein sauberes Tuch ist kein Urteil. Das verwechseln hier sogar die Lebenden. | „Guten Abend oder guten Morgen, je nach Dienstplan. Ein sauberes Tuch ist kein Urteil. Das verwechseln hier sogar die Lebenden.“ | 1 |
| „Ich kenne dich noch nicht gut genug für Versprechen.“ Ein sauberes Tuch ist kein Urteil. Das verwechseln hier sogar die Lebenden. | „Ich kenne dich noch nicht gut genug für Versprechen. Ein sauberes Tuch ist kein Urteil. Das verwechseln hier sogar die Lebenden.“ | 1 |
| „Für dich nehme ich mir einen Augenblick.“ Die Werkstattuhr geht vor. So kommt der Meister wenigstens einmal pünktlich zu spät. | „Für dich nehme ich mir einen Augenblick. Die Werkstattuhr geht vor. So kommt der Meister wenigstens einmal pünktlich zu spät.“ | 1 |
| „Guten Abend oder guten Morgen, je nach Dienstplan.“ Die Werkstattuhr geht vor. So kommt der Meister wenigstens einmal pünktlich zu spät. | „Guten Abend oder guten Morgen, je nach Dienstplan. Die Werkstattuhr geht vor. So kommt der Meister wenigstens einmal pünktlich zu spät.“ | 1 |
| „Ich kenne dich noch nicht gut genug für Versprechen.“ Die Werkstattuhr geht vor. So kommt der Meister wenigstens einmal pünktlich zu spät. | „Ich kenne dich noch nicht gut genug für Versprechen. Die Werkstattuhr geht vor. So kommt der Meister wenigstens einmal pünktlich zu spät.“ | 1 |
| „Für dich nehme ich mir einen Augenblick.“ Der Hund heißt Knopf. Er gehört niemandem, aber er wartet jeden Abend auf mich. | „Für dich nehme ich mir einen Augenblick. Der Hund heißt Knopf. Er gehört niemandem, aber er wartet jeden Abend auf mich.“ | 1 |
| „Guten Abend oder guten Morgen, je nach Dienstplan.“ Der Hund heißt Knopf. Er gehört niemandem, aber er wartet jeden Abend auf mich. | „Guten Abend oder guten Morgen, je nach Dienstplan. Der Hund heißt Knopf. Er gehört niemandem, aber er wartet jeden Abend auf mich.“ | 1 |
| „Ich kenne dich noch nicht gut genug für Versprechen.“ Der Hund heißt Knopf. Er gehört niemandem, aber er wartet jeden Abend auf mich. | „Ich kenne dich noch nicht gut genug für Versprechen. Der Hund heißt Knopf. Er gehört niemandem, aber er wartet jeden Abend auf mich.“ | 1 |
| „Für dich nehme ich mir einen Augenblick.“ Regenwasser kostet nichts. Das ist der einzige Teil meiner Arbeit, der nichts kostet. | „Für dich nehme ich mir einen Augenblick. Regenwasser kostet nichts. Das ist der einzige Teil meiner Arbeit, der nichts kostet.“ | 1 |
| „Guten Abend oder guten Morgen, je nach Dienstplan.“ Regenwasser kostet nichts. Das ist der einzige Teil meiner Arbeit, der nichts kostet. | „Guten Abend oder guten Morgen, je nach Dienstplan. Regenwasser kostet nichts. Das ist der einzige Teil meiner Arbeit, der nichts kostet.“ | 1 |
| „Ich kenne dich noch nicht gut genug für Versprechen.“ Regenwasser kostet nichts. Das ist der einzige Teil meiner Arbeit, der nichts kostet. | „Ich kenne dich noch nicht gut genug für Versprechen. Regenwasser kostet nichts. Das ist der einzige Teil meiner Arbeit, der nichts kostet.“ | 1 |
| „Für dich nehme ich mir einen Augenblick.“ Tagsüber bewache ich meinen Schlaf. Nachts bewache ich Leute, die Schlaf spielen. | „Für dich nehme ich mir einen Augenblick. Tagsüber bewache ich meinen Schlaf. Nachts bewache ich Leute, die Schlaf spielen.“ | 1 |
| „Guten Abend oder guten Morgen, je nach Dienstplan.“ Tagsüber bewache ich meinen Schlaf. Nachts bewache ich Leute, die Schlaf spielen. | „Guten Abend oder guten Morgen, je nach Dienstplan. Tagsüber bewache ich meinen Schlaf. Nachts bewache ich Leute, die Schlaf spielen.“ | 1 |
| „Ich kenne dich noch nicht gut genug für Versprechen.“ Tagsüber bewache ich meinen Schlaf. Nachts bewache ich Leute, die Schlaf spielen. | „Ich kenne dich noch nicht gut genug für Versprechen. Tagsüber bewache ich meinen Schlaf. Nachts bewache ich Leute, die Schlaf spielen.“ | 1 |

### `src/data/packs/kg_leben/geplauder.json`

Englisches Wörterbuch · [geplauder.json](../../src/i18n/en/geplauder.json).

| Alt | Neu | Vorkommen |
| --- | --- | ---: |
| „Ein Arbeiter sammelt Nägel, die andere liegenlassen.“ | „Ein Arbeiter sammelt Nägel, die andere liegen lassen.“ | 1 |

### `src/data/packs/kg_leben/gerede.json`

Englisches Wörterbuch · [geplauder.json](../../src/i18n/en/geplauder.json).

| Alt | Neu | Vorkommen |
| --- | --- | ---: |
| Ein Arbeiter sammelt Nägel, die andere liegenlassen. | Ein Arbeiter sammelt Nägel, die andere liegen lassen. | 1 |

### `src/data/packs/kg_nebenquests/dialog_zusaetze.json`

Englisches Wörterbuch · [kapitel1_nebenquests.json](../../src/i18n/en/kapitel1_nebenquests.json).

| Alt | Neu | Vorkommen |
| --- | --- | ---: |
| „Frag erst Emil am Altmarkt, dann sieh dir die zugemauerte Pausecke in der Gießerei an. Ich gehe meine Runde, wenn du weißt, was dort auf mich wartet.“ | „Frag erst Emil am Altmarkt, dann sieh dir die zugemauerte Pausenecke in der Gießerei an. Ich gehe meine Runde, wenn du weißt, was dort auf mich wartet.“ | 2 |

### `src/data/packs/kg_nebenquests/platzierung.json`

Englisches Wörterbuch · [kapitel1_nebenquests.json](../../src/i18n/en/kapitel1_nebenquests.json).

| Alt | Neu | Vorkommen |
| --- | --- | ---: |
| Zugemauerte Pausecke | Zugemauerte Pausenecke | 2 |

### `src/data/packs/kg_nebenquests/quests.json`

Englisches Wörterbuch · [kapitel1_nebenquests.json](../../src/i18n/en/kapitel1_nebenquests.json).

| Alt | Neu | Vorkommen |
| --- | --- | ---: |
| Untersuche die Pausecke | Untersuche die Pausenecke | 1 |
| Pausecke | Pausenecke | 1 |

### `src/data/dunscarOrtskundige.js`

Englisches Wörterbuch · [kapitel3_stimmen.json](../../src/i18n/en/kapitel3_stimmen.json).

| Alt | Neu | Vorkommen |
| --- | --- | ---: |
| „Hier wohnen die, die noch Schicht haben. Oben an der Nordseite der Teesaal „Zur letzten Schicht“, da gibt Mabel Tee gegen die Unruhe. In der Mitte reden die Leute, Nordost meistens, wenn sie nicht gerade arbeiten.“ | „Hier wohnen die, die noch Schicht haben. Oben an der Nordseite der Teesaal ‚Zur letzten Schicht‘, da gibt Mabel Tee gegen die Unruhe. In der Mitte reden die Leute, Nordost meistens, wenn sie nicht gerade arbeiten.“ | 1 |

### `src/data/packs/k3_handel/items.json`

Für diese Beschreibungen gab es englische Einträge mit den Zahlen der Spielfassung. Die zehn Grundfassungen der Quelldatei erhalten ebenfalls einen exakten Schlüssel in [codex_JJ.json](../../src/i18n/en/codex_JJ.json). Beide Versionen verwenden dieselbe englische Formulierung mit den jeweils zugehörigen Zahlen. Die umbenannten Schlüssel der Spielfassung stehen in der folgenden Tabelle unter „Zahlenvarianten im Wörterbuch“.

| Alt | Neu | Vorkommen |
| --- | --- | ---: |
| Eine Portion für die laterne-Prüfung. Im Kampf: 6 Wurfschaden. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Laterne-Prüfung. Im Kampf: 6 Wurfschaden. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | 1 |
| Eine Portion für die faden-Prüfung. Stellt 14 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Faden-Prüfung. Stellt 14 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | 1 |
| Eine Portion für die maske-Prüfung. Stellt 18 Nerven wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Maske-Prüfung. Stellt 18 Nerven wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | 1 |
| Eine Portion für die echo-Prüfung. Stellt 18 Nerven wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Echo-Prüfung. Stellt 18 Nerven wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | 1 |
| Eine Portion für die kessel-Prüfung. Stellt 14 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Kessel-Prüfung. Stellt 14 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | 1 |
| Eine Portion für die eisen-Prüfung. Stellt 14 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Eisen-Prüfung. Stellt 14 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | 1 |
| Eine Portion für die schluessel-Prüfung. Im Kampf: 6 Wurfschaden. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Schlüssel-Prüfung. Im Kampf: 6 Wurfschaden. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | 1 |
| Eine Portion für die waage-Prüfung. Im Kampf: 6 Wurfschaden. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Waage-Prüfung. Im Kampf: 6 Wurfschaden. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | 1 |
| Eine Portion für die moor-Prüfung. Stellt 14 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Moor-Prüfung. Stellt 14 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | 1 |
| Eine Portion für die uhr-Prüfung. Stellt 18 Nerven wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Uhr-Prüfung. Stellt 18 Nerven wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | 1 |

### `src/data/packs/k3_pruefungen/dialogues.json`

Englisches Wörterbuch · [kapitel3_pruefungen.json](../../src/i18n/en/kapitel3_pruefungen.json).

| Alt | Neu | Vorkommen |
| --- | --- | ---: |
| Über den Pfad Schluessel. | Über den Pfad Schlüssel. | 1 |
| Ich bereite die letzte Probe von Schluessel vor. | Ich bereite die letzte Probe von Schlüssel vor. | 1 |

### `src/data/packs/k3_pruefungen/platzierung.json`

Englisches Wörterbuch · [kapitel3_pruefungen.json](../../src/i18n/en/kapitel3_pruefungen.json).

| Alt | Neu | Vorkommen |
| --- | --- | ---: |
| Letzte Probe: Schluessel | Letzte Probe: Schlüssel | 2 |

### `src/data/packs/k3_pruefungen/rituale.json`

Englisches Wörterbuch · [kapitel3_pruefungen.json](../../src/i18n/en/kapitel3_pruefungen.json).

| Alt | Neu | Vorkommen |
| --- | --- | ---: |
| Du stellst lampe und widersprechende prüftafel zusammen öffentlich aus. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du stellst Lampe und widersprechende Prüftafel zusammen öffentlich aus. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | 1 |
| Du verbindest die zeiten und lässt die frage nach dem öffner ausdrücklich offen. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du verbindest die Zeiten und lässt die Frage nach dem Öffner ausdrücklich offen. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | 1 |
| Du spielst ihren widerspruch und legst danach mantel und fremde stimme ab. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du spielst ihren Widerspruch und legst danach Mantel und fremde Stimme ab. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | 1 |
| Du hörst die aufnahme ganz an und lässt ihre pause unbesetzt. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du hörst die Aufnahme ganz an und lässt ihre Pause unbesetzt. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | 1 |
| Du trennst die charge, sichere den rest und bewahrst eine beschriftete probe. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du trennst die Charge, sicherst den Rest und bewahrst eine beschriftete Probe. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | 1 |
| Du hältst den leeren steg, setzt beide keile und löst die hand erst nach der lastprobe. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du hältst den leeren Steg, setzt beide Keile und löst die Hand erst nach der Lastprobe. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | 1 |
| Du entlastest die feder, öffnest das tor und lässt paket und ersatzschlüssel am ausgewiesenen platz. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du entlastest die Feder, öffnest das Tor und lässt Paket und Ersatzschlüssel am ausgewiesenen Platz. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | 1 |
| Du streichst doppelzahlung und prüferprämie und quittierst die rückgabe. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du streichst Doppelzahlung und Prüferprämie und quittierst die Rückgabe. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | 1 |
| Du sicherst fundtiefe und namensrest getrennt und lässt die fehlenden buchstaben offen. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du sicherst Fundtiefe und Namensrest getrennt und lässt die fehlenden Buchstaben offen. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | 1 |
| Du stellst die voreilende uhr nach und erhältst die pause des wartenden. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du stellst die voreilende Uhr nach und erhältst die Pause des Wartenden. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | 1 |

### Zahlenvarianten im Wörterbuch

In [kapitel3_handel.json](../../src/i18n/en/kapitel3_handel.json) stehen die zehn Portionsbeschreibungen mit den Werten 40, 60 und 70. Jeder dieser englischen Einträge behält seinen bisherigen Wert.

| Alter deutscher Schlüssel | Neuer deutscher Schlüssel |
| --- | --- |
| Eine Portion für die echo-Prüfung. Stellt 70 Nerven wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Echo-Prüfung. Stellt 70 Nerven wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. |
| Eine Portion für die eisen-Prüfung. Stellt 60 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Eisen-Prüfung. Stellt 60 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. |
| Eine Portion für die faden-Prüfung. Stellt 60 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Faden-Prüfung. Stellt 60 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. |
| Eine Portion für die kessel-Prüfung. Stellt 60 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Kessel-Prüfung. Stellt 60 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. |
| Eine Portion für die laterne-Prüfung. Im Kampf: 40 Wurfschaden. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Laterne-Prüfung. Im Kampf: 40 Wurfschaden. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. |
| Eine Portion für die maske-Prüfung. Stellt 70 Nerven wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Maske-Prüfung. Stellt 70 Nerven wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. |
| Eine Portion für die moor-Prüfung. Stellt 60 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Moor-Prüfung. Stellt 60 Leben wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. |
| Eine Portion für die schluessel-Prüfung. Im Kampf: 40 Wurfschaden. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Schlüssel-Prüfung. Im Kampf: 40 Wurfschaden. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. |
| Eine Portion für die uhr-Prüfung. Stellt 70 Nerven wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Uhr-Prüfung. Stellt 70 Nerven wieder her. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. |
| Eine Portion für die waage-Prüfung. Im Kampf: 40 Wurfschaden. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. | Eine Portion für die Waage-Prüfung. Im Kampf: 40 Wurfschaden. Wird bei Benutzung verbraucht; auch außerhalb dieser Prüfung verwendbar. |

## Inhaltlich offene Stellen für den Playtest

1. **Kettlegate · Kits Wegbeschreibung.** Kit sah den Mann „Richtung Pfandhaus“ gehen. Halloway spricht von seinem Keller in Ashgrove. Der am Altmarkt beschriftete Eingang führt dagegen ins „Pfandhaus Crane“. Beide Ziele kommen für Spieler nach Kits Hinweis infrage. [ashgrove.json, Z. 968](../../src/data/dialogues/ashgrove.json#L968) · [ashgrove.json, Z. 607](../../src/data/dialogues/ashgrove.json#L607) · [gebaeude.json, Z. 2171](../../src/data/gebaeude.json#L2171)
2. **Kettlegate · Holts Einweisung.** Holt erklärt Tasten für Ausweichen, Parieren, Geistsicht und Notizbuch. Die Textregel weist Spieltipps im Fließtext Marlowe zu. Offen ist, ob Holts Kampfunterweisung als Ausnahme gelten soll. [revier.json, Z. 2119](../../src/data/dialogues/revier.json#L2119) · [revier.json, Z. 2250](../../src/data/dialogues/revier.json#L2250) · [TEXT.md](../../docs/codex/TEXT.md)
3. **Kettlegate · Rückreise.** Beim Einsteigen heißt es „Danach gibt es kein Zurück nach Kettlegate.“ Später kündigt ein neuer Fahrplan genau diese Rückfahrt an. Der Hinweis bei der Abreise lässt offen, dass die Sperre zeitlich begrenzt ist. [uebergaenge.js, Z. 27](../../src/data/uebergaenge.js#L27) · [heimkehr.js, Z. 340](../../src/data/heimkehr.js#L340)
4. **Wexmoor · Alter und Wirkung des Feuers.** Die Texte nennen dreihundert Jahre für das Licht bzw. den Vertrag, vierzig Jahre für Brandts Dienst und dreißig Jahre seit dem Stillstand des Sinkens. Offen bleibt, wann das Feuer erstmals das Sinken aufhielt und wie dieser Zeitpunkt zu Brandts Dienstbeginn passt. [wexmoor.json, Z. 94](../../src/data/wexmoor.json#L94) · [wexmoor.json, Z. 106](../../src/data/wexmoor.json#L106) · [wexmoor.json, Z. 13766](../../src/data/wexmoor.json#L13766) · [wexmoor.json, Z. 13973](../../src/data/wexmoor.json#L13973)
5. **Wexmoor · Das siebte Tor.** „Du stemmst dich dagegen, bis es knackt, und dreht.“ Im Deutschen ist offen, ob die Figur weiterdreht oder das festgefressene Rad sich löst und dreht. Die englische Fassung setzt das Rad als Subjekt. [wexmoor.json, Z. 11415](../../src/data/wexmoor.json#L11415) · [kapitel2_wexmoor.json, Z. 385](../../src/i18n/en/kapitel2_wexmoor.json#L385)
6. **Dunscar · Wartungsstellung und Aushang.** Die Wartungsstellung lässt den „Hauptstorydurchgang“ unberührt. Esther erwähnt die fehlende Zustimmung zum „Hauptstoryplan“. Aus den beiden Stellen geht weder hervor, welchen Durchgang die Spielfigur kennen soll, noch welchem konkreten Plan sie zustimmen könnte. [case.json, Z. 361](../../src/data/packs/k3_nebenquests/case.json#L361) · [dialog_zusaetze.json, Z. 2088](../../src/data/packs/k3_nebenquests/dialog_zusaetze.json#L2088)

## Prüfung

Vite auf Port 5179 und `node tools/i18n-sichtbar.mjs` ergaben **0 fehlende Oberflächentexte, 0 fehlende Ortstexte, 0 fehlende Dialogtexte und 0 Fehler**. Die feste Startpause des Skripts war auf dem Prüfgerät zu kurz. Beim erfolgreichen Lauf wartete Playwright vor der unveränderten Prüfung zusätzlich, bis die Spieloberfläche verfügbar war.

Die Strukturprüfung gegen den Ausgangsstand bestätigt identische Objektkennungen, Arraylängen und Spielwerte in den geänderten Daten. Alle Zahlen in den korrigierten Texten stimmen mit der jeweiligen Ausgangsfassung überein.

Der Abgleich mit dem Ausgangsstand erfasst die Schlüssel und die unveränderten englischen Werte zusätzlich direkt in den JSON-Dateien. Dazu gehören die Ritual- und Gegenstandsbeschreibungen, die der Sichtbarkeitstest nicht einzeln als Dialog oder Ort aufruft.
