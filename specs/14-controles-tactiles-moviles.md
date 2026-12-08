# SPEC 14 — Controles táctiles para jugar en móvil

> **Status:** Implementado
> **Depends on:** SPEC 05 (`specs/05-asteroides-juego.md`, contrato de motores), SPEC 07 (`specs/07-tetris-juego.md`, `GAME_META`), SPEC 10 (`specs/10-skins-sistema.md`, selector de skin)
> **Date:** 2026-12-07
> **Objective:** Hacer que los cuatro juegos se puedan jugar en un móvil de pantalla táctil, con el canvas arriba y debajo un mando simulado (cruceta de 4 direcciones y 2 botones de acción, igual en todos los juegos), usando el HUD del propio canvas y una barra de pausa en el pie, sin cambiar nada en escritorio.

---

## Por qué existe esta spec

Hoy los cuatro motores (Asteroides, Tetris, Arkanoid y Snake) solo escuchan `keydown`/`keyup` en `window` (Arkanoid también `mousemove` en el canvas). Un móvil no tiene teclado, así que ningún juego es jugable. Además, el player actual ocupa la pantalla con elementos pensados para escritorio: el HUD de React (jugador, puntuación, vidas, nivel, skin y tres botones) ocupa más de media pantalla a 375 px y el marco CRT (`padding: 24px`) deja un canvas de ~260 px de ancho, como se ve en la captura del usuario tomada en un Samsung real (`http://192.168.50.34:3000`).

Esta spec no cambia los motores. Añade un mando táctil que **emite los mismos eventos de teclado** que los motores ya entienden, y un layout de player propio para móvil.

Brechas con el código actual y su resolución:

| Brecha                                                        | Resolución                                                                                                      |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| No hay forma de generar teclas en una pantalla táctil         | Componente `TouchControls`: eventos `KeyboardEvent` sintéticos en `window` (los 4 motores no se modifican).     |
| Cada juego usa teclas distintas                               | Mapa por juego `TOUCH_MAPS` (`lib/touch-controls.ts`) que asigna cada control del mando a un `code` de teclado. |
| El HUD de React ocupa media pantalla en móvil                 | En móvil se oculta; se usa el HUD que dibuja cada motor en su canvas (doble HUD de SPEC 05).                    |
| PAUSA, FIN, SALIR y la skin viven en el HUD de React          | Barra de pie táctil (`.touch-footer`) con PAUSA, FIN, SALIR y el selector de skin.                              |
| El marco CRT roba ancho al canvas                             | En móvil el marco se reduce al mínimo y el canvas ocupa todo el ancho disponible.                               |
| El gesto de la página (scroll, zoom, pull-to-refresh) compite | `touch-action` y `overscroll-behavior` acotados al player en móvil.                                             |

### Intención visual (guía de `/frontend-design`)

El mando es **la pieza memorable** de esta pantalla; todo lo demás queda callado. Es una consola portátil de bolsillo simplificada, hecha con los tokens que ya existen (`--bg-2`, `--line`, `--ink`, `--cyan`, `--magenta`, `--yellow`, fuente `--pixel`), sin colores nuevos.

- **Cruceta** a la izquierda: cuatro teclas en cruz sobre una base oscura con borde `--line`; la tecla pulsada se ilumina en `--cyan`.
- **Botones A y B** a la derecha, en **diagonal** (A abajo-derecha, B arriba-izquierda), como en una consola portátil clásica. Circulares, A en `--magenta` y B en `--yellow`. Esa diagonal y el color son lo que los distingue del resto de botones rectangulares de la plataforma.
- **Rótulos por juego** bajo cada botón de acción en `--pixel` (p. ej. `DISPARO`, `ROTAR`): el mando es igual en todos los juegos, lo que cambia es lo que dice cada botón. Un control sin función en ese juego se atenúa y no responde.
- **Pie** (`.touch-footer`) con la misma estética de `.crt-bottom`: PAUSA a la izquierda del grupo, FIN, SALIR y el selector de skin, en una sola fila.
- Sin animaciones propias: la única respuesta es el estado `:active` (iluminado y 1 px hacia abajo).

