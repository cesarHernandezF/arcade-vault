# SPEC SKINS 05 — Skins de Tetris (clásico, neón y retro)

> **Status:** Implementado
> **Depends on:** `specs/10-skins-sistema.md` (SPEC SKINS 00), `specs/07-tetris-juego.md` (SPEC 07, motor de Tetris)
> **Date:** 2026-12-14
> **Objective:** Dar a Tetris las skins `clasico` (el aspecto actual sin cambios), `neon` (tubos de neón con glow sobre los tokens de la plataforma) y `retro` (monitor de fósforo violeta y rosa de 5 colores con scanlines), con el selector de skin en la barra del HUD de `/juegos/tetris/jugar` y contraste WCAG verificado sobre fondo oscuro.

---

## Por qué existe esta spec

Tetris es el único juego de la plataforma que todavía no tiene skins. En `/juegos/tetris/jugar`, la barra superior del HUD (Jugador, Puntuación, Vidas, Nivel, Lines y los botones PAUSA, FIN y SALIR) no muestra el desplegable `Skin` que sí tienen Asteroides, Snake, Arkanoid y Frogger. El motivo es que `GAME_META.tetris` (`lib/games/registry.ts:13`) es `{ initialLives: 1, lines: true }`, sin `skins: true`. Además, el motor no acepta `options` ni implementa `setSkin`.

El sistema base (`specs/10-skins-sistema.md`) ya está `Implementado`: `lib/game-skins.ts`, el tercer parámetro `options?` de `CreateEngine`, `setSkin?` en `GameEngine`, la prop `skin` de `GameCanvas` y el selector con `localStorage` (`av-skin:<id>`) de `GamePlayer`. Esta spec no los toca. Solo saca los colores escritos a mano del motor a una paleta con nombre (`lib/games/tetris/skins.ts`), implementa `options.skin` y `setSkin` en el motor, y activa `skins: true` en el registro.

El selector aparece donde lo pide el usuario sin tocar `components/game-player.tsx`: en el JSX, el bloque `{meta.skins && …}` va justo después del stat `Lines` y antes de `.hud-actions`. Con `skins: true`, el desplegable queda entre `Lines` y los botones PAUSA, FIN y SALIR. Tetris también tiene mando táctil (`TOUCH_MAPS.tetris`), así que aparece además el selector `skin-select-touch` del pie táctil.

Intención visual de cada skin (diseñadas con la guía de `/frontend-design`):

- **`clasico`**: el original sin tocar un píxel. Fondo negro, tablero `#0f0f17` con rejilla tenue, piezas en tonos pastel (cian, amarillo, morado, verde, rojo, azul pálido, naranja y la tuerca gris).
- **`neon`**: "letreros de neón apilados". Cada pieza es un tubo encendido con halo de su color: los cuatro tokens de la plataforma (cian I, amarillo O, verde S, magenta Z) más tres tonos propios de Tetris (violeta T, azul eléctrico J, naranja L) y la tuerca en `--ink-dim`, como metal frío. La caja NEXT lleva un marco magenta encendido: magenta es el color de Tetris en `games` y en `cover-tetris`. El texto del panel no tiene halo, para que se lea nítido.
- **`retro`**: un monitor de **fósforo dual violeta y rosa**, con 5 colores: fondo, tablero, fósforo violeta, fósforo rosa y fósforo pálido. Las piezas usan solo tres tonos, repartidos para que las parejas espejo (S/Z, J/L) nunca compartan tono. Sin glow y con scanlines. Es un estilo genérico de pantalla de fósforo y no imita ninguna máquina comercial. El fósforo violeta y rosa no se ha usado en otro juego (ámbar en Asteroides, verde en Snake, blanco-azulado en Arkanoid, aguamarina en Frogger) y conserva el magenta de Tetris.

### Inventario de colores escritos a mano

| #   | Archivo y línea                              | Valor actual             | Uso                                                                             |
| --- | -------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------- |
| 1   | `lib/games/tetris/constants.ts:16`           | `#4dd0e1`                | Pieza I (`COLORS[1]`, usada en `drawBlock`, `engine.ts:184`)                    |
| 2   | `lib/games/tetris/constants.ts:17`           | `#ffd54f`                | Pieza O (`COLORS[2]`)                                                           |
| 3   | `lib/games/tetris/constants.ts:18`           | `#ba68c8`                | Pieza T (`COLORS[3]`)                                                           |
| 4   | `lib/games/tetris/constants.ts:19`           | `#81c784`                | Pieza S (`COLORS[4]`)                                                           |
| 5   | `lib/games/tetris/constants.ts:20`           | `#e57373`                | Pieza Z (`COLORS[5]`)                                                           |
| 6   | `lib/games/tetris/constants.ts:21`           | `#90caf9`                | Pieza J (`COLORS[6]`)                                                           |
| 7   | `lib/games/tetris/constants.ts:22`           | `#ffb74d`                | Pieza L (`COLORS[7]`)                                                           |
| 8   | `lib/games/tetris/constants.ts:23`           | `#9e9e9e`                | Pieza N, la tuerca (`COLORS[8]`)                                                |
| 9   | `lib/games/tetris/constants.ts:68`           | `0.2` (`GHOST_ALPHA`)    | Opacidad de la pieza fantasma (`engine.ts:219`)                                 |
| 10  | `lib/games/tetris/constants.ts:70`           | `#22222e` (`GRID_COLOR`) | Rejilla del tablero (`engine.ts:193`) y borde de la caja NEXT (`engine.ts:253`) |
| 11  | `lib/games/tetris/constants.ts:71`           | `#0f0f17` (`BOARD_BG`)   | Fondo del tablero (`engine.ts:191`) y de la caja NEXT (`engine.ts:251`)         |
| 12  | `lib/games/tetris/engine.ts:186`             | `rgba(255,255,255,0.12)` | Brillo superior de 4 px de cada bloque (`drawBlock`)                            |
| 13  | `lib/games/tetris/engine.ts:232, :248, :267` | `rgba(255,255,255,0.55)` | Etiquetas `SCORE`, `LINES`, `LEVEL` (`drawStat`), `NEXT` y `CONTROLES`          |
| 14  | `lib/games/tetris/engine.ts:235`             | `#fff`                   | Valores de SCORE, LINES y LEVEL (`drawStat`)                                    |
| 15  | `lib/games/tetris/engine.ts:270`             | `rgba(255,255,255,0.8)`  | Lista de controles (`drawRightPanel`)                                           |
| 16  | `lib/games/tetris/engine.ts:275`             | `rgba(0,0,0,0.72)`       | Velo de `GAME OVER` sobre el tablero (`drawOverlay`)                            |
| 17  | `lib/games/tetris/engine.ts:278`             | `#fff`                   | Título `GAME OVER`                                                              |
| 18  | `lib/games/tetris/engine.ts:282`             | `rgba(255,255,255,0.8)`  | Línea `PUNTAJE: <n>`                                                            |
| 19  | `lib/games/tetris/engine.ts:285`             | `rgba(255,255,255,0.65)` | Línea `ENTER PARA REINICIAR`                                                    |
| 20  | `lib/games/tetris/engine.ts:290`             | `#000`                   | Fondo del canvas (`draw`)                                                       |

