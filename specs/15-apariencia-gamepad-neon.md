# SPEC 15 — Apariencia del mando táctil igual al gamepad MK-II

> **Status:** Implementado
> **Depends on:** SPEC 14 (`specs/14-controles-tactiles-moviles.md`, mando táctil y layout móvil)
> **Date:** 2026-12-07
> **Objective:** Rediseñar el aspecto del mando táctil de `/juegos/[id]/jugar` para que sea igual al gamepad neón de `references/gamepad-assets/` (carcasa con borde doble, cruceta de teclas biseladas con gema central, botones B cian y A magenta con relieve y brillo), conservando sin cambios su comportamiento, su mapa de teclas y el layout móvil de la SPEC 14.

---

## Por qué existe esta spec

La SPEC 14 dejó un mando funcional pero plano: teclas con borde fino y glifos de texto (`◀ ▶ ▲ ▼`), A/B en diagonal con A magenta y B amarillo, y sin carcasa. El usuario aportó un diseño de referencia (`references/gamepad-assets/gamepad.html`, captura en `gamepad-neon.png`, "Gamepad MK-II") y quiere que el mando de la plataforma se vea igual.

Esta spec **sustituye solo la parte visual** de la SPEC 14 (sección "Intención visual" y las reglas CSS de `.touch-pad`, `.pad-*`). La SPEC 14 no se edita: sigue vigente en comportamiento, eventos, mapa `TOUCH_MAPS`, pie táctil, layout y criterios de entrada. Donde esta spec contradice su apartado visual, manda esta.

Diferencias entre el mando actual y la referencia:

| Aspecto             | Hoy (SPEC 14)                                                 | Referencia (`gamepad.html`)                                                          |
| ------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Carcasa             | Ninguna                                                       | Panel con degradado, borde `--line`, marco interior, textura de puntos y sombra cian |
| Teclas de cruceta   | Cuadros 56 px con borde fino y glifo de texto                 | Teclas 46–50 px con degradado, relieve inferior (`0 4px 0`) y flecha SVG             |
| Centro de cruceta   | Base circular detrás de las teclas                            | Cubo central con gema cian en rombo que pulsa                                        |
| Botones A/B         | Diagonal (B arriba-izq., A abajo-der.), A magenta, B amarillo | Fila horizontal: B cian a la izquierda, A magenta a la derecha                       |
| Aspecto de A/B      | Plano, borde de 2 px                                          | Esfera con brillo especular, relieve inferior, resplandor exterior y letra con glow  |
| Respuesta al pulsar | Iluminado y 1 px hacia abajo                                  | Se hunde 3–4 px, se ilumina y (A/B) se reduce un 3 %                                 |
| Rótulo por juego    | Bajo A y B                                                    | No existe; se conserva el de la SPEC 14                                              |

---

## Scope

**In:**

- `components/touch-controls.tsx`: cambia el marcado para reproducir el de la referencia: flechas SVG en lugar de glifos de texto, cubo central con gema (`.pad-hub`), y la letra de A/B dentro del botón. No cambia ninguna lógica (eventos, `press`/`release`, referencias por tecla, `releaseAll`, props).
- `app/globals.css`: reescribe los estilos del mando (`.touch-pad`, `.pad-*`) dentro de `@media (pointer: coarse)` con el acabado de la referencia, en vertical y en horizontal. Fuera de ese media sigue `display: none`.
- Carcasa: en vertical una única carcasa bajo el canvas que contiene cruceta y botones; en horizontal, una placa con el mismo acabado a cada lado del canvas (una para la cruceta, otra para A/B).
- Botones: B cian a la izquierda y A magenta a la derecha, en fila, con la letra dentro y el rótulo del juego (`DISPARO`, `ROTAR`…) debajo de cada botón de acción.
- Gema central con animación de pulso suave (`pulse-led`), desactivada con `prefers-reduced-motion: reduce`.
- Tamaños de la versión móvil de la referencia, ajustados para cumplir el mínimo táctil de la SPEC 14 (ver Decisions).
- Verificación visual con Playwright contra `gamepad-neon.png`.

**Out of scope (para specs futuras):**

