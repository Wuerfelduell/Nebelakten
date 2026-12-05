// Zeiten in Millisekunden. Die Streuung betrifft den Tastendruck, das Spiel bewertet ihn selbst.
export const PROFILE = {
  normal: { reaktion: 220, reaktionsstreuung: 60, ausweichen: 145, parade: 84, angriffVersatz: 0.083, angriffStreuung: 0.041 },
  geuebt: { reaktion: 165, reaktionsstreuung: 35, ausweichen: 87, parade: 51, angriffVersatz: 0.008, angriffStreuung: 0.033 },
};

export function erstelleProfil(name = 'normal', seed = 1) {
  if (!Object.hasOwn(PROFILE, name)) throw new Error(`Unbekanntes Kampfprofil: ${name}`);
  const werte = PROFILE[name];
  let zustand = seed >>> 0;
  function zufall() {
    zustand = (zustand + 0x6d2b79f5) >>> 0;
    let z = Math.imul(zustand ^ zustand >>> 15, 1 | zustand);
    z ^= z + Math.imul(z ^ z >>> 7, 61 | z);
    return ((z ^ z >>> 14) >>> 0) / 4294967296;
  }
  const gauss = () => Math.sqrt(-2 * Math.log(1 - zufall())) * Math.cos(2 * Math.PI * zufall());
  return {
    reaktion: () => Math.max(50, werte.reaktion + gauss() * werte.reaktionsstreuung),
    // Bei normalem Ausweichen liegen rund 2/3 der Drücke im sichtbaren Ringfenster von ±140 ms.
    abwehrfehler: (parade) => gauss() * (parade ? werte.parade : werte.ausweichen),
    // Ungeübte drücken im Mittel etwas spät. Auch ein perfekter Treffer entsteht nur durch die Auswertung im Spiel.
    angriffsfehler: (dauer) => dauer * (werte.angriffVersatz + gauss() * werte.angriffStreuung),
  };
}
