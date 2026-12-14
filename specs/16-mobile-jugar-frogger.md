# SPEC MOBILE 01 — Mando táctil en Frogger

> **Status:** Borrador
> **Depends on:** `specs/14-controles-tactiles-moviles.md` (SPEC 14, mando y layout móvil), `specs/15-apariencia-gamepad-neon.md` (SPEC 15, aspecto del mando), `specs/game-jam/frogger/01-frogger-core.md` (motor de Frogger)
> **Date:** 2026-12-14
> **Objective:** Hacer jugable Frogger en un móvil táctil con el mismo mando y layout de la SPEC 14, añadiendo su entrada en `TOUCH_MAPS` y emitiendo las teclas sintéticas sobre `document` para que lleguen también a un motor que escucha en `document`.

---

## Por qué existe esta spec

Frogger se añadió después de la SPEC 14 y no tiene entrada en `TOUCH_MAPS`. Por eso en móvil `/juegos/frogger/jugar` conserva el layout de escritorio: no hay mando, no hay forma de mover la rana y el HUD de React ocupa casi 200 px por encima del canvas.

Hay además una brecha que no se ve en la pantalla. El motor de Frogger registra `document.addEventListener("keydown", …)` (`lib/games/frogger/engine.ts`, línea 524). En cambio, los otros cuatro motores escuchan en `window`. `TouchControls` emite las teclas con `window.dispatchEvent(...)`. Un evento disparado sobre `window` no pasa por `document`. Así que añadir solo la entrada en `TOUCH_MAPS` daría un mando que se ve pero que no mueve la rana.

Auditoría con Playwright (Chromium, contexto `hasTouch: true` + `isMobile: true`; `matchMedia('(pointer: coarse)').matches === true` en los cuatro viewports, sin necesidad de `emulateMedia`). Capturas «antes»: `.playwright-screenshots/movil-jugar-frogger-360.png`, `-375.png`, `-412.png` y `-667x375.png`.

| Brecha (medida real)                                                                                                                                                                                                       | Resolución                                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sin mando: `.touch-pad` no existe y `.av-player` no tiene `has-pad` en ninguno de los 4 viewports. La rana no se puede mover.                                                                                              | Entrada `frogger` en `TOUCH_MAPS` (`lib/touch-controls.ts`). `GamePlayer` ya añade `has-pad`, el mando y el pie táctil cuando existe la entrada.                                             |
| Las teclas sintéticas sobre `window` no llegan al motor: tras `window.dispatchEvent(keydown ArrowUp)` la puntuación sigue en `0`. Con `document.dispatchEvent(...)` pasa a `10` (la rana salta).                           | `emit()` de `components/touch-controls.tsx` despacha sobre `document`. El evento burbujea hasta `window` (comprobado: un listener en `window` recibe un `keydown` despachado en `document`). |
| HUD de React visible: 197 px de alto (y 102→299) a 360, 375 y 412 px; 130 px a 667×375.                                                                                                                                    | Con `has-pad`, las reglas existentes de SPEC 14 lo ocultan (`display: none`).                                                                                                                |
| Canvas estrecho por el marco CRT: 280×210 px a 360, 295×221 a 375, 332×249 a 412. A 667×375 el canvas (587×440) empieza en y = 270 y termina en y = 710: nunca cabe entero en los 375 px de alto.                          | Con `has-pad` se aplica el layout de SPEC 14. Medido en Snake, que ya lo tiene: 344×258 a 360, 359×269 a 375, 396×297 a 412 y 305×229 centrado a 667×375, con mando y pie visibles a la vez. |
| Botones `PAUSA`, `FIN`, `SALIR` del HUD de 41 px de alto (< 48). Rótulos del HUD a 10 px y `.crt-bottom` a 8 px, con texto que se solapa (`SEÑAL OK` / `FROGGER · CRT-83 · 60 HZ` / `CARGA · 1MB`, ver la captura de 375). | Quedan ocultos con `has-pad`. Los sustituye el pie táctil `.touch-footer` de SPEC 14.                                                                                                        |
| Consola: sin errores ni advertencias (tampoco de hidratación) en los 4 viewports. Sin scroll horizontal (`scrollWidth === innerWidth`) en los 4.                                                                           | Se mantiene: un criterio lo vuelve a comprobar tras el cambio.                                                                                                                               |