- Mostrar el mando en escritorio: sigue oculto con puntero fino (SPEC 14).
- Resaltar el mando al pulsar teclas físicas (`keydown` del teclado): el mando no es visible en escritorio, así que no tiene efecto.
- Anillo punteado alrededor de A/B (`.ab-ring`) y estado `:hover`: en táctil no existe el hover y el usuario descartó el anillo.
- Cambios de comportamiento: eventos, autorrepetición, multitoque, mapa `TOUCH_MAPS`, `releaseAll` y accesibilidad por teclado no se tocan.
- El pie táctil (`.touch-footer`), el selector de skin y el resto del layout móvil de la SPEC 14.
- Copiar `gamepad.html` al proyecto o cargar sus fuentes: `--pixel` (Press Start 2P) y `--mono` (JetBrains Mono) ya existen en `app/globals.css`.
- Mandos con otra forma por juego o skins del mando (`clasico`/`neon`/`retro`): el mando es único y neón.
- Tests automatizados (no hay test runner).

---

## Data model

Esta feature no introduce datos nuevos ni cambia `lib/touch-controls.ts` (`PadControl`, `PadBinding`, `TouchMap`, `TOUCH_MAPS`). Solo cambia marcado y estilos.

### Marcado nuevo de `components/touch-controls.tsx`

```tsx
<div className="touch-pad" role="group" aria-label="Mando táctil">
  <div className="pad-dpad">
    {/* up, right, down, left: cada <button> con <svg className="pad-arrow" viewBox="0 0 24 24" aria-hidden="true"> */}
    <div className="pad-hub" aria-hidden="true">
      <span className="pad-hub-gem" />
    </div>
  </div>
  <div className="pad-actions">
    {/* b y a: <div className="pad-action pad-action-{b|a}"> <button> <span className="pad-letter">B|A</span> </button> <span className="pad-label">…</span> </div> */}
  </div>
</div>
```

- Las flechas son los triángulos de la referencia, con `fill="currentColor"`:
  `up` `M12 4 L20 16 L4 16 Z` · `right` `M8 4 L20 12 L8 20 Z` · `down` `M4 8 L20 8 L12 20 Z` · `left` `M16 4 L16 20 L4 12 Z`.
- El orden del DOM de la cruceta es `up, right, down, left` (el de la referencia) y la posición la fija la rejilla por `grid-area`, igual que hoy. El orden de tabulación no cambia respecto a un orden lógico: se mantiene el de hoy (`up, left, right, down`) usando `grid-area` y no el orden del DOM de la referencia.
- Los `aria-label` de las teclas y de A/B no cambian (SPEC 14). Las flechas, la gema y la letra visible son `aria-hidden="true"`.
- Los controles sin entrada en el mapa conservan `aria-disabled="true"`.

### Tokens de color

La referencia usa superficies oscuras que no existen como token. Se declaran como variables **locales a `.touch-pad`** (no se tocan `:root` ni `@theme`), y el resto sale de tokens existentes:

| Variable local    | Valor                                 | Uso                                  |
| ----------------- | ------------------------------------- | ------------------------------------ |
| `--pad-shell-top` | `#1c1c28`                             | Degradado de la carcasa (arriba)     |
| `--pad-shell-bot` | `#0c0c14`                             | Degradado de la carcasa (abajo)      |
| `--pad-key-top`   | `#1a1a25`                             | Degradado de teclas (arriba)         |
| `--pad-key-bot`   | `#0a0a12`                             | Degradado de teclas (abajo)          |
| `--pad-edge`      | `#050507`                             | Relieve inferior de teclas y botones |
| `--pad-hub-top`   | `#181822` / `--pad-hub-bot` `#08080d` | Cubo central                         |

Cian, magenta, `--ink-dim` y `--line` salen de los tokens de la plataforma. `--yellow` deja de usarse en el mando.

---

## Implementation plan