Orientaciones: **vertical** (canvas arriba, mando debajo, pie al final) y **horizontal** (cruceta a la izquierda, canvas al centro, botones A/B a la derecha, pie compacto bajo el canvas).

---

## Scope

**In:**

- Nuevo `lib/touch-controls.ts`: tipos `PadControl`, `PadBinding`, `TouchMap` y mapa `TOUCH_MAPS` por id de juego.
- Nuevo `components/touch-controls.tsx`: el mando (cruceta + A + B) con eventos de puntero, multitoque, autorrepetición donde se pide y liberación segura de teclas.
- `components/game-player.tsx`: renderiza `TouchControls` y `.touch-footer` cuando el juego tiene entrada en `TOUCH_MAPS`, y añade la clase `has-pad` a `.av-player`. Reutiliza `setPaused`, `finish` y `chooseSkin` existentes; no duplica su lógica.
- `app/globals.css`: estilos del mando y del pie, y las reglas de layout móvil (vertical y horizontal) bajo `@media (pointer: coarse)`.
- Solo dispositivos con puntero táctil (`(pointer: coarse)`). En escritorio no cambia nada, ni visible ni en el DOM accesible (los elementos táctiles quedan en `display: none`).
- Los cuatro juegos: Asteroides, Tetris, Arkanoid y Snake.
- Verificación con Playwright emulando móvil táctil, en vertical y horizontal.

**Out of scope (para specs futuras):**

- Cambios en los motores (`lib/games/*/`), en el contrato `GameEngine` o en `registry.ts`.
- Gestos sobre el canvas (deslizar, tocar para rotar) y arrastre de la paleta en Arkanoid. El control es solo por botones.
- Vibración háptica.
- Modo inmersivo o pantalla completa (Fullscreen API), y bloqueo de orientación.
- Rediseñar el resto del sitio en móvil (nav, biblioteca, ficha, Salón, acceso, acerca). Esta spec solo toca `/juegos/[id]/jugar`.
- Interruptor manual de controles táctiles: se muestran solo con `(pointer: coarse)`.
- Mandos distintos por juego (cada juego usa el mismo mando).
- Cambiar los textos dibujados en el canvas (`ENTER PARA REINICIAR`, lista de controles de Tetris, etc.).
- Modal de fin de partida (ya es táctil: `JUGAR DE NUEVO`, `VOLVER AL VAULT`, nombre y guardar).
- Tests automatizados (el proyecto no tiene test runner).

---

## Data model

### `lib/touch-controls.ts` (nuevo)

```ts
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
};
```

Un juego sin entrada en `TOUCH_MAPS` no muestra mando ni pie táctil y conserva el layout actual también en móvil.

Mapeo y por qué (verificado en los motores):

| Juego      | Cruceta                                           | A                 | B                  | Sin función |
| ---------- | ------------------------------------------------- | ----------------- | ------------------ | ----------- |
| Asteroides | ← → giran, ↑ empuja (mantener pulsado)            | `Space` (disparo) | `ArrowUp` (empuje) | ↓           |
| Tetris     | ← → mover, ↓ bajar (con autorrepetición), ↑ rotar | `ArrowUp` (rotar) | `Space` (caer)     | —           |
| Arkanoid   | ← → mover la paleta (mantener pulsado)            | —                 | —                  | ↑, ↓, A, B  |
| Snake      | ↑ ↓ ← → cambian la dirección                      | —                 | —                  | A, B        |