Teclas que lee el motor (`onKeyDown` de `lib/games/frogger/engine.ts`; no hay `onKeyUp`):

- `ArrowUp`/`KeyW`, `ArrowDown`/`KeyS`, `ArrowLeft`/`KeyA` y `ArrowRight`/`KeyD` fijan `pendingDir`. Un salto de una celda por pulsación. Ignora `e.repeat`.
- La primera flecha pasa el estado de `ready` a `playing` (texto del canvas `PULSA UNA FLECHA PARA EMPEZAR`).
- `Enter` solo reinicia en `gameover`. En la plataforma eso lo cubre el modal de React (`JUGAR DE NUEVO`).
- `Space` está en `GAME_KEYS` (solo `preventDefault`) pero no tiene acción.
- Filtro de destino: ignora `target.tagName` en `INPUT`, `TEXTAREA`, `BUTTON` y `SELECT`. `document` no tiene `tagName` y pasa el filtro. No comprueba `isTrusted`.

### Intención visual (guía de `/frontend-design`)

No hay diseño nuevo: el mando MK-II de la SPEC 15 es la pieza memorable de todos los juegos y Frogger lo hereda tal cual. Lo propio de Frogger es que **solo vive en la cruceta**: cada toque es un salto, igual que en el arcade original. A y B se ven atenuados (`opacity: 0.3`) como en Snake y Arkanoid. Eso comunica sin texto que aquí no hay botón de acción.

---

## Scope

**In:**

- `lib/touch-controls.ts`: nueva entrada `frogger` en `TOUCH_MAPS` (cuatro direcciones, sin `repeat`, sin A ni B).
- `components/touch-controls.tsx`: `emit()` despacha sobre `document` en lugar de `window`. Es un cambio de una línea y no toca la lógica (`press`, `release`, referencias por tecla, `releaseAll`, props).
- Verificación de que los cuatro juegos de la SPEC 14 siguen respondiendo al mando tras el cambio de destino del evento.
- Verificación con Playwright en 360×640, 375×667, 412×915 y 667×375 con emulación táctil.

**Out of scope (para specs futuras):**

- Cambios en `lib/games/frogger/*` (p. ej. pasar el listener a `window`), en el contrato `GameEngine` o en `registry.ts`.
- CSS nuevo: el layout `has-pad` de SPEC 14 y el aspecto de SPEC 15 se aplican sin cambios.
- Gestos sobre el canvas (deslizar para saltar). Decisión cerrada en SPEC 14.
- Selector de skin en el pie: Frogger no tiene `skins: true` en `GAME_META`. Aparecerá solo cuando se implemente `specs/skins/04-skins-frogger.md`.
- Pie táctil (`.touch-footer`) con objetivos de 44 px y texto de 9 px: es común a los cinco juegos y va en su propia spec (ver Risks).
- Tamaño del HUD dibujado en el canvas (`HUD_FONT` 18 px → ~7,7 px a 344 px de ancho): es del motor.
- Nav y footer del sitio (área `layout`).
- Tests automatizados (no hay test runner).

---

## Data model

Esta spec no introduce estructuras nuevas. Reutiliza `PadControl`, `PadBinding` y `TouchMap` de la SPEC 14.

### `lib/touch-controls.ts`: entrada nueva

```ts
frogger: {
  left: { code: "ArrowLeft" },
  right: { code: "ArrowRight" },
  up: { code: "ArrowUp" },
  down: { code: "ArrowDown" },
},
```

Mapeo y por qué (verificado en `lib/games/frogger/engine.ts`):

| Juego   | Cruceta                               | A   | B   | Sin función |
| ------- | ------------------------------------- | --- | --- | ----------- |
| Frogger | ↑ ↓ ← → un salto de 1 celda por toque | —   | —   | A, B        |