0. Antes de escribir código, releer `components/touch-controls.tsx` y las reglas `.touch-pad`, `.pad-*` y la media query horizontal de `app/globals.css` (≈ líneas 720–972), y abrir `references/gamepad-assets/gamepad.html` en el navegador como referencia. Tomar capturas de partida con Playwright emulando móvil táctil: `.playwright-screenshots/gamepad-antes-375.png` y `gamepad-antes-667x375.png`. Prueba manual: ninguna (lectura y capturas).
1. En `components/touch-controls.tsx`, sustituir `GLYPHS` por flechas SVG, añadir `.pad-hub` con `.pad-hub-gem` a la cruceta y envolver la letra de A/B en `.pad-letter`. No tocar `press`, `release`, `releaseAll` ni los manejadores de puntero. Prueba manual: `npm run lint` sin errores; en emulación móvil los botones siguen emitiendo `keydown`/`keyup` como antes.
2. En `app/globals.css`, reescribir los estilos del mando en vertical: carcasa (degradado, borde, marco interior con `::before`, textura de puntos con `::after`, sombra), teclas de la cruceta con relieve, cubo y gema (`@keyframes pulse-led`, con `prefers-reduced-motion`), botones A/B con esfera, brillo y letra con glow, rótulos y estados `:active`/`.is-pressed`, `[aria-disabled="true"]` y `:focus-visible`. Prueba manual: a 375×667 el mando se parece a `gamepad-neon.png`; en escritorio no cambia nada.
3. Ajustar el layout horizontal: la carcasa pasa a dos placas (cruceta y A/B) con el mismo acabado, a cada lado del canvas, manteniendo la rejilla de 3 columnas de la SPEC 14. Prueba manual: a 667×375 cruceta, canvas y A/B visibles a la vez, con placas.
4. Jugar con el mando en los cuatro juegos (emulación y, si es posible, el móvil real) comprobando que la respuesta visual al pulsar no retrasa ni oculta el canvas y que los controles atenuados (A/B en Snake y Arkanoid, ↑ y ↓ en Arkanoid) se leen como inactivos. Prueba manual: ver criterios de apariencia.
5. Verificar con Playwright (375×667, 412×915 y 667×375, con `hasTouch` e `isMobile`), guardar capturas `.playwright-screenshots/gamepad-<id>-375.png` y `gamepad-<id>-667x375.png`, medir con `getBoundingClientRect`, revisar la consola, y ejecutar `npm run lint` y `npm run build`.

---

## Acceptance criteria

### Apariencia (comparada con `references/gamepad-assets/gamepad-neon.png`)

- [ ] A 375×667 en vertical, el mando tiene una carcasa con degradado oscuro, borde `--line`, marco interior y sombra cian, y contiene cruceta (izquierda) y A/B (derecha).
- [ ] Las cuatro teclas tienen degradado, esquinas redondeadas y relieve inferior visible; las flechas son triángulos SVG en `--ink-dim`, sin glifos de texto (`◀ ▶ ▲ ▼`) en el DOM.
- [ ] El centro de la cruceta es un cubo con una gema cian en rombo que pulsa; con `prefers-reduced-motion: reduce` no se anima.
- [ ] B está a la izquierda de A, ambos a la misma altura (fila horizontal, sin diagonal); B es cian y A magenta; la letra va dentro del botón en `--pixel` con resplandor.
- [ ] El rótulo del juego (`DISPARO`, `EMPUJE`, `ROTAR`, `CAER`) sigue visible bajo A y B en Asteroides y Tetris.
- [ ] El mando no usa `--yellow` ni glifos de texto; ningún color nuevo se añade a `:root` ni a `@theme` (las superficies oscuras son variables locales `--pad-*`).
- [ ] Al pulsar una tecla de la cruceta se ilumina en cian, se hunde 3 px y su flecha brilla; al pulsar A o B se hunde 4 px, se reduce un 3 % y su resplandor aumenta; al soltar vuelven a su estado.
- [ ] Un control sin función (A/B en Snake y Arkanoid, ↑ y ↓ en Arkanoid) se ve atenuado, sin resplandor ni respuesta al pulsar, y conserva `aria-disabled="true"`.
- [ ] El estado `:focus-visible` muestra un anillo de 2 px `--cyan` en cada botón.

### Layout y medidas