`board.ts` no tiene colores. `public/games/tetris/` no existe: no hay sprites que teñir. El `#9e9e9e` de `cover-tetris` en `app/globals.css` es de la portada y no entra en esta spec.

---

## Scope

**In:**

- Nuevo archivo `lib/games/tetris/skins.ts` con la interfaz `TetrisSkin` y el `SkinSet` `TETRIS_SKINS` (`clasico`, `neon`, `retro`).
- Quitar de `lib/games/tetris/constants.ts` `COLORS` (líneas 14–24), `GHOST_ALPHA` (68), `GRID_COLOR` (70), `BOARD_BG` (71) y el comentario de la línea 69. Sus valores pasan a `TETRIS_SKINS.clasico`.
- Sustituir los 20 usos del inventario por tokens de la skin actual en `lib/games/tetris/engine.ts`.
- Dibujo de bloques agrupado por tipo de pieza (un `path` y un `fill` por color) para que el glow cueste una sombra por color y no una por celda.
- `createEngine(canvas, events, options?)`: resuelve la skin inicial desde `options.skin` e implementa `setSkin(skin)` en caliente.
- Glow (`shadowBlur`) en `neon` y scanlines (`drawScanlines`) en `retro`, según `skin.effects`.
- `GAME_META.tetris` pasa a `{ initialLives: 1, lines: true, skins: true }` en `lib/games/registry.ts`. Con eso aparece el desplegable `Skin` en la barra del HUD, entre `Lines` y los botones PAUSA, FIN y SALIR, y en el pie táctil.
- Verificación con Playwright de las tres skins a 1280 px.

**Out of scope (para specs futuras):**

- El sistema base (tipos, contrato, selector, `localStorage`, estilos de `.skin-select`): es `specs/10-skins-sistema.md` y no se modifica.
- Cambios en `components/game-player.tsx`, `components/game-canvas.tsx` o `app/globals.css`. El selector ya se coloca tras `Lines` por el orden del JSX.
- Corregir los contrastes heredados de `clasico` (ver "Contraste"): `clasico` no cambia por regla del sistema.
- Cambiar formas, tamaños, tipografía, textos o la maquetación del tablero y de los paneles.
- Añadir elementos nuevos: borde del tablero, patrones o glifos por tipo de pieza, contorno de la pieza fantasma, paneles detrás de los textos.
- Caché offscreen de bloques con glow (solo si la verificación detecta tirones; ver Risks).
- Cambiar la jugabilidad, la puntuación, la velocidad o las 8 piezas.
- Efectos extra de CRT: persistencia de fósforo, curvatura, ruido o parpadeo.
- Sonido.
- Tests automatizados (el proyecto no tiene test runner).

---

## Data model

### `lib/games/tetris/skins.ts` (nuevo)

```ts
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
  clasico: {/* tabla de paletas */},
  neon: {/* ... */},
  retro: {/* ... */},
} as const satisfies SkinSet<TetrisSkin>;
```

Los tokens base de `GameSkin` se usan así en Tetris: `bg` = fondo del canvas, `fg` = valores de SCORE, LINES y LEVEL, `accent` = borde de la caja NEXT, `hud` = sin uso propio (igual a `controls`, lo exige la interfaz), `hudDim` = etiquetas `SCORE`, `LINES`, `LEVEL`, `NEXT` y `CONTROLES`, `danger` = color del halo del título `GAME OVER` (solo se ve con `effects.glow > 0`).

Decisión de nombres: `hud` y `controls` tienen el mismo valor en las tres skins. Se mantiene `controls` como token propio porque deja claro en el motor qué texto pinta, y `hud` queda solo por el contrato de `GameSkin`.

### Paletas (hex concretos)

