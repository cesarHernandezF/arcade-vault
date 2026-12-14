import type { GameSkin, SkinSet } from "@/lib/game-skins";
export interface TetrisSkin extends GameSkin {
  pieces: readonly [string, string, string, string, string, string, string, string]; // I, O, T, S, Z, J, L, N (índice = tipo - 1)
  boardBg: string; // fondo del tablero y de la caja NEXT
  grid: string; // rejilla del tablero
  highlight: string; // brillo superior de 4 px de cada bloque (rgba completo)
  ghostAlpha: number; // opacidad de la pieza fantasma
  controls: string; // lista de controles y línea PUNTAJE
  restartHint: string; // línea ENTER PARA REINICIAR
  title: string; // relleno del título GAME OVER
  overlay: string; // velo de GAME OVER (rgba completo)
}
export const TETRIS_SKINS = {
  // El aspecto original, sin cambios (sus contrastes heredados no se corrigen: ver la spec).
  clasico: {
    bg: "#000000",
    boardBg: "#0f0f17",
    grid: "#22222e",
    pieces: [
      "#4dd0e1", // I
      "#ffd54f", // O
      "#ba68c8", // T
      "#81c784", // S
      "#e57373", // Z
      "#90caf9", // J
      "#ffb74d", // L
      "#9e9e9e", // N (tuerca)
    ],
    highlight: "rgba(255,255,255,0.12)",
    ghostAlpha: 0.2,
    accent: "#22222e",
    hudDim: "rgba(255,255,255,0.55)",
    fg: "#ffffff",
    controls: "rgba(255,255,255,0.8)",
    hud: "rgba(255,255,255,0.8)",
    overlay: "rgba(0,0,0,0.72)",
    title: "#ffffff",
    danger: "#ffffff",
    restartHint: "rgba(255,255,255,0.65)",
    effects: { glow: 0, scanlines: false },
  },
  // Tubos de neón sobre los tokens de la plataforma.
  neon: {
    bg: "#0a0a0f",
    boardBg: "#0f0f18",
    grid: "#1c1a2b",
    pieces: [
      "#00f5ff", // I
      "#f5ff00", // O
      "#b14dff", // T
      "#00ff88", // S
      "#ff006e", // Z
      "#4d7cff", // J
      "#ff8a1f", // L
      "#8a8fb5", // N (tuerca)
    ],
    highlight: "rgba(255,255,255,0.2)",
    ghostAlpha: 0.3,
    accent: "#ff006e",
    hudDim: "#8a8fb5",
    fg: "#00f5ff",
    controls: "#e6e9ff",
    hud: "#e6e9ff",
    overlay: "rgba(10,10,15,0.9)",
    title: "#e6e9ff",
    danger: "#ff006e",
    restartHint: "#8a8fb5",
    effects: { glow: 12, scanlines: false },
  },
  // Monitor de fósforo violeta y rosa de 5 colores, con scanlines.
  retro: {
    bg: "#0b0710",
    boardBg: "#140c1c",
    grid: "rgba(138,92,255,0.18)",
    pieces: [
      "#ff5c9d", // I
      "#ffe0ef", // O
      "#8a5cff", // T
      "#ff5c9d", // S
      "#8a5cff", // Z
      "#8a5cff", // J
      "#ff5c9d", // L
      "#ffe0ef", // N (tuerca)
    ],
    highlight: "rgba(255,224,239,0.16)",
    ghostAlpha: 0.3,
    accent: "#8a5cff",
    hudDim: "#ff5c9d",
    fg: "#ffe0ef",
    controls: "#ff5c9d",
    hud: "#ff5c9d",
    overlay: "rgba(11,7,16,0.92)",
    title: "#ffe0ef",
    danger: "#ffe0ef",
    restartHint: "#ff5c9d",
    effects: { glow: 0, scanlines: true },
  },
} as const satisfies SkinSet<TetrisSkin>;