- [ ] A 375×667 en vertical, sin desplazar la página, el canvas completo, el mando completo y el pie son visibles a la vez; no hay scroll horizontal.
- [ ] A 375 px el mando mide ≤ 200 px de alto y su ancho no supera el del canvas (359 px).
- [ ] Cada tecla de la cruceta mide ≥ 48×48 px y A/B ≥ 56 px de diámetro (`getBoundingClientRect`), y la separación entre objetivos es ≥ 8 px.
- [ ] A 412×915 en vertical, el mando mantiene el aspecto y no se estira más allá del ancho del canvas.
- [ ] A 667×375 en horizontal, la cruceta queda a la izquierda sobre su placa, el canvas al centro y A/B a la derecha sobre su placa, todos con el acabado de la carcasa; canvas, mando y pie caben a la vez tras desplazar el nav fuera de vista y el canvas conserva 4:3.
- [ ] En escritorio (puntero fino), `.touch-pad` y `.touch-footer` siguen con `display: none` y la página es idéntica a antes.

### Comportamiento (sin regresiones de SPEC 14)

- [ ] `git diff` no toca `lib/touch-controls.ts`, `lib/games/`, `lib/game-engine.ts`, `components/game-player.tsx` ni `public/`.
- [ ] En `components/touch-controls.tsx` solo cambia el marcado de `renderButton` y la cruceta; las funciones `press`, `release`, `releaseAll` y los efectos no se modifican.
- [ ] Con un listener de prueba en `window`, tocar ← emite `keydown` con `code === "ArrowLeft"` y soltar emite exactamente un `keyup`; el multitoque, la autorrepetición de Tetris y el recuento de `ArrowUp` compartido en Asteroides siguen funcionando.
- [ ] Mantener pulsado un botón más de un segundo no abre el menú contextual ni selecciona texto, y el efecto visual no impide el movimiento (no hay `transition` en `transform` mayor de 80 ms).
- [ ] Los cuatro juegos se juegan con el mando igual que antes de esta spec.

### Calidad

- [ ] Existen las capturas `gamepad-<id>-375.png` y `gamepad-<id>-667x375.png` de los cuatro juegos en `.playwright-screenshots/`, y la de 375 px se parece visualmente a `gamepad-neon.png`.
- [ ] La consola no muestra errores ni advertencias de hidratación en las cuatro rutas de jugar, en móvil y en escritorio.
- [x] Contraste ≥ 3:1 de las flechas y del borde de A/B contra su fondo, y ≥ 4.5:1 del rótulo `--pixel` (`--ink-dim` sobre la carcasa); si `--ink-dim` no alcanza, se sube a `--ink`. Medido: flechas 5.5–6.3:1, borde de A/B 5.1–14.4:1, rótulo 5.4–6.2:1. El borde y el relleno de las teclas de la cruceta quedan fuera de este criterio (ver Decisions).
- [ ] `npm run lint` termina sin errores ni advertencias.
- [ ] `npm run build` termina sin errores.

---

## Decisions

