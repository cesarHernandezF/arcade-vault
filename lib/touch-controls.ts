export type PadControl = "left" | "right" | "up" | "down" | "a" | "b";
export interface PadBinding {
  code: string; // KeyboardEvent.code que ya entiende el motor, p. ej. "ArrowLeft", "Space"
  label?: string; // rótulo bajo A o B (solo botones de acción), en español
  repeat?: boolean; // true: mientras está pulsado repite keydown (200 ms de espera, 80 ms de intervalo)
}
// Un control ausente del mapa no responde y se muestra atenuado.
export type TouchMap = Partial<Record<PadControl, PadBinding>>;
export const TOUCH_MAPS: Record<string, TouchMap> = {
  asteroides: {
    left: { code: "ArrowLeft" },
    right: { code: "ArrowRight" },
    up: { code: "ArrowUp" },
    a: { code: "Space", label: "DISPARO" },
    b: { code: "ArrowUp", label: "EMPUJE" },
  },
  tetris: {
    left: { code: "ArrowLeft", repeat: true },
    right: { code: "ArrowRight", repeat: true },
    down: { code: "ArrowDown", repeat: true },
    up: { code: "ArrowUp" },
    a: { code: "ArrowUp", label: "ROTAR" },
    b: { code: "Space", label: "CAER" },
  },
  arkanoid: {
    left: { code: "ArrowLeft" },
    right: { code: "ArrowRight" },
  },
  snake: {
    left: { code: "ArrowLeft" },
    right: { code: "ArrowRight" },
    up: { code: "ArrowUp" },
    down: { code: "ArrowDown" },
  },
  // Un salto de 1 celda por toque: sin `repeat` (el motor ignora `e.repeat`) y sin A ni B.
  frogger: {
    left: { code: "ArrowLeft" },
    right: { code: "ArrowRight" },
    up: { code: "ArrowUp" },
    down: { code: "ArrowDown" },
  },
};
