// Dieselbe Flanke erreicht den Host zuverlässig und bei Bewegung zusätzlich
// ungeordnet. Eine schnelle Kopie darf keine noch fehlende Flanke überholen.
export const zeitkritischerCode = code => /^(?:Key[WASDEF]|Arrow(?:Up|Down|Left|Right)|Pad(?:Up|Down|Left|Right|A|B|X)|Enter|Space)$/.test(code);

export function neueTastenflanke(stand, code, nummer, ungeordnet) {
  const vorher = stand.get(code) ?? 0;
  if (nummer <= vorher || (ungeordnet && nummer !== vorher + 1)) return false;
  stand.set(code, nummer);
  return true;
}