- Asteroides y Arkanoid leen **estado de tecla** (`keys[code]`), así que necesitan `keydown` al pulsar y `keyup` al soltar. Tetris y Snake solo leen `keydown` (Tetris ignora `keyup`).
- Tetris depende hoy de la repetición de teclado del sistema para mover y bajar sin soltar; en táctil la reemplaza `repeat: true`.
- Los motores solo ignoran eventos cuyo `target.tagName` es `INPUT`, `TEXTAREA`, `BUTTON` o `SELECT`. Un evento disparado sobre `window` tiene `target = window` (sin `tagName`) y pasa el filtro.
- Arkanoid y Snake no usan `Space`/`Enter` durante la partida; el reinicio lo hace el modal de React.

### Eventos sintéticos

```ts
window.dispatchEvent(
  new KeyboardEvent("keydown", { code, key: code, bubbles: true, cancelable: true }),
);
window.dispatchEvent(
  new KeyboardEvent("keyup", { code, key: code, bubbles: true, cancelable: true }),
);
```

Los motores usan `e.code`, `e.repeat` y `e.preventDefault()`; ninguno comprueba `isTrusted`.

### `components/touch-controls.tsx` (nuevo)

Props: `{ map: TouchMap; active: boolean }`. `active` es `false` mientras el juego está en pausa o terminado (modal abierto).

Comportamiento de cada botón (`<button type="button">`, cada uno con `aria-label` en español: `Izquierda`, `Derecha`, `Arriba`, `Abajo`, y para A/B el `label` del mapa o `Botón A`/`Botón B` si no lo tiene):

- `onPointerDown`: `preventDefault()`, `setPointerCapture(pointerId)`, emite `keydown` y marca el botón como pulsado. Si `repeat`, arranca un temporizador (200 ms, luego cada 80 ms) que vuelve a emitir `keydown`.
- `onPointerUp`, `onPointerCancel` y `onLostPointerCapture`: emite `keyup`, para el temporizador y quita el estado pulsado. Es idempotente: emite `keyup` una sola vez por pulsación.
- Cada botón gestiona su propio `pointerId`, así que se pueden pulsar varios a la vez (p. ej. girar + empujar + disparar en Asteroides).
- Una tecla compartida por dos botones (`ArrowUp` en ↑ y B de Asteroides) se cuenta por referencias: `keyup` solo se emite cuando ya no queda ningún botón pulsándola.
- `onContextMenu`: `preventDefault()` (evita el menú de pulsación larga).
- Un control sin entrada en el mapa se renderiza con `aria-disabled="true"`, atenuado y sin emitir nada.
- `releaseAll()` emite `keyup` de todas las teclas pulsadas. Se llama al desmontar, cuando `active` pasa a `false`, en `window` `blur` y en `document` `visibilitychange` (pestaña oculta). Así no queda ninguna tecla atascada (la nave no sigue girando tras pausar o cambiar de app).
- No persiste nada.

### `components/game-player.tsx`

- `const pad = TOUCH_MAPS[game.id]`. Si existe: `.av-player` recibe la clase `has-pad`, y tras el bloque `.crt` se renderizan `<TouchControls map={pad} active={!paused && !over} />` y `.touch-footer`.
- `.touch-footer` contiene: botón `PAUSA`/`REANUDAR` (`setPaused`, con `blur()`), botón `FIN` (`finish`, con `blur()`), enlace `SALIR` (`/juegos/${game.id}`) y, si `meta.skins`, un segundo `<select>` de skin con `id="skin-select-touch"` (el del HUD de escritorio conserva `skin-select`) que usa el mismo `skin` y `chooseSkin`.
- El HUD de React (`.player-hud`) y el `.crt-bottom` siguen renderizados y no cambian; en móvil con `has-pad` se ocultan por CSS. Mostrar u ocultar con CSS evita errores de hidratación, ya que el servidor no sabe si el puntero es táctil.
- La pausa sigue siendo de React (`EN PAUSA` sobre el canvas). Pulsar PAUSA con una tecla del mando mantenida suelta todas las teclas (`active` → `false`).

### CSS (`app/globals.css`)