| Token                  | `clasico`                | `neon`                  | `retro`                  |
| ---------------------- | ------------------------ | ----------------------- | ------------------------ |
| `bg` (canvas)          | `#000000`                | `#0a0a0f`               | `#0b0710`                |
| `boardBg`              | `#0f0f17`                | `#0f0f18`               | `#140c1c`                |
| `grid`                 | `#22222e`                | `#1c1a2b`               | `rgba(138,92,255,0.18)`  |
| `pieces[0]` I          | `#4dd0e1`                | `#00f5ff`               | `#ff5c9d`                |
| `pieces[1]` O          | `#ffd54f`                | `#f5ff00`               | `#ffe0ef`                |
| `pieces[2]` T          | `#ba68c8`                | `#b14dff`               | `#8a5cff`                |
| `pieces[3]` S          | `#81c784`                | `#00ff88`               | `#ff5c9d`                |
| `pieces[4]` Z          | `#e57373`                | `#ff006e`               | `#8a5cff`                |
| `pieces[5]` J          | `#90caf9`                | `#4d7cff`               | `#8a5cff`                |
| `pieces[6]` L          | `#ffb74d`                | `#ff8a1f`               | `#ff5c9d`                |
| `pieces[7]` N (tuerca) | `#9e9e9e`                | `#8a8fb5`               | `#ffe0ef`                |
| `highlight`            | `rgba(255,255,255,0.12)` | `rgba(255,255,255,0.2)` | `rgba(255,224,239,0.16)` |
| `ghostAlpha`           | `0.2`                    | `0.3`                   | `0.3`                    |
| `accent` (borde NEXT)  | `#22222e`                | `#ff006e`               | `#8a5cff`                |
| `hudDim` (etiquetas)   | `rgba(255,255,255,0.55)` | `#8a8fb5`               | `#ff5c9d`                |
| `fg` (valores)         | `#ffffff`                | `#00f5ff`               | `#ffe0ef`                |
| `controls` y `hud`     | `rgba(255,255,255,0.8)`  | `#e6e9ff`               | `#ff5c9d`                |
| `overlay`              | `rgba(0,0,0,0.72)`       | `rgba(10,10,15,0.9)`    | `rgba(11,7,16,0.92)`     |
| `title`                | `#ffffff`                | `#e6e9ff`               | `#ffe0ef`                |
| `danger` (halo título) | `#ffffff`                | `#ff006e`               | `#ffe0ef`                |
| `restartHint`          | `rgba(255,255,255,0.65)` | `#8a8fb5`               | `#ff5c9d`                |
| `effects.glow`         | `0`                      | `12`                    | `0`                      |
| `effects.scanlines`    | `false`                  | `false`                 | `true`                   |

Origen de los valores:

- `clasico`: los valores actuales del motor (`#fff` = `#ffffff`, `#000` = `#000000`). Los `rgba` se copian con el mismo texto. `danger` no tiene efecto visible porque `glow` es `0`.
- `neon`: `--bg` `#0a0a0f`, `--bg-2` `#0f0f18`, `--cyan` `#00f5ff`, `--yellow` `#f5ff00`, `--green` `#00ff88`, `--magenta` `#ff006e`, `--ink` `#e6e9ff` e `--ink-dim` `#8a8fb5` de `app/globals.css`. Propios de Tetris: violeta `#b14dff` (T, el morado del original llevado a neón), azul eléctrico `#4d7cff` (J, el azul pálido del original), naranja `#ff8a1f` (L) y rejilla `#1c1a2b` (rejilla del original con tinte violeta). La tuerca usa `--ink-dim`: sigue siendo "la pieza de metal". El velo es `--bg` al 90 %, como en Snake y Frogger.
- `retro`: 5 colores de fósforo dual. Fondo `#0b0710` (tubo apagado), tablero `#140c1c`, fósforo violeta `#8a5cff` (T, Z, J y borde NEXT), fósforo rosa `#ff5c9d` (I, S, L, etiquetas, controles, `PUNTAJE` y `ENTER…`) y fósforo pálido `#ffe0ef` (O, la tuerca, valores y título). La rejilla y el brillo son mezclas por alfa de esos colores. El velo es el fondo al 92 %.

### Mapeo color escrito a mano → token

| #   | Archivo y línea             | Valor actual             | Token de la skin                                                         |
| --- | --------------------------- | ------------------------ | ------------------------------------------------------------------------ |
| 1–8 | `constants.ts:16–23`        | `COLORS[1..8]`           | `pieces[type - 1]` en `drawBlock` (`engine.ts:184`); `COLORS` se elimina |
| 9   | `constants.ts:68`           | `0.2`                    | `ghostAlpha` (`engine.ts:219`); `GHOST_ALPHA` se elimina                 |
| 10  | `constants.ts:70`           | `#22222e`                | `grid` en `engine.ts:193`; `accent` en `engine.ts:253`                   |
| 11  | `constants.ts:71`           | `#0f0f17`                | `boardBg` en `engine.ts:191` y `:251`                                    |
| 12  | `engine.ts:186`             | `rgba(255,255,255,0.12)` | `highlight`                                                              |
| 13  | `engine.ts:232, :248, :267` | `rgba(255,255,255,0.55)` | `hudDim`                                                                 |
| 14  | `engine.ts:235`             | `#fff`                   | `fg`                                                                     |
| 15  | `engine.ts:270`             | `rgba(255,255,255,0.8)`  | `controls`                                                               |
| 16  | `engine.ts:275`             | `rgba(0,0,0,0.72)`       | `overlay`                                                                |
| 17  | `engine.ts:278`             | `#fff`                   | `title` (con halo `danger` si hay glow)                                  |
| 18  | `engine.ts:282`             | `rgba(255,255,255,0.8)`  | `controls`                                                               |
| 19  | `engine.ts:285`             | `rgba(255,255,255,0.65)` | `restartHint`                                                            |
| 20  | `engine.ts:290`             | `#000`                   | `bg`                                                                     |

La rejilla y el borde de NEXT comparten `#22222e` en `clasico`, pero son tokens distintos (`grid` y `accent`): en `neon` el borde de NEXT es magenta y la rejilla casi no se ve.

### Sprites

Tetris no tiene sprites: todo se dibuja con `fillRect` (SPEC 07). No hay que elegir entre tinte, sprite sheet alternativo o formas. Las tres skins cambian solo colores, opacidad del fantasma y efectos sobre los mismos bloques.

### Efectos

- **Bloques agrupados por color:** `drawBoard` y `drawRightPanel` recorren las celdas y las agrupan por tipo. Por cada tipo presente hacen `beginPath()`, un `rect(x + 1, y + 1, size - 2, size - 2)` por celda y un único `fill()`. Después trazan todos los brillos superiores (`rect(x + 1, y + 1, size - 2, 4)`) en un solo `path` sin glow. El orden de capas no cambia: tablero fijado → fantasma → pieza actual. La caja NEXT se dibuja igual. Las celdas no se solapan, así que en `clasico` el resultado es idéntico.
- **Glow (`effects.glow > 0`, solo `neon`):** `ctx.shadowBlur = skin.effects.glow` y `ctx.shadowColor` según el elemento:
  - Bloques fijados y pieza actual → el color de su tipo, solo en el `fill` del relleno.
  - Pieza de la caja NEXT → el color de su tipo.
  - Borde de la caja NEXT → `accent`.
  - Título `GAME OVER` → `danger`.
