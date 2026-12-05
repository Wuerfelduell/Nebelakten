import { readFileSync } from 'node:fs';

// WorldScene, CombatScene und Combat sind wie die Ui auf Teil-Dateien verteilt (mixin): Tests, die den Quelltext durchsuchen,
// lesen alle Teile. Neue Teil-Datei hier eintragen. Pfade relativ zu src/.
export const WORLD_FILES = ['world/WorldScene.js', 'world/WorldSceneKlang.js', 'world/WorldSceneAufbau.js', 'world/WorldSceneSpieler.js', 'world/WorldSceneSicht.js',
  'world/WorldSceneMacht.js', 'world/WorldSceneAktion.js', 'world/weltKonstanten.js', 'world/weltThemen.js', 'world/weltMacht.js'];
export const COMBAT_SCENE_FILES = ['world/CombatScene.js', 'world/CombatSceneBuehne.js', 'world/CombatSceneAblauf.js', 'world/kampfSzeneWerte.js'];
export const COMBAT_FILES = ['core/Combat.js', 'core/CombatGruppe.js', 'core/CombatFertigkeit.js', 'core/CombatGegner.js', 'core/CombatRunde.js', 'core/kampfWerte.js'];
const srcOf = (files) => files.map((f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8')).join('\n');
export const worldSource = () => srcOf(WORLD_FILES);
export const combatSceneSource = () => srcOf(COMBAT_SCENE_FILES);
export const combatSource = () => srcOf(COMBAT_FILES);