Todo el layout móvil va bajo `@media (pointer: coarse)` y se activa con `.av-player.has-pad`. Fuera de ese media, `.touch-pad` y `.touch-footer` tienen `display: none`.

**Vertical (por defecto en `pointer: coarse`):**

```
┌──────────────────────┐
│ nav (sin cambios)    │
├──────────────────────┤
│                      │
│   canvas 4:3         │  ancho completo (padding lateral 8 px)
│   (HUD del motor)    │
│                      │
├──────────────────────┤
│  ┌─┐            (B)  │
│ ┌┘ └┐               │  cruceta izq.  ·  A/B en diagonal der.
│ └┐ ┌┘          (A)   │
│  └─┘                 │
├──────────────────────┤
│ PAUSA  FIN  SALIR  ▾ │  pie: acciones + skin
└──────────────────────┘
```

- `.av-player.has-pad`: `margin: 8px auto 0`, `padding: 0 8px 16px`.
- `.av-player.has-pad .player-hud` y `.crt-bottom`: `display: none`.
- `.av-player.has-pad .crt`: `padding: 0`, `border-radius: 12px`, sombras del marco reducidas a un solo borde `1px solid var(--line)`, `box-shadow` de brillo mantenido. `.crt-screen` sigue con `aspect-ratio: 4/3` y ocupa todo el ancho.
- `.touch-pad`: rejilla de dos columnas (cruceta | A/B). Teclas de la cruceta de **56 px mínimo** (objetivo táctil ≥ 48 px de lado); botones A y B de **64 px** de diámetro. Separación mínima de 8 px entre objetivos. En 375 px de ancho el mando mide ≤ 200 px de alto.
- `.touch-pad button`: `touch-action: none`, `user-select: none`, `-webkit-user-select: none`, `-webkit-touch-callout: none`, `-webkit-tap-highlight-color: transparent`. Estado `:active`: borde y brillo del color del botón y `transform: translateY(1px)`. `:focus-visible` con anillo de 2 px `--cyan`.
- `.touch-footer`: fila flex con los 3 botones existentes (`.btn`, tamaño reducido) y el selector `.skin-select`; alto táctil ≥ 44 px.
- Zona de juego: el canvas y el mando tienen `touch-action: manipulation` (sin zoom por doble toque) y `html:has(.av-player.has-pad) { overscroll-behavior-y: none; }` (sin recargar al deslizar hacia abajo).

**Horizontal (`@media (pointer: coarse) and (orientation: landscape)`):**

```
┌───────────────────────────────────────────┐
│ ┌─┐        ┌───────────────┐         (B)  │
│┌┘ └┐       │    canvas     │              │
│└┐ ┌┘       │               │          (A) │
│ └─┘        └───────────────┘              │
│            PAUSA  FIN  SALIR  ▾           │
└───────────────────────────────────────────┘
```

- `.av-player.has-pad` pasa a una rejilla de 3 columnas (`auto 1fr auto`): cruceta, columna central (canvas + pie), botones A/B.
- El alto del canvas se limita a `calc(100dvh - 72px)` (pie y márgenes), conservando 4:3.
- Botones algo menores (cruceta 48 px, A/B 56 px) para que el mando quepa en 375 px de alto.

Las medidas exactas se ajustan al implementar para que se cumplan los criterios de visibilidad; los mínimos de objetivo táctil (48 px) no se negocian.

---

## Implementation plan

