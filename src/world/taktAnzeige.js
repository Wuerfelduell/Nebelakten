// Position auf der gezeichneten Leiste. Jede Zeitzone bleibt auf der Kampfuhr unverändert.
export function taktAnzeige(pos, zone) {
  const d = pos - zone.center, radius = Math.min(0.13, zone.perfect * 3);
  if (Math.abs(d) >= radius || radius <= 0) return pos;
  const u = Math.abs(d) / radius;
  // Zwei kubische Teilstücke. Steigung 0,25 in der Mitte und 1 an beiden Übergängen.
  return zone.center + d * (1 - 0.75 * (1 - u) ** 2);
}

export function taktAnzeigeZone(zone, breite) {
  const halb = u => taktAnzeige(zone.center + u, zone) - zone.center;
  // Der bestehende rote Kern belegt mindestens zwei Spielpixel, mittig zur Sollzeit.
  return { center: zone.center, good: halb(zone.good), perfect: halb(zone.perfect),
    meister: zone.meister ? Math.max(1 / breite, halb(zone.meister)) : 0 };
}
