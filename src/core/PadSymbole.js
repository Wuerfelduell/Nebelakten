// Indizes des Standardlayouts der Gamepad-API, unabhängig von der Spielbelegung.
const sticks = ['L3', 'R3', '↑', '↓', '←', '→'];
export const PAD_SYMBOLE = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', ...sticks],
  playstation: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share/Create', 'Options', ...sticks],
  switch: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', ...sticks],
  deck: ['A', 'B', 'X', 'Y', 'L1', 'R1', 'L2', 'R2', 'Ansicht', 'Menü', ...sticks],
};
export const SATZNAMEN = { xbox: 'Xbox', playstation: 'PlayStation', switch: 'Switch', deck: 'Steam Deck' };

/** Chrome nennt Hersteller und Produkt in Klammern, Firefox oft als „054c-0ce6-…“.
 * Sony 054c (DualShock, DualSense, Wireless Controller), Nintendo 057e (Pro Controller)
 * und Valve 28de:1205 (Steam Deck). 28de:11ff ist nur das virtuelle Steam-Gamepad.
 */
export function erkenneSatz(gamepadId = '') {
  if (/steam deck|\b28de\b.*\b1205\b/i.test(gamepadId)) return 'deck';
  if (/\b0?57e\b|\bnintendo\b|\bpro controller\b/i.test(gamepadId)) return 'switch';
  if (/\b0?54c\b|dualshock|dualsense/i.test(gamepadId)) return 'playstation';
  if (/xbox|xinput|\b0?45e\b/i.test(gamepadId)) return 'xbox';
  if (/wireless controller/i.test(gamepadId)) return 'playstation';
  return 'xbox';
}