0. Antes de escribir código, leer en `node_modules/next/dist/docs/01-app` la guía de Client Components, y revisar `components/game-player.tsx`, `components/game-canvas.tsx`, las reglas `.av-player`, `.player-hud`, `.crt*`, `.btn` y `.skin-select` de `app/globals.css`, y el `onKeyDown`/`onKeyUp` de los cuatro motores para confirmar el mapeo de la tabla (en especial que Arkanoid no usa `Space` y que Tetris no lee `keyup`). Tomar capturas de referencia a 375×667 y 667×375 con Playwright emulando táctil (`.playwright-screenshots/tactil-antes-375.png`). Comprobar que la app abre desde el móvil por LAN (`http://<ip>:3000`); si Next 16 bloquea orígenes de desarrollo y la hidratación falla, apuntar `allowedDevOrigins` como ajuste local, sin commitear la IP. Prueba manual: ninguna (lectura y capturas).
1. Crear `lib/touch-controls.ts` con los tipos y `TOUCH_MAPS`. Prueba manual: `npm run lint` y `npm run build` sin errores; la app no cambia (nadie lo importa).
2. Crear `components/touch-controls.tsx` con el mando, eventos de puntero, referencias por tecla, autorrepetición y `releaseAll`. Sin estilos finales todavía. Prueba manual: montado temporalmente en el player, un `window.addEventListener("keydown"/"keyup")` en consola registra `ArrowLeft` al pulsar ← y `keyup` al soltar; revertir el montaje temporal.
3. En `app/globals.css`, añadir los estilos del mando, del pie y el layout vertical bajo `@media (pointer: coarse)`; fuera de él, `display: none`. Prueba manual: en escritorio nada cambia; en emulación móvil el mando y el pie tienen el aspecto del diseño.
4. En `components/game-player.tsx`, renderizar `TouchControls` y `.touch-footer` cuando hay `TOUCH_MAPS[game.id]`, añadir `has-pad` y el segundo selector de skin. Prueba manual: en emulación móvil, los cuatro juegos muestran canvas arriba, mando y pie; PAUSA, FIN, SALIR y la skin funcionan; en escritorio la página es idéntica a la captura de referencia.
5. Añadir el layout horizontal. Prueba manual: a 667×375 cruceta a la izquierda, canvas al centro y A/B a la derecha, todo visible a la vez.
6. Jugar con el mando en los cuatro juegos (emulación y, cuando sea posible, el móvil real del usuario) y ajustar tamaños. Prueba manual: ver criterios de comportamiento.
7. Verificar con Playwright (viewports 375×667 y 412×915 en vertical, 667×375 en horizontal, todos con `hasTouch` e `isMobile`), guardar capturas `.playwright-screenshots/tactil-<id>-375.png` y `tactil-<id>-667x375.png`, revisar la consola sin errores y ejecutar `npm run lint` y `npm run build`.

---

## Acceptance criteria

### Mapa y mando

- [ ] `lib/touch-controls.ts` exporta `PadControl`, `PadBinding`, `TouchMap` y `TOUCH_MAPS` con exactamente las cuatro entradas y los `code` de la tabla de mapeo.
- [ ] `git diff` no toca `lib/games/`, `lib/game-engine.ts`, `lib/games/registry.ts` ni `public/`.
- [ ] El mando tiene 4 teclas de dirección y 2 botones (A y B), en el mismo sitio y con el mismo tamaño en los cuatro juegos; solo cambian los rótulos de A y B.
- [ ] Cada tecla de la cruceta mide ≥ 48×48 px y A/B ≥ 56 px de diámetro (medido con `getBoundingClientRect` a 375 px de ancho).
- [ ] Un control sin entrada en el mapa tiene `aria-disabled="true"`, aspecto atenuado y no emite eventos (p. ej. A y B en Snake y Arkanoid).
- [ ] Cada botón tiene `aria-label` en español.

### Entrada

