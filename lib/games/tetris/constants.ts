// Constantes copiadas de references/started-games/03-tetris/game.js sin cambiar valores.
export const COLS = 10;
export const ROWS = 20;
export const BLOCK = 30;
export const LINE_SCORES = [0, 100, 300, 500, 800];
export const INITIAL_LIVES = 1;
export const INITIAL_DROP_INTERVAL = 1000; // ms
export const MIN_DROP_INTERVAL = 100; // ms
export const DROP_STEP = 90; // ms menos por nivel
export const LINES_PER_LEVEL = 10;
export const WALL_KICKS = [0, -1, 1, -2, 2];
export const PIECE_TYPES = 8;
// Tipos de pieza: 1 I, 2 O, 3 T, 4 S, 5 Z, 6 J, 7 L, 8 N (tuerca). Colores en skins.ts.
export const PIECES: (number[][] | null)[] = [
  null,
  [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ], // I
  [
    [2, 2],
    [2, 2],
  ], // O
  [
    [0, 3, 0],
    [3, 3, 3],
    [0, 0, 0],
  ], // T
  [
    [0, 4, 4],
    [4, 4, 0],
    [0, 0, 0],
  ], // S
  [
    [5, 5, 0],
    [0, 5, 5],
    [0, 0, 0],
  ], // Z
  [
    [6, 0, 0],
    [6, 6, 6],
    [0, 0, 0],
  ], // J
  [
    [0, 0, 7],
    [7, 7, 7],
    [0, 0, 0],
  ], // L
  [
    [8, 8, 8],
    [8, 0, 8],
    [8, 8, 8],
  ], // N (tuerca)
];
// ── Maquetación del canvas 800×600 (valores nuevos) ──────────────────────────
export const W = 800;
export const H = 600;
export const BOARD_X = (W - COLS * BLOCK) / 2; // 250
export const BOARD_Y = 0;
export const LEFT_PANEL_X = 16;
export const RIGHT_PANEL_X = BOARD_X + COLS * BLOCK + 16; // 566
export const NEXT_BLOCK = 30;
