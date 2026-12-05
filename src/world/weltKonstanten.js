// Gemeinsame Maße und Werte der Weltszene (WorldScene und ihre Teil-Dateien).
export const VIEW_W = 480;

export const VIEW_H = 270;

export const PLAYER_SPEED = 72;

export const OVERLOAD_SPEED = 0.5; // zu schwer beladen: halbes Tempo

export const INTERACT_RANGE = 22;

export const DIRS = ['down', 'left', 'right', 'up'];

export const P2_TINT = 0x9ab8ff; // Spieler 2: gleiche Figur, kühler Mantel

// Beide Spieler müssen ins Bild passen: so weit dürfen sie auseinander (Pixel)
export const LEASH_X = VIEW_W - 48;

export const LEASH_Y = VIEW_H - 64;

export const PLAYER_PALETTE = {
  coat: '#6a5a48', hat: '#2e2a26', skin: '#e0b894', hair: '#3a2a20', legs: '#2c2a30', scarf: '#7a3a3a',
};
