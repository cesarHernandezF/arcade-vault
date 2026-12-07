// Sistema base de skins de juego (SPEC 10). Sin dependencias de window, document ni React.
export type SkinId = "clasico" | "neon" | "retro";
export const SKIN_IDS: readonly SkinId[] = ["clasico", "retro", "neon"]; // orden del desplegable
export const DEFAULT_SKIN: SkinId = "clasico";
export const SKIN_LABELS: Record<SkinId, string> = {
  clasico: "Classic",
  neon: "Neon",
  retro: "Retro",
};
export interface SkinEffects {
  glow: number; // shadowBlur en px para entidades; 0 = sin glow
  scanlines: boolean; // dibuja drawScanlines() al final de cada frame
}
// Colores con nombre. Cada juego extiende esta interfaz con los suyos.
export interface GameSkin {
  bg: string; // fondo del canvas
  fg: string; // trazo principal de las entidades del juego
  accent: string; // power-ups, bonus y su texto
  hud: string; // texto del HUD del canvas
  hudDim: string; // texto secundario (subtítulo de overlays)
  danger: string; // amenazas y título de GAME OVER
  effects: SkinEffects;
}
// Las skins son inmutables: se declaran con `as const satisfies SkinSet<...>`.
export type SkinSet<T extends GameSkin = GameSkin> = Record<SkinId, T>;
const SCANLINE_GAP = 3;
const SCANLINE_ALPHA = 0.15;
export function isSkinId(value: unknown): value is SkinId {
  return typeof value === "string" && (SKIN_IDS as readonly string[]).includes(value);
}
export function skinStorageKey(gameId: string): string {
  return `av-skin:${gameId}`;
}
// "#ff8200", 0.85 -> "rgba(255,130,0,0.85)". Acepta #rgb y #rrggbb.
export function rgba(hex: string, alpha: number | string): string {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.replace(/./g, "$&$&");
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
// Una fila de 1 px cada 3 px. Se llama al final de draw(), después del HUD y los overlays.
export function drawScanlines(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = `rgba(0,0,0,${SCANLINE_ALPHA})`;
  for (let y = 0; y < h; y += SCANLINE_GAP) ctx.fillRect(0, y, w, 1);
}