- **Sin glow:** fondo del canvas, tablero, rejilla, brillos superiores, pieza fantasma, etiquetas, valores, lista de controles, `PUNTAJE` y `ENTER PARA REINICIAR`. Cada dibujo con glow va entre `save()`/`restore()`.
- **Fantasma:** `globalAlpha = skin.ghostAlpha` para su relleno y su brillo, como hoy. Vuelve a `1` antes de dibujar la pieza actual.
- **Scanlines (`effects.scanlines`, solo `retro`):** `drawScanlines(ctx, W, H)` de `lib/game-skins.ts`, como última instrucción de `draw()`, después de los paneles y del overlay.
- `clasico` no tiene glow ni scanlines.

### Motor

- `createEngine(canvas, events, options?)` guarda en el closure `let skin: TetrisSkin = TETRIS_SKINS[isSkinId(options?.skin) ? options.skin : DEFAULT_SKIN]`.
- `setSkin(id)`: si `isSkinId(id)`, cambia `skin` y, si `paused`, llama a `draw()`. Con el bucle en marcha (`playing` o `gameover`, que sigue dibujando) el siguiente frame ya usa la skin nueva. No toca el tablero, la pieza, la puntuación ni emite eventos.
- `drawBlock` (o su sustituto agrupado), `drawBoard`, `drawStat`, `drawRightPanel`, `drawOverlay` y `draw` leen la skin del closure.
- `restart()`, `initGame()`, el reinicio con `Enter` y `endGame()` no cambian la skin.
- El `onKeyDown` del motor ya ignora los eventos cuyo `target` es `SELECT` (`IGNORED_TARGETS`, `engine.ts:36`). Las flechas sobre el desplegable no mueven piezas.

### Registro

```ts
export const GAME_META: Record<string, Partial<GameMeta>> = {
  // ...
  tetris: { initialLives: 1, lines: true, skins: true },
  // ...
};
```

### Contraste WCAG (modo oscuro)

Ratios calculadas con la fórmula WCAG 2.x: luminancia relativa `L = 0.2126 R + 0.7152 G + 0.0722 B` sobre canales linealizados (`c ≤ 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055)^2.4`), y ratio `(L1 + 0.05) / (L2 + 0.05)`. Los colores con alfa se componen en sRGB contra lo que tienen debajo. Límite de fondo: `#1a1a24` tiene `L = 0.0109`.

El "peor caso" de los textos del overlay es la celda más clara que puede quedar bajo el velo: la pieza O en `clasico` (`#ffd54f`) y en `neon` (`#f5ff00`), y el fósforo pálido en `retro` (`#ffe0ef`). En `retro` se añade la fila de scanline (texto y fondo × 0,85).

Elementos exentos del mínimo de 3:1 en las tres skins, por decisión (ver Decisions):

- **Rejilla:** es textura de fondo. No separa estados ni tipos; la posición de cada celda la marcan los propios bloques y su hueco de 1 px.
- **Pieza fantasma:** es una guía translúcida a propósito. Se exige que se distinga de la pieza real (≥ 3:1 entre ambas), no del tablero.

**`clasico`** (canvas `#000000` `L = 0.0000`; tablero `#0f0f17` `L = 0.0051`; ambos ≤ 0.0109)

| Par                                               | Ratio                                                       | Mínimo | Cumple                            |
| ------------------------------------------------- | ----------------------------------------------------------- | ------ | --------------------------------- |
| Piezas I, O, T, S, Z, J, L, N / tablero           | 10.38 / 13.52 / 5.36 / 9.48 / 6.39 / 10.90 / 11.02 / 7.12:1 | 3:1    | Sí                                |
| Pieza real / su fantasma (peor: T)                | 4.19:1                                                      | 3:1    | Sí                                |
| Fantasma (20 %) / tablero                         | 1.28–1.49:1                                                 | —      | Exento (guía)                     |
| Rejilla `#22222e` / tablero                       | 1.21:1                                                      | —      | Exento (textura)                  |
| Borde NEXT `#22222e` / canvas                     | 1.34:1                                                      | 3:1    | No (heredado, ver Risks)          |
| Etiquetas (blanco 55 %) / canvas                  | 6.27:1                                                      | 4.5:1  | Sí                                |
| Valores `#ffffff` / canvas                        | 21.00:1                                                     | 4.5:1  | Sí                                |
| Controles (blanco 80 %) / canvas                  | 13.08:1                                                     | 4.5:1  | Sí                                |
| `GAME OVER` `#ffffff` / velo sobre O (peor)       | 10.93:1                                                     | 4.5:1  | Sí                                |
| `PUNTAJE` (blanco 80 %) / velo sobre O (peor)     | 7.66:1                                                      | 4.5:1  | Sí                                |
| `ENTER…` (blanco 65 %) / velo sobre tablero       | 8.53:1                                                      | 4.5:1  | Sí                                |
| `ENTER…` (blanco 65 %) / velo sobre O (peor)      | 5.67:1                                                      | 4.5:1  | Sí                                |
| Piezas entre sí (peor: J `#90caf9` / L `#ffb74d`) | 1.01:1                                                      | 3:1    | Por forma (ver "Estados y tipos") |

Mínimas: piezas 5.36:1 (T), texto 5.67:1 (`ENTER…` en el peor caso). Heredado por debajo del mínimo: borde de NEXT 1.34:1.

**`neon`** (canvas `#0a0a0f` `L = 0.0032`; tablero `#0f0f18` `L = 0.0051`; ambos ≤ 0.0109)

