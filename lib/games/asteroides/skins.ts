import type { GameSkin, SkinSet } from "@/lib/game-skins";
// Skins de Asteroides (SPEC SKINS 01). Juego vectorial: la skin solo cambia colores y efectos.
export interface AsteroidesSkin extends GameSkin {
  ship: string; // nave e iconos de vidas
  bullet: string; // balas
  thrust: string; // llama del propulsor (hex; el motor aplica alfa 0.85 con rgba())
  particle: string; // partículas (hex; el motor aplica el alfa de vida con rgba())
}
// fg = asteroides, accent = power-up y su contador, hud = texto del HUD,
// hudDim = subtítulo del overlay, danger = título GAME OVER.
export const ASTEROIDES_SKINS = {
  clasico: {
    bg: "#000000",
    fg: "#ffffff",
    ship: "#ffffff",
    bullet: "#ffffff",
    accent: "#00ffff",
    thrust: "#ff8200",
    particle: "#ffffff",
    hud: "#ffffff",
    hudDim: "rgba(255,255,255,0.65)",
    danger: "#ffffff",
    effects: { glow: 0, scanlines: false },
  },
  neon: {
    bg: "#0a0a0f",
    fg: "#ff006e",
    ship: "#00f5ff",
    bullet: "#f5ff00",
    accent: "#00ff88",
    thrust: "#f5ff00",
    particle: "#ff006e",
    hud: "#e6e9ff",
    hudDim: "#8a8fb5",
    danger: "#ff006e",
    effects: { glow: 12, scanlines: false },
  },
  retro: {
    bg: "#0f0b05",
    fg: "#ffb000",
    ship: "#ffe3a3",
    bullet: "#ffe3a3",
    accent: "#ffe3a3",
    thrust: "#c98a1c",
    particle: "#ffb000",
    hud: "#ffb000",
    hudDim: "#c98a1c",
    danger: "#ffe3a3",
    effects: { glow: 0, scanlines: true },
  },
} as const satisfies SkinSet<AsteroidesSkin>;