- [ ] Con un listener de prueba en `window`, tocar ← emite `keydown` con `code === "ArrowLeft"`, y soltar emite exactamente un `keyup` con el mismo `code`.
- [ ] Mantener ← pulsado en Arkanoid mueve la paleta de forma continua hasta soltar; al soltar se detiene.
- [ ] En Asteroides se pueden mantener a la vez ← (girar), B (empujar) y A (disparar): la nave gira, avanza y dispara sin que se pierda ninguna pulsación (multitoque).
- [ ] En Asteroides, soltar B con ↑ aún pulsada no emite `keyup` de `ArrowUp`; soltar ambas sí emite uno.
- [ ] En Tetris, mantener ← o → o ↓ repite el movimiento (primer repetido a ~200 ms, luego cada ~80 ms) y soltar lo detiene; ↑ y A rotan una vez por toque; B hace caer la pieza.
- [ ] En Snake, cada flecha cambia la dirección y la primera pulsación empieza la partida.
- [ ] Deslizar el dedo fuera de un botón mientras está pulsado y soltar fuera emite el `keyup` (captura de puntero).
- [ ] Al pulsar PAUSA, al abrirse el modal de fin, al ocultar la pestaña, al perder el foco de la ventana o al salir de la ruta, se emiten los `keyup` pendientes: la nave no sigue girando ni la paleta moviéndose.
- [ ] Mantener pulsado un botón durante más de un segundo no abre el menú contextual ni selecciona texto.

### Layout (solo móvil)

- [ ] A 375×667 en vertical, sin desplazar la página, el canvas completo, el mando completo y el pie son visibles a la vez.
- [ ] A 375 px el canvas ocupa ≥ 359 px de ancho (ancho de pantalla menos 16 px de padding) con proporción 4:3.
- [ ] A 375 px no hay scroll horizontal.
- [ ] En móvil el HUD de React (`.player-hud`) y `.crt-bottom` no son visibles; el HUD dibujado por el motor en el canvas sí.
- [ ] El pie muestra `PAUSA`, `FIN`, `SALIR` y, en Asteroides, Arkanoid y Snake, el selector de skin (`Skin`); cada acción hace lo mismo que en escritorio.
- [ ] PAUSA muestra `EN PAUSA` sobre el canvas, cambia a `REANUDAR` y el juego se detiene; REANUDAR continúa.
- [ ] A 667×375 en horizontal, la cruceta queda a la izquierda, el canvas en el centro y A/B a la derecha; canvas, mando y pie caben a la vez tras desplazar el nav fuera de vista, y el canvas mantiene 4:3.
- [ ] Al girar el dispositivo en mitad de la partida, la partida continúa sin reiniciarse (puntuación, vidas y nivel se conservan).
- [ ] Deslizar hacia abajo sobre el mando no recarga la página ni hace scroll; doble toque sobre el mando no hace zoom.

### Escritorio y regresiones

- [ ] En un navegador de escritorio (puntero fino), `/juegos/<id>/jugar` se ve igual que antes de esta spec: HUD de React, marco CRT y sin mando ni pie táctil (`.touch-pad` y `.touch-footer` con `display: none`).
- [ ] Los controles de teclado siguen funcionando igual en los cuatro juegos.
- [ ] El modal `FIN DEL JUEGO` se usa con el dedo: se escribe el nombre, `GUARDAR PUNTUACIÓN`, `JUGAR DE NUEVO` y `VOLVER AL VAULT` funcionan en móvil, y tras `JUGAR DE NUEVO` el mando sigue respondiendo.
- [ ] El selector de skin del pie conserva la elección en `localStorage` (`av-skin:<id>`) y coincide con el de escritorio.
- [ ] Salir y volver a entrar crea una partida nueva sin teclas atascadas ni listeners duplicados.
- [ ] Un juego sin entrada en `TOUCH_MAPS` conserva su layout actual.

### Calidad

- [ ] Existen las capturas `tactil-<id>-375.png` y `tactil-<id>-667x375.png` de los cuatro juegos en `.playwright-screenshots/`.
- [ ] La consola no muestra errores ni advertencias de hidratación en las cuatro rutas de jugar, en móvil y en escritorio.
- [ ] Los botones tienen anillo de foco visible con `:focus-visible` y contraste ≥ 3:1 contra el fondo (`--cyan`, `--magenta` y `--yellow` sobre `--bg-2`) y los rótulos `--pixel` ≥ 4.5:1.
- [ ] Comprobado por el usuario en su móvil Android real: los cuatro juegos se juegan con el mando (verificación manual, no bloqueante para marcar el resto).
- [ ] `npm run lint` termina sin errores ni advertencias.
- [ ] `npm run build` termina sin errores.