| Par                                                     | Ratio         | Mínimo | Cumple           |
| ------------------------------------------------------- | ------------- | ------ | ---------------- |
| I `#00f5ff` / tablero                                   | 14.07:1       | 3:1    | Sí               |
| O `#f5ff00` / tablero                                   | 17.41:1       | 3:1    | Sí               |
| T `#b14dff` / tablero                                   | 4.88:1        | 3:1    | Sí               |
| S `#00ff88` / tablero                                   | 14.21:1       | 3:1    | Sí               |
| Z `#ff006e` / tablero                                   | 4.97:1        | 3:1    | Sí               |
| J `#4d7cff` / tablero                                   | 5.12:1        | 3:1    | Sí               |
| L `#ff8a1f` / tablero                                   | 8.08:1        | 3:1    | Sí               |
| N `#8a8fb5` / tablero                                   | 6.06:1        | 3:1    | Sí               |
| Pieza real / su fantasma (peor: T)                      | 3.36:1        | 3:1    | Sí               |
| Fantasma (30 %) / tablero                               | 1.36–2.49:1   | —      | Exento (guía)    |
| Rejilla `#1c1a2b` / tablero                             | 1.12:1        | —      | Exento (textura) |
| Borde NEXT `#ff006e` / canvas                           | 5.15:1        | 3:1    | Sí               |
| Etiquetas `#8a8fb5` / canvas                            | 6.28:1        | 4.5:1  | Sí               |
| Valores `#00f5ff` / canvas                              | 14.57:1       | 4.5:1  | Sí               |
| Controles `#e6e9ff` / canvas                            | 16.43:1       | 4.5:1  | Sí               |
| `GAME OVER` y `PUNTAJE` `#e6e9ff` / velo sobre O (peor) | 13.36:1       | 4.5:1  | Sí               |
| `ENTER…` `#8a8fb5` / velo sobre tablero                 | 6.26:1        | 4.5:1  | Sí               |
| `ENTER…` `#8a8fb5` / velo sobre O (peor)                | 5.11:1        | 4.5:1  | Sí               |
| Piezas entre sí (peor: I / S y T / Z)                   | 1.01 / 1.02:1 | 3:1    | Por forma y tono |

Mínimas: piezas 4.88:1 (T), bordes 5.15:1 (NEXT), texto 5.11:1 (`ENTER…` en el peor caso).

**`retro`** (canvas `#0b0710` `L = 0.0026`; tablero `#140c1c` `L = 0.0050`; ambos ≤ 0.0109). La cifra entre paréntesis es el peor caso con fila de scanline.

| Par                                                       | Ratio (scanline)  | Mínimo | Cumple           |
| --------------------------------------------------------- | ----------------- | ------ | ---------------- |
| Violeta `#8a5cff` (T, Z, J) / tablero                     | 4.60:1 (3.57:1)   | 3:1    | Sí               |
| Rosa `#ff5c9d` (I, S, L) / tablero                        | 6.61:1 (4.98:1)   | 3:1    | Sí               |
| Pálido `#ffe0ef` (O, N) / tablero                         | 15.61:1 (11.29:1) | 3:1    | Sí               |
| Pieza real / su fantasma (peor: violeta)                  | 3.19:1            | 3:1    | Sí               |
| Fantasma (30 %) / tablero                                 | 1.44–2.38:1       | —      | Exento (guía)    |
| Rejilla (violeta 18 %) / tablero                          | 1.21:1            | —      | Exento (textura) |
| Borde NEXT `#8a5cff` / canvas                             | 4.81:1 (3.69:1)   | 3:1    | Sí               |
| Etiquetas, controles `#ff5c9d` / canvas                   | 6.91:1 (5.15:1)   | 4.5:1  | Sí               |
| Valores `#ffe0ef` / canvas                                | 16.31:1 (11.69:1) | 4.5:1  | Sí               |
| `GAME OVER` `#ffe0ef` / velo sobre pálido (peor)          | (10.47:1)         | 4.5:1  | Sí               |
| `PUNTAJE` y `ENTER…` `#ff5c9d` / velo sobre tablero       | 6.89:1            | 4.5:1  | Sí               |
| `PUNTAJE` y `ENTER…` `#ff5c9d` / velo sobre pálido (peor) | (4.61:1)          | 4.5:1  | Sí               |
| Pálido / violeta                                          | 3.39:1            | 3:1    | Sí               |
| Pálido / rosa                                             | 2.36:1            | 3:1    | Por forma y tono |
| Rosa / violeta                                            | 1.44:1            | 3:1    | Por forma y tono |

Mínimas: piezas 3.57:1 (violeta con scanline), bordes 3.69:1 (NEXT con scanline), texto 4.61:1 (rosa bajo el velo sobre pálido con scanline).

**Estados y tipos:**

- **Tipo de pieza:** la pieza que cae y la de NEXT siempre están completas, y cada uno de los 8 tipos tiene una forma única (I recta, O cuadrado, T, S, Z, J, L y la tuerca hueca 3×3). La forma es la codificación principal del tipo, en las tres skins y también en `clasico` (J/L a 1.01:1). Una vez fijadas, las celdas no tienen comportamiento distinto por tipo: el color solo decora.
- **Parejas espejo:** S/Z y J/L nunca comparten color. En `retro`, S es rosa y Z violeta; J es violeta y L rosa.
- **Pieza real frente a fantasma:** se distinguen por contraste (≥ 3:1 entre la pieza y su fantasma en las tres skins) y por translucidez.

Ajustes hechos antes de escribir esta spec:

- `neon`: el título `GAME OVER` relleno de magenta quedaba en 4.19:1 sobre el amarillo bajo el velo. Pasa a relleno `#e6e9ff` con halo magenta (13.36:1), como en Snake y Frogger.
- `retro`: con velo al 88 %, `PUNTAJE` y `ENTER…` en rosa quedaban en 4.26:1 sobre una celda pálida con scanline. Al 90 % seguían en 4.44:1. El velo sube al 92 % (4.61:1).
- `retro`: las etiquetas en violeta bajaban a 3.6:1 con scanline (< 4.5:1). Las etiquetas pasan a rosa (5.15:1) y el violeta queda solo para piezas y borde.
- `neon` y `retro`: con `ghostAlpha = 0.2`, el fantasma de las piezas más oscuras quedaba en 1.18:1 sobre el tablero (Z en `neon`). Sube a `0.3` sin perder el 3:1 frente a su pieza real.

