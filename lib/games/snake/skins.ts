import type { GameSkin, SkinSet } from "@/lib/game-skins";
// Skins de Snake (SPEC SKINS 02). La skin cambia colores y efectos; las formas no cambian.
export interface SnakeSkin extends GameSkin {
  boardA: string; // casillas pares del damero
  boardB: string; // casillas impares del damero
  head: string; // cabeza de la serpiente
  eyes: string; // ojos de la cabeza
  fruitTint: string | null; // null = sprite original; hex = silueta teñida de ese color
  title: string; // relleno de los títulos de fin (GAME OVER y TABLERO COMPLETO)
  hudSoft: string; // línea PUNTAJE del overlay
  overlay: string; // velo de los overlays (rgba completo)
}
// bg = fondo del canvas y de la franja del HUD, fg = cuerpo de la serpiente,
// accent = halo de la fruta y del título ¡TABLERO COMPLETO!, danger = halo de GAME OVER,
// hud = texto del HUD y de espera, hudDim = línea ENTER PARA REINICIAR.
export const SNAKE_SKINS = {
  clasico: {
    bg: "#000000",
    boardA: "#0a1a14",
    boardB: "#0d2119",
    fg: "#00ff88",
    head: "#b6ffd8",
    eyes: "#04120d",
    fruitTint: null,
    accent: "#ffffff",
    danger: "#ffffff",
    hud: "#ffffff",
    title: "#ffffff",
    hudSoft: "rgba(255,255,255,0.8)",
    hudDim: "rgba(255,255,255,0.65)",
    overlay: "rgba(0, 0, 0, 0.6)",
    effects: { glow: 0, scanlines: false },
  },
  neon: {
    bg: "#0a0a0f",
    boardA: "#0a0a0f",
    boardB: "#0f0f18",
    fg: "#00ff88",
    head: "#00f5ff",
    eyes: "#0a0a0f",
    fruitTint: null,
    accent: "#f5ff00",
    danger: "#ff006e",
    hud: "#e6e9ff",
    title: "#e6e9ff",
    hudSoft: "#e6e9ff",
    hudDim: "#8a8fb5",
    overlay: "rgba(10,10,15,0.9)",
    effects: { glow: 12, scanlines: false },
  },
  retro: {
    bg: "#050c07",
    boardA: "#050c07",
    boardB: "#0a160d",
    fg: "#33ff66",
    head: "#b4ffc8",
    eyes: "#050c07",
    fruitTint: "#b4ffc8",
    accent: "#b4ffc8",
    danger: "#b4ffc8",
    hud: "#33ff66",
    title: "#b4ffc8",
    hudSoft: "#33ff66",
    hudDim: "#3dcc66",
    overlay: "rgba(5,12,7,0.88)",
    effects: { glow: 0, scanlines: true },
  },
} as const satisfies SkinSet<SnakeSkin>;