---

## Decisions

- **Sí:** mando en pantalla con botones (cruceta + 2 acciones). Es el patrón más predecible para los cuatro juegos y no obliga a tocar los motores. Decisión del usuario.
- **No:** gestos sobre el canvas ni arrastre de la paleta en Arkanoid. Exigen cambiar cada motor y son imprecisos en Asteroides (girar, empujar y disparar a la vez). Decisión del usuario.
- **Sí:** el mismo mando en los cuatro juegos (cruceta de 4 direcciones y 2 botones), con rótulos por juego en A y B. La mayoría de los arcades necesitan como máximo dos botones de acción, y un mando constante se aprende una sola vez. Decisión del usuario.
- **Sí:** emitir `KeyboardEvent` sintéticos sobre `window` en vez de ampliar el contrato `GameEngine`. Los motores no cambian, y el mismo mapa sirve para cualquier juego futuro con teclado.
- **No:** añadir un método `setInput` al contrato. Obliga a modificar los cuatro motores y a mantener dos vías de entrada.
- **Sí:** mapa por juego (`TOUCH_MAPS`) en `lib/touch-controls.ts`, fuera de `registry.ts`. El registro no se toca y el mando se activa por la existencia de la entrada.
- **Sí:** eventos de puntero (`pointerdown`/`up`/`cancel`) con captura de puntero. Soportan multitoque y evitan teclas atascadas si el dedo se desliza fuera; los eventos `touch*` y `click` no ofrecen ambas cosas.
- **Sí:** `repeat: true` en ← → ↓ de Tetris. En escritorio la repetición viene del teclado del sistema; sin ella, mover varias casillas exigiría tocar una y otra vez.
- **Sí:** B de Asteroides es `ArrowUp` (empuje) además de la tecla ↑ de la cruceta. Permite empujar y disparar con el pulgar derecho sin mover el izquierdo de la cruceta; por eso hay recuento de referencias por tecla.
- **Sí:** los controles sin función en un juego se atenúan y no responden, en lugar de ocultarse. El mando conserva la misma forma en todos los juegos.
- **Sí:** se usa el HUD que dibuja cada motor en el canvas y se oculta el HUD de React en móvil. Decisión del usuario; libera media pantalla para el canvas y el mando.
- **Sí:** PAUSA, FIN, SALIR y el selector de skin pasan a un pie (`.touch-footer`) bajo el mando. El usuario pidió la pausa en el pie; FIN y SALIR se llevan con ella para no perder la salida de la partida, y la skin para no dejar a los móviles sin selector.
- **No:** quitar el HUD de React del DOM en móvil. Se oculta con CSS: el servidor no conoce el tipo de puntero y condicionarlo en JavaScript provoca desajustes de hidratación.
- **Sí:** activar todo con `@media (pointer: coarse)`. Los cambios son solo para dispositivos móviles (decisión del usuario) y en escritorio, incluso con ventana estrecha, no cambia nada.
- **No:** interruptor manual de controles táctiles ni mostrarlos siempre. Un portátil táctil con teclado verá el mando, que se acepta como coste menor.
- **Sí:** vertical y horizontal. Tetris y Snake se juegan mejor en vertical y Asteroides y Arkanoid ganan con el canvas más ancho; no se bloquea la orientación.
- **Sí:** el player se queda dentro de la página (nav y footer visibles). Es un cambio acotado a CSS y al mando; el modo inmersivo con Fullscreen API no existe en iPhone para elementos arbitrarios y queda para otra spec.
- **No:** vibración háptica. `navigator.vibrate` no existe en iOS Safari y añade un ajuste más.
- **No:** cambiar los textos dibujados en el canvas (`ENTER PARA REINICIAR`, `PULSA UNA FLECHA PARA EMPEZAR`, lista de controles de Tetris). El reinicio en móvil ya lo cubre el modal de React, y la espera de Snake se resuelve con cualquier flecha del mando.
- **No:** rediseñar el resto del sitio para móvil. Son más de tres áreas y se divide en otra spec.
- **Sí:** diseño del mando con los tokens existentes (`--cyan`, `--magenta`, `--yellow`, `--bg-2`, `--line`, `--pixel`); sin colores nuevos. Coherente con el estilo neón de la plataforma.