---

## Implementation plan

0. Antes de escribir código, confirmar que `specs/10-skins-sistema.md` está `Implementado` (`lib/game-skins.ts` exporta `isSkinId`, `DEFAULT_SKIN` y `drawScanlines`; `CreateEngine` acepta `options`) y leer `lib/games/tetris/engine.ts`, `lib/games/tetris/constants.ts` y `lib/games/frogger/engine.ts` (patrón de `setSkin` y de glow agrupado). Repetir `grep -nE "#[0-9a-fA-F]{3,6}|rgba\(|ALPHA" lib/games/tetris/` y comprobar que coincide con el inventario; si las líneas cambiaron, actualizar las referencias, no los valores. Tomar capturas de referencia de `/juegos/tetris/jugar` a 1280 px con una partida en curso (varias filas fijadas, fantasma visible) y en `GAME OVER` (`.playwright-screenshots/skins-tetris-antes-1280.png` y `skins-tetris-antes-gameover-1280.png`). Prueba manual: ninguna (lectura y capturas).
1. Crear `lib/games/tetris/skins.ts` con `TetrisSkin` y `TETRIS_SKINS` según la tabla de paletas. Prueba manual: `npm run lint` y `npm run build` sin errores; el juego no cambia (nadie importa el archivo todavía).
2. En `engine.ts`, sustituir los usos 1 a 20 del mapeo por tokens de `TETRIS_SKINS.clasico` y quitar `COLORS`, `GHOST_ALPHA`, `GRID_COLOR`, `BOARD_BG` y su comentario de `constants.ts`. Sin glow ni scanlines todavía. Prueba manual: `/juegos/tetris/jugar` se ve igual que las capturas de referencia (tablero, rejilla, 8 colores de pieza, fantasma, NEXT, paneles y `GAME OVER`).
3. Agrupar el dibujo de bloques por tipo (un `path` y un `fill` por color, brillos en un `path` aparte) en el tablero, el fantasma, la pieza actual y NEXT. Prueba manual: en `clasico` todo se ve igual; limpiar una línea y fijar piezas de varios tipos no deja huecos ni colores cruzados.
4. Resolver la skin inicial desde `options?.skin`, guardarla en el closure e implementar `setSkin` (redibuja si está en pausa). Prueba manual: `npm run build` sin errores; con `skins` aún sin activar el juego sigue en `clasico`.
5. Aplicar los efectos: glow según `skin.effects.glow` en los elementos de la lista, con `save()`/`restore()`, y `drawScanlines` al final de `draw()` si `skin.effects.scanlines`. Prueba manual: `clasico` sigue igual que las capturas de referencia.
6. Cambiar `GAME_META.tetris` a `{ initialLives: 1, lines: true, skins: true }` en `lib/games/registry.ts`. Prueba manual: en la barra del HUD aparece el desplegable `Skin` justo a la derecha de `Lines` y antes de PAUSA, FIN y SALIR; `Neon` y `Retro` cambian el canvas al instante sin reiniciar la partida; recargar conserva la elección; el HUD sigue con 1 vida y `Lines`.
7. Verificar con Playwright a 1280 px las tres skins con una partida en curso (al menos 6 filas con piezas de varios tipos, fantasma visible y NEXT) y la pantalla `GAME OVER` de cada una. Guardar `.playwright-screenshots/skins-tetris-clasico-1280.png`, `skins-tetris-neon-1280.png`, `skins-tetris-retro-1280.png` y sus variantes `-gameover`, más `skins-tetris-hud-1280.png` (recorte de la barra del HUD con el selector). Revisar la consola sin errores. Ejecutar `npm run lint` y `npm run build`.

---

## Acceptance criteria

### Selector en el player

- [ ] `GAME_META.tetris` es `{ initialLives: 1, lines: true, skins: true }`.
- [ ] En `/juegos/tetris/jugar` a 1280 px, la barra `.player-hud` muestra, en este orden, `Jugador`, `Puntuación`, `Vidas`, `Nivel`, `Lines` y el desplegable `Skin`, seguidos de los botones PAUSA, FIN y SALIR.
- [ ] El desplegable `Skin` ofrece `Classic`, `Retro` y `Neon`, y arranca en `Classic` si `av-skin:tetris` no existe o tiene un valor inválido.
- [ ] Elegir una skin guarda su id en `localStorage` bajo `av-skin:tetris`.
- [ ] En un dispositivo táctil, el pie `.touch-footer` muestra también el selector `skin-select-touch` y los dos selectores muestran el mismo valor.
- [ ] `git diff` no toca `components/game-player.tsx`, `components/game-canvas.tsx` ni `app/globals.css`.

### Paletas y mapeo

- [ ] `lib/games/tetris/skins.ts` exporta `TetrisSkin` y `TETRIS_SKINS` con las tres skins y exactamente los valores de la tabla de paletas.
- [ ] `grep -nE "#[0-9a-fA-F]{3,6}|rgba\(" lib/games/tetris/engine.ts lib/games/tetris/constants.ts` no devuelve ningún color literal.
- [ ] `constants.ts` ya no exporta `COLORS`, `GHOST_ALPHA`, `GRID_COLOR` ni `BOARD_BG`.
- [ ] Los 20 usos del inventario usan el token indicado en la tabla de mapeo.

### Contraste (modo oscuro)

- [ ] En las tres skins, el canvas y el tablero tienen luminancia relativa ≤ 0.0109 (`#000000`, `#0f0f17`, `#0a0a0f`, `#0f0f18`, `#0b0710` y `#140c1c`).
- [ ] En `neon` y `retro`, las 8 piezas y el borde de la caja NEXT tienen contraste ≥ 3:1 contra su fondo, incluido el peor caso con scanlines en `retro`.
- [ ] En `neon` y `retro`, etiquetas, valores, controles, `GAME OVER`, `PUNTAJE` y `ENTER PARA REINICIAR` tienen contraste ≥ 4.5:1 en el peor caso de la tabla.
- [ ] En las tres skins, cada pieza tiene contraste ≥ 3:1 contra su propia pieza fantasma.
- [ ] Las parejas espejo S/Z y J/L tienen colores distintos en las tres skins.
- [ ] En `clasico`, los contrastes son exactamente los heredados de la tabla (no se corrigen) y el que queda por debajo del mínimo figura en Risks.

