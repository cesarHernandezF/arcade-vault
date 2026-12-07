// Skins de Arkanoid (SPEC SKINS 03). `clasico` usa el spritesheet; `neon` y `retro` dibujan con formas.
import { rgba, type GameSkin, type SkinSet } from "@/lib/game-skins";
import type { BlockColor } from "./levels";
export interface BrickPaint {
  fill: string; // relleno del ladrillo (inset 2 px)
  stroke: string; // borde de 2 px dentro del ladrillo; igual a fill = ladrillo macizo
}
export interface ArkanoidSkin extends GameSkin {
  paddle: string; // paleta (solo con shapes)
  overlay: string; // velo del overlay de fin de partida
  overlayScore: string; // texto "PUNTAJE: n" del overlay
  bricks: Record<BlockColor, BrickPaint> | null; // null = spritesheet original (clasico)
}
// Neón: relleno tenue del mismo color que el borde.
const tube = (stroke: string): BrickPaint => ({ fill: rgba(stroke, 0.15), stroke });
// Retro: ladrillo macizo (fill = stroke) o hueco (fill = fondo).
const solid = (color: string): BrickPaint => ({ fill: color, stroke: color });
const hollow = (color: string, bg: string): BrickPaint => ({ fill: bg, stroke: color });
const RETRO_BG = "#070a12";
const RETRO_HIGH = "#e6f0ff";
const RETRO_MID = "#8fb4ff";
const RETRO_LOW = "#4a74c8";
export const ARKANOID_SKINS = {
  clasico: {
    bg: "#000000",
    fg: "#ffffff", // no se lee con bricks: null
    paddle: "#ffffff", // no se lee con bricks: null
    accent: "#ffffff",
    hud: "#ffffff",
    overlayScore: "rgba(255,255,255,0.8)",
    hudDim: "rgba(255,255,255,0.65)",
    danger: "#ffffff",
    overlay: "rgba(0, 0, 0, 0.6)",
    bricks: null,
    effects: { glow: 0, scanlines: false },
  },
  neon: {
    bg: "#0a0a0f",
    fg: "#f5ff00",
    paddle: "#00f5ff",
    accent: "#00ff88",
    hud: "#e6e9ff",
    overlayScore: "#e6e9ff",
    hudDim: "#8a8fb5",
    danger: "#ff006e",
    overlay: "rgba(10,10,15,0.7)",
    bricks: {
      red: tube("#ff5a36"),
      yellow: tube("#f5ff00"),
      cyan: tube("#00f5ff"),
      magenta: tube("#ff006e"),
      hotpink: tube("#ff4fd8"),
      green: tube("#00ff88"),
      gray: tube("#8a8fb5"),
    },
    effects: { glow: 12, scanlines: false },
  },
  retro: {
    bg: RETRO_BG,
    fg: RETRO_HIGH,
    paddle: RETRO_HIGH,
    accent: RETRO_HIGH,
    hud: RETRO_HIGH,
    overlayScore: RETRO_HIGH,
    hudDim: RETRO_MID,
    danger: RETRO_HIGH,
    overlay: "rgba(7,10,18,0.7)",
    bricks: {
      red: solid(RETRO_MID),
      yellow: solid(RETRO_HIGH),
      cyan: solid(RETRO_MID),
      magenta: hollow(RETRO_HIGH, RETRO_BG),
      hotpink: hollow(RETRO_MID, RETRO_BG),
      green: solid(RETRO_MID),
      gray: solid(RETRO_LOW),
    },
    effects: { glow: 0, scanlines: true },
  },
} as const satisfies SkinSet<ArkanoidSkin>;
