import type { SkinId } from "@/lib/game-skins";

// Eventos que el motor emite hacia React
export interface GameEvents {
  onScore: (score: number) => void;
  onLives: (lives: number) => void;
  onLevel: (level: number) => void;
  onGameOver: (finalScore: number) => void;
  onRestart: () => void; // reinicio iniciado desde el canvas (Espacio o Enter); no se emite en restart()
  onLines?: (lines: number) => void; // solo Tetris
}
// Opciones de creación del motor (entradas, a diferencia de GameEvents que son salidas)
export interface EngineOptions {
  skin?: SkinId; // ausente o desconocida = "clasico"
}

// Acciones que React puede ordenar al motor
export interface GameEngine {
  pause(): void;
  resume(): void;
  restart(): void;
  endGame(): void;
  destroy(): void; // cancela requestAnimationFrame y quita todos los listeners
  setSkin?(skin: SkinId): void; // solo motores con skins; aplica en caliente
}
export type CreateEngine = (
  canvas: HTMLCanvasElement,
  events: GameEvents,
  options?: EngineOptions,
) => GameEngine;