---

## Risks

| Riesgo                                                                                                        | Mitigación                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Algún motor, hoy o en el futuro, comprueba `e.isTrusted` y descarta los eventos sintéticos                    | Verificado en los cuatro motores: ninguno lo hace. Un criterio verifica cada juego con el mando.                                                                                                     |
| El HUD dibujado por el motor no muestra todo lo que mostraba el HUD de React (p. ej. nivel o líneas)          | Decisión del usuario. Se revisa en el paso 6 qué datos faltan en cada juego; si falta alguno esencial, se documenta y se resuelve en otra spec (no se cambia el motor aquí).                         |
| Teclas atascadas (la nave gira sola) si se pierde un `pointerup`                                              | Captura de puntero, `pointercancel`, `lostpointercapture` y `releaseAll()` en pausa, modal, `blur`, `visibilitychange` y desmontaje; criterios específicos.                                          |
| Mando, canvas y pie no caben sin desplazar en pantallas pequeñas (p. ej. 360×640) o en horizontal             | Medidas mínimas de objetivo táctil (48 px) fijas; el resto se ajusta al implementar. El criterio exige 375×667 y horizontal tras ocultar el nav; si no cabe, se reduce el mando antes que el canvas. |
| El nav del sitio ocupa alto en horizontal                                                                     | El criterio de horizontal se mide con el nav fuera de vista (se desplaza una vez). Ocultar el nav queda fuera de esta spec.                                                                          |
| Tocar el canvas en móvil genera `mousemove` emulado y la paleta de Arkanoid salta al punto tocado             | Comportamiento heredado del motor (SPEC 08) y no deseado ni pedido; es inofensivo y no se cambia aquí. Se anota para una spec futura de arrastre.                                                    |
| Next 16 en desarrollo puede bloquear orígenes de LAN (`192.168.x.x`) y romper la hidratación en el móvil real | Paso 0 lo comprueba; `allowedDevOrigins` es un ajuste local que no se commitea. La captura del usuario sugiere que hoy ya carga bien.                                                                |
| `(pointer: coarse)` no se activa en la emulación de Playwright                                                | Se usa emulación con `hasTouch` e `isMobile`, que Chromium reporta como puntero grueso; si no, se fuerza con `emulateMedia`/`--blink-settings` y se documenta en el paso 0.                          |
| Un tablet o portátil táctil con ratón recibe el layout móvil                                                  | Aceptado: el criterio es el tipo de puntero primario, no el ancho de pantalla.                                                                                                                       |
| Dos `<select>` de skin (escritorio y pie) en el DOM con ids duplicados                                        | El del pie usa `id="skin-select-touch"`; solo uno es visible a la vez y ambos comparten estado.                                                                                                      |
| Botones tan grandes tapan el canvas en horizontal                                                             | En horizontal el mando va en columnas laterales, fuera del canvas.                                                                                                                                   |

---

## What is **not** in this spec

- Cambios en los motores, el contrato `GameEngine` o `registry.ts`.
- Gestos sobre el canvas y arrastre de la paleta en Arkanoid.
- Vibración háptica, pantalla completa o bloqueo de orientación.
- Interruptor manual de controles táctiles.
- Mandos distintos por juego o botones adicionales.
- Cambios en los textos dibujados en el canvas.
- Diseño responsive del resto del sitio (nav, biblioteca, ficha, Salón, acceso, acerca).
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