- Sin `repeat`: el motor ignora `e.repeat` del teclado, así que en escritorio mantener la tecla no encadena saltos. Un `repeat: true` táctil emitiría `keydown` sin `repeat` cada 80 ms y la rana saltaría sola al río o a la carretera.
- Frogger no lee `keyup`. El `keyup` que emite el mando al soltar es inofensivo.

### `components/touch-controls.tsx`: destino del evento

```ts
// Antes: window.dispatchEvent(...)
document.dispatchEvent(
  new KeyboardEvent(type, { code, key: code, bubbles: true, cancelable: true }),
);
```

- El evento recorre `document` → `window`, así que lo reciben los motores que escuchan en `document` (Frogger) y en `window` (Asteroides, Tetris, Arkanoid, Snake).
- `e.target` pasa a ser `document`. `document.tagName` es `undefined` y los filtros `IGNORED_TARGETS.includes(t.tagName)` de los cinco motores lo dejan pasar.
- Se actualiza el comentario de `emit()` («Los motores escuchan … en `window`») para decir «en `window` o en `document`».

### CSS

Ningún cambio. Reglas existentes que se activan con `has-pad` bajo `@media (pointer: coarse)` y `@media (pointer: coarse) and (orientation: landscape)` en `app/globals.css`: ocultan `.player-hud` y `.crt-bottom`, reducen el marco `.crt`, muestran `.touch-pad` y `.touch-footer` y atenúan `.pad-btn[aria-disabled="true"]`.

Medidas esperadas (tomadas de Snake, que comparte layout y no tiene más controles visibles que Frogger):

| Viewport | Canvas (ancho×alto, y) | Mando (alto) | Pie (alto, fondo) | Cabe sin scroll |
| -------- | ---------------------- | ------------ | ----------------- | --------------- |
| 360×640  | 344×258, y 78          | 186 px       | 44 px, y 582      | Sí (582 < 640)  |
| 375×667  | 359×269, y 78          | 186 px       | 44 px, y 593      | Sí (593 < 667)  |
| 412×915  | 396×297, y 78          | 186 px       | 44 px, y 621      | Sí              |
| 667×375  | 305×229, x 198, y 74   | laterales    | 44 px, y 355      | Sí (355 < 375)  |

---

## Implementation plan

0. Leer `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md` (el mando es un Client Component; no cambia su frontera). Revisar `lib/touch-controls.ts`, `emit()` en `components/touch-controls.tsx` y el `onKeyDown` de los cinco motores para confirmar la tabla de mapeo y que ninguno comprueba `isTrusted` ni `e.target === window`. Prueba manual: ninguna (lectura). Las capturas «antes» ya existen (`movil-jugar-frogger-*.png`).
1. En `components/touch-controls.tsx`, cambiar `window.dispatchEvent` por `document.dispatchEvent` en `emit()` y actualizar su comentario. Prueba manual: con emulación táctil a 375×667, en `/juegos/snake/jugar` y `/juegos/asteroides/jugar` el mando sigue funcionando (la serpiente gira, la nave gira y dispara). En escritorio nada cambia.
2. En `lib/touch-controls.ts`, añadir la entrada `frogger` de la tabla. Prueba manual: con emulación táctil a 375×667, `/juegos/frogger/jugar` muestra el mando y el pie, y tocar ↑ quita el texto `PULSA UNA FLECHA PARA EMPEZAR` y la rana salta una fila.
3. Verificar con Playwright (contexto `hasTouch` + `isMobile`) a 360×640, 375×667, 412×915 y 667×375. Guardar `.playwright-screenshots/movil-jugar-frogger-<ancho>-despues.png` y `movil-jugar-frogger-667x375-despues.png`, revisar la consola y ejecutar `npm run lint` y `npm run build`. Prueba manual: ver criterios.

---

## Acceptance criteria

### Mapa y entrada