### Skins

- [ ] `clasico`: las capturas `skins-tetris-clasico-1280.png` y su `-gameover` coinciden con las de referencia del paso 0 (fondo negro, tablero `#0f0f17`, piezas pastel, sin glow ni scanlines).
- [ ] `neon`: piezas cian, amarillo, violeta, verde, magenta, azul, naranja y gris azulado con halo de su color; caja NEXT con marco magenta con halo; valores en cian; `GAME OVER` blanco con halo magenta.
- [ ] `neon`: el tablero, la rejilla, los brillos, la pieza fantasma, las etiquetas, los valores, los controles, `PUNTAJE` y `ENTER PARA REINICIAR` no tienen halo.
- [ ] `retro`: solo se ven `#0b0710`, `#140c1c`, `#8a5cff`, `#ff5c9d` y `#ffe0ef` (más sus mezclas por alfa, velo, antialiasing y scanlines), sin halo.
- [ ] `retro`: se ven líneas horizontales oscuras cada 3 px sobre todo el canvas, incluidos los paneles y el overlay.

### Comportamiento

- [ ] Cambiar de skin en mitad de una partida no cambia puntuación, líneas, nivel, tablero, pieza actual, pieza siguiente ni su posición, y no abre ni cierra el modal.
- [ ] Cambiar de skin con el juego en PAUSA redibuja el canvas con la skin nueva y el juego sigue en pausa (la pieza no baja).
- [ ] Cambiar de skin en la pantalla `GAME OVER` la redibuja con la skin nueva y el modal sigue abierto.
- [ ] Tras "JUGAR DE NUEVO", `Enter` en el canvas o FIN, la skin elegida se mantiene.
- [ ] Tras elegir `Retro` y recargar, la partida nueva arranca en `retro`.
- [ ] Tras elegir una skin en el desplegable, las flechas, `X` y Espacio controlan la pieza (el desplegable pierde el foco) y la página no se desplaza.

### Regresiones

- [ ] Jugabilidad sin cambios: 1 vida, 8 piezas con la tuerca, wall kicks, fantasma, soft drop +1, hard drop +2 por celda, `[0, 100, 300, 500, 800] × nivel` y subida de nivel cada 10 líneas.
- [ ] El HUD de la plataforma (puntuación, vidas, nivel, lines) sigue sincronizado con el panel del canvas en las tres skins.
- [ ] Asteroides, Snake, Arkanoid y Frogger mantienen sus skins y su selector.
- [ ] `git diff` no toca `lib/games/asteroides/`, `lib/games/snake/`, `lib/games/arkanoid/`, `lib/games/frogger/`, `lib/game-skins.ts`, `lib/game-engine.ts`, `components/` ni `references/`.
- [ ] Salir y volver a entrar crea una partida nueva sin bucles duplicados (una pulsación de `ArrowLeft` mueve una sola columna) en cualquier skin.

### Calidad

- [ ] Existen las capturas `skins-tetris-{clasico,neon,retro}-1280.png`, sus `-gameover` y `skins-tetris-hud-1280.png` en `.playwright-screenshots/`.
- [ ] La consola no muestra errores ni advertencias en `/juegos/tetris/jugar` al cambiar entre las tres skins.
- [ ] Con `neon` activo y el tablero lleno hasta la mitad, la caída y los movimientos no tienen tirones visibles.
- [ ] `npm run lint` termina sin errores ni advertencias.
- [ ] `npm run build` termina sin errores.

---

## Decisions

