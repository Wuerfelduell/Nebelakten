// Die HUD-Uhr springt alle 12,5 Spielsekunden um zehn Minuten. Nur
// aufeinanderfolgende Messungen auf der Welt ergeben ein Zeitintervall.
export function neuerStillstand() {
  let letzteMinute = null, sekunden = 0, seit = 0;
  return {
    pause() { letzteMinute = null; },
    fortschritt(schritt) { seit = schritt; sekunden = 0; letzteMinute = null; },
    // Überladen (im HUD sichtbar) läuft die Figur halb so schnell: dieselbe Strecke braucht doppelt so viele Schritte.
    pruefe(schritt, uhr, langsam = false) {
      const m = uhr?.match(/\b([01]\d|2[0-3]):([0-5]\d)\b/);
      const minute = m ? Number(m[1]) * 60 + Number(m[2]) : null;
      if (minute !== null && letzteMinute !== null) {
        sekunden += (minute - letzteMinute + 1440) % 1440 * 1.25;
      }
      letzteMinute = minute;
      const schritte = schritt - seit;
      const f = langsam ? 2 : 1;
      if (schritte >= 60 * f || sekunden >= 180 * f) {
        return 'Gleicher Wegweiser ohne neue Notiz oder neuen Ort seit ' + schritte +
          ' Schritten (laut HUD rund ' + Math.round(sekunden) + ' Spielsekunden auf der Welt).';
      }
      return null;
    },
  };
}