- [ ] `TOUCH_MAPS.frogger` tiene exactamente `left`/`right`/`up`/`down` con `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`, sin `repeat` y sin `a` ni `b`.
- [ ] `emit()` usa `document.dispatchEvent`. `git diff` no toca `lib/games/`, `lib/game-engine.ts`, `lib/games/registry.ts`, `app/globals.css` ni `public/`.
- [ ] En Frogger, con la rana en `ready`, tocar ↑ empieza la partida y la puntuación pasa de `0` a `10` (salto a la fila 12).
- [ ] Cada toque de ← → ↑ ↓ produce exactamente un salto de una celda. Mantener pulsada una flecha 1 s produce un solo salto.
- [ ] A y B tienen `aria-disabled="true"`, opacidad 0,3 y no emiten eventos (un listener de prueba en `document` no registra nada al tocarlos).
- [ ] Con un listener de prueba en `window`, tocar ← en Snake, Asteroides, Tetris y Arkanoid sigue emitiendo `keydown` con `code === "ArrowLeft"` y, al soltar, un solo `keyup`.
- [ ] En Asteroides, mantener ← + B + A a la vez gira, empuja y dispara (regresión del multitoque).

### Layout (solo móvil, emulación táctil)

- [ ] A 360×640, 375×667 y 412×915: `.av-player` tiene la clase `has-pad`. `.player-hud` y `.crt-bottom` tienen `display: none`.
- [ ] A 360×640 el canvas mide ≥ 344 px de ancho. A 375×667 mide ≥ 359 px. A 412×915 mide ≥ 396 px. En los tres, la proporción es 4:3 (±1 px).
- [ ] A 360×640 y 375×667, sin desplazar la página, el canvas completo, el mando completo y el pie son visibles a la vez (fondo del pie < `innerHeight`).
- [ ] A 667×375 la cruceta queda a la izquierda del canvas, A/B a la derecha, y canvas y pie caben en los 375 px de alto (fondo del pie ≤ 375 px desde el inicio del player).
- [ ] Cada tecla de la cruceta mide ≥ 48×48 px y A/B ≥ 56 px de diámetro en los cuatro viewports (`getBoundingClientRect`).
- [ ] El pie muestra `PAUSA`, `FIN` y `SALIR`, y ningún selector de skin (Frogger no tiene `skins`).
- [ ] `document.documentElement.scrollWidth === innerWidth` en los cuatro viewports.
- [ ] `PAUSA` muestra `EN PAUSA`, cambia a `REANUDAR` y la rana no responde al mando hasta reanudar.
- [ ] Al perder la última vida aparece el modal `FIN DEL JUEGO`. Su `input` tiene `font-size` ≥ 16 px, y tras `JUGAR DE NUEVO` el mando vuelve a mover la rana.

### Escritorio y regresiones

- [ ] Con puntero fino (contexto sin `hasTouch`), `/juegos/frogger/jugar` es igual que antes: HUD de React, marco CRT, `.touch-pad` y `.touch-footer` con `display: none`.
- [ ] En escritorio las flechas y `WASD` del teclado físico siguen moviendo la rana.

### Calidad

- [ ] Existen las capturas `movil-jugar-frogger-360-despues.png`, `-375-despues.png`, `-412-despues.png` y `-667x375-despues.png` en `.playwright-screenshots/`.
- [ ] La consola no muestra errores ni advertencias (incluida hidratación) en `/juegos/frogger/jugar` en los cuatro viewports y en escritorio.
- [ ] `npm run lint` termina sin errores ni advertencias.
- [ ] `npm run build` termina sin errores.

---

## Decisions

