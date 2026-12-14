import type { CreateEngine } from "@/lib/game-engine";
// Asocia el id de un juego con la carga diferida de su motor.
// Los ids que no están aquí siguen usando la simulación actual.
// Metadatos de plataforma por juego. Los juegos que no están en GAME_META usan DEFAULT_GAME_META.
export interface GameMeta {
  initialLives: number; // vidas con las que arranca el HUD de la plataforma
  lines: boolean; // muestra el stat LINES en el HUD de la plataforma
  skins: boolean; // el motor acepta options.skin e implementa setSkin; GamePlayer muestra el selector
}
export const DEFAULT_GAME_META: GameMeta = { initialLives: 3, lines: false, skins: false };
export const GAME_META: Record<string, Partial<GameMeta>> = {
  asteroides: { skins: true },
  tetris: { initialLives: 1, lines: true, skins: true },
  arkanoid: { skins: true },
  snake: { initialLives: 1, skins: true },
  frogger: { skins: true },
};
export const GAME_ENGINES: Record<string, () => Promise<{ createEngine: CreateEngine }>> = {
  asteroides: () => import("@/lib/games/asteroides/engine"),
  tetris: () => import("@/lib/games/tetris/engine"),
  arkanoid: () => import("@/lib/games/arkanoid/engine"),
  snake: () => import("@/lib/games/snake/engine"),
  frogger: () => import("@/lib/games/frogger/engine"),
};
