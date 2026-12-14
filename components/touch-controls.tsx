"use client";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { PadControl, TouchMap } from "@/lib/touch-controls";
const REPEAT_DELAY_MS = 200;
const REPEAT_INTERVAL_MS = 80;
const ARIA_LABELS: Record<PadControl, string> = {
  left: "Izquierda",
  right: "Derecha",
  up: "Arriba",
  down: "Abajo",
  a: "Botón A",
  b: "Botón B",
};
// Triángulos del gamepad MK-II de referencia (viewBox 24×24).
const ARROW_PATHS: Partial<Record<PadControl, string>> = {
  up: "M12 4 L20 16 L4 16 Z",
  right: "M8 4 L20 12 L8 20 Z",
  down: "M4 8 L20 8 L12 20 Z",
  left: "M16 4 L16 20 L4 12 Z",
};
// Los motores escuchan `keydown`/`keyup` en `window` o en `document` y leen `e.code`; ninguno
// comprueba `isTrusted`. Se despacha sobre `document`: el evento burbujea hasta `window`.
function emit(type: "keydown" | "keyup", code: string) {
  document.dispatchEvent(
    new KeyboardEvent(type, { code, key: code, bubbles: true, cancelable: true }),
  );
}
interface Held {
  code: string;
  pointerId: number;
  delay?: ReturnType<typeof setTimeout>;
  interval?: ReturnType<typeof setInterval>;
}
interface TouchControlsProps {
  map: TouchMap;
  /** `false` mientras el juego está en pausa o terminado (modal abierto). */
  active: boolean;
}
export default function TouchControls({ map, active }: TouchControlsProps) {
  const [pressed, setPressed] = useState<ReadonlySet<PadControl>>(new Set());
  // Botones pulsados ahora mismo (cada uno con su propio puntero) y cuántos mantienen cada tecla.
  const heldRef = useRef(new Map<PadControl, Held>());
  const keyRefsRef = useRef(new Map<string, number>());
  const setVisual = useCallback((control: PadControl, on: boolean) => {
    setPressed((prev) => {
      if (prev.has(control) === on) return prev;
      const next = new Set(prev);
      if (on) next.add(control);
      else next.delete(control);
      return next;
    });
  }, []);
  // Idempotente: emite `keyup` una sola vez por pulsación, y solo cuando ningún botón sigue
  // pulsando esa tecla (p. ej. ↑ y B de Asteroides comparten `ArrowUp`).
  const release = useCallback(
    (control: PadControl, pointerId?: number) => {
      const held = heldRef.current.get(control);
      if (!held) return;
      if (pointerId !== undefined && held.pointerId !== pointerId) return;
      clearTimeout(held.delay);
      clearInterval(held.interval);
      heldRef.current.delete(control);
      const left = (keyRefsRef.current.get(held.code) ?? 1) - 1;
      if (left <= 0) {
        keyRefsRef.current.delete(held.code);
        emit("keyup", held.code);
      } else {
        keyRefsRef.current.set(held.code, left);
      }
      setVisual(control, false);
    },
    [setVisual],
  );
  const releaseAll = useCallback(() => {
    for (const control of [...heldRef.current.keys()]) release(control);
  }, [release]);
  const press = (control: PadControl, pointerId: number) => {
    const binding = map[control];
    if (!binding || !active || heldRef.current.has(control)) return;
    const held: Held = { code: binding.code, pointerId };
    heldRef.current.set(control, held);
    keyRefsRef.current.set(binding.code, (keyRefsRef.current.get(binding.code) ?? 0) + 1);
    setVisual(control, true);
    emit("keydown", binding.code);
    if (binding.repeat) {
      held.delay = setTimeout(() => {
        emit("keydown", binding.code);
        held.interval = setInterval(() => emit("keydown", binding.code), REPEAT_INTERVAL_MS);
      }, REPEAT_DELAY_MS);
    }
  };
  // Ninguna tecla debe quedar atascada: pausa o modal, pérdida de foco, pestaña oculta y desmontaje.
  useEffect(() => {
    if (!active) releaseAll();
  }, [active, releaseAll]);
  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === "hidden") releaseAll();
    };
    window.addEventListener("blur", releaseAll);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("blur", releaseAll);
      document.removeEventListener("visibilitychange", onHidden);
      releaseAll();
    };
  }, [releaseAll]);
  const renderButton = (control: PadControl) => {
    const binding = map[control];
    const isAction = control === "a" || control === "b";
    const label = binding?.label;
    const common = {
      type: "button" as const,
      className: `pad-btn pad-${control}${pressed.has(control) ? " is-pressed" : ""}`,
      "aria-label": isAction && label ? label : ARIA_LABELS[control],
      onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    };
    const arrow = ARROW_PATHS[control];
    const face = arrow ? (
      <svg className="pad-arrow" viewBox="0 0 24 24" aria-hidden="true">
        <path d={arrow} fill="currentColor" />
      </svg>
    ) : (
      <span className="pad-letter" aria-hidden="true">
        {control.toUpperCase()}
      </span>
    );
    const button = binding ? (
      <button
        {...common}
        onPointerDown={(e: PointerEvent<HTMLButtonElement>) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          press(control, e.pointerId);
        }}
        onPointerUp={(e) => release(control, e.pointerId)}
        onPointerCancel={(e) => release(control, e.pointerId)}
        onLostPointerCapture={(e) => release(control, e.pointerId)}
      >
        {face}
      </button>
    ) : (
      <button {...common} aria-disabled="true">
        {face}
      </button>
    );
    if (!isAction) return button;
    return (
      <div className={`pad-action pad-action-${control}`}>
        {button}
        {label && (
          <span className="pad-label" aria-hidden="true">
            {label}
          </span>
        )}
      </div>
    );
  };
  return (
    <div className="touch-pad" role="group" aria-label="Mando táctil">
      <div className="pad-dpad">
        {renderButton("up")}
        {renderButton("left")}
        {renderButton("right")}
        {renderButton("down")}
        <div className="pad-hub" aria-hidden="true">
          <span className="pad-hub-gem" />
        </div>
      </div>
      <div className="pad-actions">
        {renderButton("b")}
        {renderButton("a")}
      </div>
    </div>
  );
}