- **Sí:** reutilizar el mando, el pie y el layout de la SPEC 14/15 sin CSS nuevo. Basta la entrada en `TOUCH_MAPS` para activarlos, y así el mando es igual en todos los juegos (decisión cerrada en SPEC 14).
- **Sí:** despachar los eventos sintéticos sobre `document`. Llegan a los listeners de `document` y, al burbujear, a los de `window`. Es la única vía para que Frogger responda sin tocar su motor. Verificado con Playwright: `window.dispatchEvent` deja la puntuación en `0` y `document.dispatchEvent` la sube a `10`.
- **No:** cambiar el listener del motor de Frogger a `window`. Este agente no modifica motores. Además, el cambio en `emit()` vale también para futuros motores que escuchen en `document`.
- **No:** despachar en `window` y en `document` a la vez. Los motores que escuchan en `window` recibirían cada tecla dos veces (Tetris rotaría dos veces por toque).
- **No:** `repeat: true` en la cruceta. El motor ignora la autorrepetición del teclado. En táctil, la repetición encadenaría saltos cada 80 ms hacia el peligro.
- **No:** usar A o B como «SALTAR» (`ArrowUp`). La cruceta ya cubre las cuatro direcciones, y repetir ↑ en A solo añade una segunda forma de hacer lo mismo. Se sigue el patrón de Snake (A/B atenuados).
- **No:** emular `(pointer: coarse)` con `emulateMedia`. El contexto `hasTouch` + `isMobile` ya lo activa en Chromium (`matches === true` en los cuatro viewports).
- **No:** arreglar aquí el pie táctil (44 px de alto, texto de 9 px). Es común a los cinco juegos y cambiarlo reabre medidas de SPEC 14 en áreas ya `Implementado`.

---

## Risks

| Riesgo                                                                                                                                                   | Mitigación                                                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cambiar el destino de `emit()` rompe algún juego ya implementado                                                                                         | Ningún motor comprueba `isTrusted` ni `e.target === window`. Todos filtran por `tagName` y `document` no lo tiene. Un criterio repite la prueba de entrada en los cuatro juegos de la SPEC 14. |
| Un motor futuro escucha en el `canvas` u otro elemento, y no en `document`/`window`                                                                      | Los eventos en `document` no bajan a los hijos. Se anota: los motores nuevos deben escuchar en `window` o en `document` (convención a recoger en `/add-game`).                                 |
| El canvas a 344–396 px reduce las celdas de 40 px a ~17–20 px, y el HUD del canvas (18 px) a ~7,7–8,9 px: rana y textos pequeños                         | No se cambia el motor. En horizontal el canvas es aún menor (305 px). Si el usuario lo ve ilegible en su móvil real, va en una spec del motor (HUD más grande o mapa recortado).               |
| El pie táctil tiene objetivos de 44 px de alto (`PAUSA` 77×44, `FIN` 57×44 a 360 px; `FIN` 47×44 a 667×375) y texto de 9 px, por debajo de 48 px / 12 px | Heredado de SPEC 14 y común a los cinco juegos. Se propone una spec propia para el pie (no se reabre aquí).                                                                                    |
| Al implementarse `specs/skins/04-skins-frogger.md` aparecerá el selector de skin en el pie y lo estrechará                                               | Con `skins` el pie de Snake mide igual a 360 px (`Skin` 110×44) y no desborda. Se comprobará al implementar esa spec.                                                                          |
| Nav del sitio en móvil: `Iniciar Sesión` 111×45, hamburguesa 57×41, rótulos de 9–11 px; `aside.av-mobile-panel` fuera de pantalla (right = 670 a 360 px) | Área `layout`, fuera de esta spec. No causa scroll horizontal hoy (`scrollWidth === innerWidth`). Se audita con `mobile-porter layout`.                                                        |
| `(pointer: coarse)` en portátiles táctiles con teclado muestra el mando                                                                                  | Aceptado en SPEC 14. Con este cambio el teclado físico y el mando conviven en Frogger.                                                                                                         |

---

## What is **not** in this spec

- Cambios en el motor de Frogger, en el contrato `GameEngine` o en `registry.ts`.
- CSS nuevo o cambios de layout del player.
- Botones de acción en Frogger, autorrepetición o gestos sobre el canvas.
- Rediseño del pie táctil (objetivos de 44 px, texto de 9 px).
- HUD del canvas más grande.
- Selector de skin de Frogger (llega con `specs/skins/04-skins-frogger.md`).
- Nav y footer del sitio.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