- **Sí:** reproducir el aspecto de `gamepad.html` (carcasa, teclas biseladas, gema, esferas A/B) en el mando de la SPEC 14. Decisión del usuario.
- **Sí:** conservar el rótulo de cada juego bajo A y B. La referencia solo muestra letras, pero la SPEC 14 decidió que el mando es igual en todos los juegos y lo que cambia es lo que dice cada botón. Decisión del usuario.
- **Sí:** B cian a la izquierda y A magenta a la derecha, en fila. Es la disposición de la referencia; se abandona la diagonal y el amarillo de la SPEC 14. Decisión del usuario.
- **Sí:** una carcasa en vertical y dos placas en horizontal. En horizontal el mando se parte a los lados del canvas y una única carcasa no cabe sin tapar el juego. Decisión del usuario.
- **Sí:** tamaños de la versión móvil de la referencia (cruceta ~144–150 px, botones de 64 px), subiendo las teclas de la cruceta de 46 a **48 px** para no romper el mínimo táctil de la SPEC 14, que no se negocia. Si el mando excede 200 px de alto en 375×667, se reduce relleno y separación antes que el tamaño de las teclas o el canvas.
- **Sí:** solo la gema central con animación de pulso. Rompe la regla "sin animaciones propias" de la SPEC 14 para este único elemento, con `prefers-reduced-motion` como salida. Decisión del usuario.
- **No:** anillo punteado de A/B, `:hover` y resaltado por teclado físico. No aplican en táctil o en el mando oculto de escritorio. Decisión del usuario.
- **No:** mostrar el mando en escritorio. La SPEC 14 lo restringe a `(pointer: coarse)` y esta spec no reabre esa decisión.
- **Sí:** mantener el borde y el relleno de las teclas de la cruceta tal como en la referencia (borde blanco al 5 %), aunque su contraste contra la carcasa (1.1–1.3:1) no llegue a 3:1. La tecla se identifica por el relieve inferior, la sombra y la flecha (≥ 5.5:1), y subir el borde la alejaría de `gamepad-neon.png`. El criterio de contraste de bordes se aplica solo a A/B. Decisión del usuario, tomada en el Paso 5.
- **Sí:** separación de **8 px** (`--pad-gap`) entre las teclas de la cruceta, en lugar de los 3 px de la tabla de Riesgos, para cumplir el criterio de separación ≥ 8 px entre objetivos. El mando mide 186 px de alto en 375×667 (límite 200).
- **Sí:** variables `--pad-*` locales a `.touch-pad` para las superficies oscuras de la referencia, en lugar de nuevos tokens globales. El mando es el único consumidor y así `:root` no cambia.
- **Sí:** respuesta al pulsar con `.is-pressed` (estado de React ya existente) además de `:active`, para que el efecto siga el puntero capturado incluso si el dedo se desliza fuera del botón.
- **No:** editar la SPEC 14 (ya `Implementado`). Esta spec la complementa y lo visual contradictorio se resuelve aquí.
- **No:** copiar `gamepad.html` ni su JavaScript. El comportamiento del mando ya existe y es mejor (eventos sintéticos, multitoque, `releaseAll`); solo se toma su CSS y su marcado.

---

## Risks

| Riesgo                                                                                              | Mitigación                                                                                                                                        |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| La carcasa con relleno (~190 px en la referencia) rompe el criterio de 375×667 sin scroll           | Relleno de carcasa y del cuerpo reducidos en móvil; criterio de ≤ 200 px; se recorta relleno antes que teclas (≥ 48 px) o canvas.                 |
| Teclas de 48 px con gap de 3 px superan la caja de 144 px de la referencia                          | La caja de la cruceta se calcula como 3×48 + 2×gap (≈ 150 px) en lugar de copiar los 144 px.                                                      |
| En horizontal, dos placas más relleno restan ancho al canvas en 667 px                              | El ancho del canvas ya se limita por alto (`100dvh`); si faltan píxeles, se reduce el relleno de las placas, no el mando.                         |
| `.touch-pad` es `display: contents` en horizontal, así que no puede pintar la carcasa en ese layout | El acabado de placa se aplica directamente a `.pad-dpad` y `.pad-actions` en horizontal, con las mismas variables `--pad-*`.                      |
| `box-shadow` con `0 4px 0` y brillos en seis botones penaliza gama baja al redibujar                | Solo se animan `transform` y `box-shadow` del botón pulsado; la gema anima `opacity`/`transform`. Se comprueba fluidez en el móvil real.          |
| Resplandor magenta/cian de A y B no cumple contraste de letra sobre el degradado                    | La letra es blanca sobre un fondo de botón oscuro (`--ab-deep`); el criterio de contraste lo verifica y se oscurece el centro del botón si falla. |
| Cambiar el orden del DOM de la cruceta respecto a la referencia altera el orden de tabulación       | Se mantiene el orden actual (`up, left, right, down`) con `grid-area`.                                                                            |
| La textura de puntos (`::after` con `radial-gradient`) intercepta toques                            | `pointer-events: none` en `::before` y `::after`, como en la referencia.                                                                          |

---

## What is **not** in this spec

- Mostrar el mando en escritorio ni resaltarlo con el teclado físico.
- Anillo punteado y `:hover` en A/B.
- Cambios de comportamiento, eventos o mapa de teclas del mando.
- Cambios en el pie táctil, el selector de skin o el layout del player.
- Skins del mando o mandos distintos por juego.
- Cambios en los motores, el contrato `GameEngine` o `registry.ts`.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