- **Sí:** activar el selector solo con `skins: true` en `GAME_META.tetris`. El JSX de `GamePlayer` ya coloca el desplegable tras `Lines` y antes de `.hud-actions`, que es la región que pidió el usuario. No hace falta tocar componentes.
- **No:** mover el selector o crear uno propio para Tetris. Rompería la coherencia con los otros cuatro juegos y reabriría el sistema base.
- **Sí:** solo cambian colores, opacidad del fantasma y efectos sobre los bloques actuales. Es la regla del sistema base: una skin no cambia formas.
- **No:** glifos o patrones dentro de cada bloque para distinguir tipos. Serían formas nuevas; el tipo ya lo da la forma de la pieza, y las celdas fijadas no se comportan distinto por tipo.
- **Sí:** distinguir los tipos de pieza por forma en las tres skins. Con 8 tipos es imposible que todos los pares estén a ≥ 3:1 sobre un fondo oscuro, y `clasico` ya tiene J/L a 1.01:1.
- **Sí:** rejilla y pieza fantasma exentas del 3:1 contra el tablero. La rejilla es textura y el fantasma es una guía translúcida. Si el fantasma llegara a 3:1, se confundiría con una pieza fijada.
- **Sí:** exigir ≥ 3:1 entre cada pieza y su fantasma. Es lo que el jugador necesita leer: dónde está la pieza y dónde caerá.
- **Sí:** `ghostAlpha` como token de la skin (`0.2` en `clasico`, `0.3` en `neon` y `retro`). Con `0.2`, el fantasma de las piezas oscuras quedaba en 1.18:1 en `neon`.
- **Sí:** en `neon`, los cuatro tokens de la plataforma en I, O, S y Z, y tres tonos propios (violeta, azul eléctrico y naranja) en T, J y L. Conserva el reparto de tonos del original y la tuerca sigue siendo metálica (`--ink-dim`).
- **No:** limitar `neon` a los cuatro tokens. Ocho piezas con cuatro colores dejarían parejas espejo del mismo color.
- **Sí:** marco magenta con halo en la caja NEXT de `neon`. Magenta es el color de Tetris en `games` y en `cover-tetris`.
- **Sí:** título `GAME OVER` de `neon` en `#e6e9ff` con halo magenta. El relleno magenta bajaba a 4.19:1 sobre el amarillo bajo el velo; es la misma solución que Snake y Frogger.
- **Sí:** valores del panel de `neon` en cian. Dan jerarquía frente a las etiquetas `--ink-dim` y no llevan halo.
- **Sí:** `retro` en fósforo dual violeta y rosa de 5 colores. Ningún otro juego lo usa (ámbar, verde, blanco-azulado y aguamarina ya tienen dueño). Conserva el magenta de Tetris y, con dos fósforos y un pálido, las parejas espejo no comparten tono.
- **No:** `retro` monocromo. Con 8 tipos de pieza y un solo tono, S/Z y J/L serían idénticas salvo por su forma.
- **No:** copiar la estética de una consola, recreativa u ordenador concreto. La skin es un estilo genérico de fósforo.
- **Sí:** en `retro`, etiquetas y controles en rosa y valores en pálido. En violeta, las etiquetas de 13 px bajaban a 3.6:1 con scanline.
- **Sí:** velo de `neon` al 90 % y de `retro` al 92 %. Deja todos los textos ≥ 4.5:1 en el peor caso; en `retro` el 88 % de Frogger no llegaba (4.26:1).
- **Sí:** bloques agrupados en un `path` por color. Con glow, un `fill` por celda costaría hasta ~200 sombras por frame; agrupado son como mucho 10 (8 colores, pieza actual y NEXT). En `clasico` el resultado es idéntico.
- **No:** caché offscreen de bloques con glow (como Arkanoid). El agrupado por color basta; se reserva para otra spec si la verificación detecta tirones.
- **Sí:** sin glow en textos, rejilla, brillos ni fantasma. El halo en tipografía de 13–28 px resta nitidez y el fantasma debe verse "apagado".
- **Sí:** `clasico` se queda con sus contrastes heredados. La regla del sistema obliga a que `clasico` no cambie; el borde de NEXT a 1.34:1 se documenta en Risks.
- **Sí:** doble HUD, pausa y FIN de React, y `saveScore` genérico sin cambios (decisiones cerradas de SPEC 05 y SPEC 06).

---

## Risks

| Riesgo                                                                                                           | Mitigación                                                                                                                                                                                       |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `clasico` incumple una regla heredada: el borde de la caja NEXT (`#22222e`) está a 1.34:1 contra el canvas negro | No se corrige: `clasico` no puede cambiar. La caja se reconoce por su fondo de tablero y por la etiqueta `NEXT`. Si la revisión lo pide, se corrige en una spec del juego, no de skins.          |
| Con 6 stats (uno más que Frogger), la barra `.player-hud` puede partirse en dos filas a 1280 px                  | El contenedor ya usa `flexWrap`. El criterio exige el orden (`Lines` → `Skin` → botones), no una sola fila. Si se parte y molesta, compactar el HUD va en una spec de interfaz, no de skins.     |
| El usuario puede esperar que el fantasma cumpla 3:1 contra el tablero                                            | Queda exento por decisión y documentado en la tabla. Si la revisión lo pide, subir `ghostAlpha` en `neon`/`retro` y recalcular el contraste pieza/fantasma (hoy el mínimo es 3.19:1 en `retro`). |
| Varias piezas quedan a menos de 3:1 entre sí (1.01:1 en `clasico` y `neon`; 1.44:1 rosa/violeta en `retro`)      | La forma de la pieza que cae es la codificación del tipo; las parejas espejo nunca comparten color. Las celdas fijadas no tienen comportamiento por tipo.                                        |
| `shadowBlur` baja los FPS en `neon` con el tablero lleno                                                         | Bloques agrupados por color (≤ 10 sombras por frame). Si hay tirones, bajar `effects.glow` o cachear bloques en offscreen en otra spec.                                                          |
| El halo de las columnas de los bordes del tablero invade los paneles laterales en `neon`                         | Es un halo de 12 px sobre zonas sin texto (los textos empiezan a 16 px del borde del canvas y a 16 px del tablero). Se revisa en la captura del paso 7.                                          |
| Un `shadowBlur` sin restaurar aplica halo al fantasma, a los brillos o al texto                                  | Cada dibujo con glow va entre `save()`/`restore()`; un criterio verifica que textos, rejilla, brillos y fantasma no tienen halo.                                                                 |
| El agrupado por color altera el orden de capas (fantasma encima de la pieza o brillo bajo el relleno)            | El plan mantiene el orden tablero → fantasma → pieza actual y los brillos de cada grupo después de sus rellenos; la comparación con las capturas de referencia del paso 0 lo comprueba.          |
| Los números de línea del inventario cambian si el motor se toca antes de `/spec-impl`                            | El paso 0 repite el `grep`; los valores y los tokens no cambian, solo las referencias.                                                                                                           |
| Numeración: `specs/skins/` está vacía porque las specs anteriores se movieron a `specs/`                         | Se usa el siguiente número de SPEC SKINS (00 sistema, 01 Asteroides, 02 Snake, 03 Arkanoid, 04 Frogger): `05`. Al moverla a `specs/` se renumera con el siguiente libre.                         |
| Diferencias de antialiasing hacen que la comparación de `clasico` no sea píxel a píxel                           | La comparación es visual (mismos colores y formas), no un diff binario.                                                                                                                          |

---

## What is **not** in this spec

- El sistema base de skins (`specs/10-skins-sistema.md`) y cualquier cambio en `GamePlayer`, `GameCanvas` o `app/globals.css`.
- Corregir los contrastes heredados de `clasico`.
- Cambios de formas, tamaños, tipografía, textos, jugabilidad o elementos nuevos (borde del tablero, glifos por pieza, contorno del fantasma).
- Caché offscreen de bloques.
- Compactar la barra del HUD de la plataforma.
- Persistencia de fósforo, curvatura, ruido u otros efectos de CRT además de las scanlines.
- Sonido.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
