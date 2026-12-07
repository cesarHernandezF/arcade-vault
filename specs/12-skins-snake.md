# SPEC SKINS 02 — Skins de Snake (clásico, neón y retro)

> **Status:** Implementado
> **Depends on:** `specs/10-skins-sistema.md` (SPEC SKINS 00), SPEC 09 (`specs/09-snake-juego.md`)
> **Date:** 2026-12-07
> **Objective:** Dar a Snake las skins `clasico` (el aspecto verde actual), `neon` (serpiente de tubo de neón con glow sobre los tokens de la plataforma) y `retro` (terminal de fósforo verde monocromo con frutas teñidas y scanlines), todas con contraste WCAG verificado sobre fondo oscuro.

---

## Por qué existe esta spec

Snake (SPEC 09) es el primer juego con skins que usa un sprite: las 22 frutas de `public/games/snake/fruits.png`. La serpiente, el tablero, el HUD y los overlays se dibujan con formas del canvas y sus colores están escritos a mano en `constants.ts` y `engine.ts`. Esta spec los saca a una paleta con nombre (`lib/games/snake/skins.ts`), decide qué hacer con el sprite en cada skin, activa el selector del sistema base (`specs/10-skins-sistema.md`, ya `Implementado`) y define las tres skins con hex concretos y ratios de contraste calculadas.

Intención visual de cada skin (diseñadas con la guía de `/frontend-design`):

- **`clasico`**: el original sin tocar un píxel. Tablero en damero verde muy oscuro, serpiente `#00ff88` con cabeza menta y frutas pixel-art a todo color.
- **`neon`**: "un letrero de neón en la noche". El tablero se funde con la interfaz (`--bg` y `--bg-2`), el cuerpo es un tubo verde (`--green`, el color de Snake en `games`) y la cabeza un tubo cian (`--cyan`, el jugador, como la nave de Asteroides). Las frutas conservan sus colores y llevan un halo amarillo (`--yellow`, energía que se come). Los títulos de fin son blancos con halo: magenta para `GAME OVER` (amenaza) y amarillo para `¡TABLERO COMPLETO!`.
- **`retro`**: un terminal monocromo de fósforo verde. Cinco colores (fondo, casilla clara, fósforo apagado, fósforo y fósforo pálido), sin glow, con scanlines y las frutas reducidas a siluetas de una sola luz. Es un estilo genérico de pantalla de fósforo, no imita ninguna máquina comercial. El verde es natural aquí: es el color de Snake, y por eso Asteroides usa ámbar.

### Inventario de colores escritos a mano

| #   | Archivo y línea                   | Valor actual                        | Uso                                                    |
| --- | --------------------------------- | ----------------------------------- | ------------------------------------------------------ |
| 1   | `lib/games/snake/constants.ts:25` | `#0a1a14` (`BOARD_COLOR_A`)         | Casillas pares del damero (`drawBoard`, línea 226)     |
| 2   | `lib/games/snake/constants.ts:26` | `#0d2119` (`BOARD_COLOR_B`)         | Casillas impares del damero (`drawBoard`, línea 226)   |
| 3   | `lib/games/snake/constants.ts:27` | `#00ff88` (`SNAKE_BODY`)            | Segmentos del cuerpo (`drawSnake`, línea 234)          |
| 4   | `lib/games/snake/constants.ts:28` | `#b6ffd8` (`SNAKE_HEAD`)            | Cabeza (`drawSnake`, línea 234)                        |
| 5   | `lib/games/snake/constants.ts:31` | `rgba(0, 0, 0, 0.6)` (`OVERLAY_BG`) | Velo de los overlays de fin y franja de espera         |
| 6   | `lib/games/snake/engine.ts:213`   | `#000`                              | Fondo de la franja del HUD (`drawHud`)                 |
| 7   | `lib/games/snake/engine.ts:215`   | `#fff`                              | Texto del HUD (`Score`, `Nivel`)                       |
| 8   | `lib/games/snake/engine.ts:246`   | `#04120d`                           | Ojos de la cabeza                                      |
| 9   | `lib/games/snake/engine.ts:259`   | `OVERLAY_BG`                        | Velo a pantalla completa de `drawEndOverlay`           |
| 10  | `lib/games/snake/engine.ts:263`   | `#fff`                              | Título del overlay (`GAME OVER`, `¡TABLERO COMPLETO!`) |
| 11  | `lib/games/snake/engine.ts:267`   | `rgba(255,255,255,0.8)`             | Línea `PUNTAJE: <n>` del overlay                       |
| 12  | `lib/games/snake/engine.ts:270`   | `rgba(255,255,255,0.65)`            | Línea `ENTER PARA REINICIAR` del overlay               |
| 13  | `lib/games/snake/engine.ts:274`   | `#000`                              | Fondo del canvas (`draw`)                              |
| 14  | `lib/games/snake/engine.ts:282`   | `OVERLAY_BG`                        | Franja de espera del estado `ready`                    |
| 15  | `lib/games/snake/engine.ts:286`   | `#fff`                              | Texto `PULSA UNA FLECHA PARA EMPEZAR`                  |
| 16  | `lib/games/snake/sprites.ts:71`   | Sprite de `fruits.png` (multicolor) | Fruta (`drawFruit`, `drawImage`)                       |

`sprites.ts` no tiene más colores. `public/games/snake/` solo contiene `fruits.png` (3790×442 px, fila central pixel-art de 22 frutas, multicolor, fondo transparente).

---

## Scope

**In:**

- Nuevo archivo `lib/games/snake/skins.ts` con la interfaz `SnakeSkin` y el `SkinSet` `SNAKE_SKINS` (`clasico`, `neon`, `retro`).
- Quitar de `lib/games/snake/constants.ts` las constantes de color `BOARD_COLOR_A`, `BOARD_COLOR_B`, `SNAKE_BODY`, `SNAKE_HEAD` y `OVERLAY_BG` (sus valores pasan a `SNAKE_SKINS.clasico`).
- Sustituir los 16 usos del inventario por tokens de la skin actual en `lib/games/snake/engine.ts` y `lib/games/snake/sprites.ts`.
- `drawFruit` acepta como fuente cualquier `CanvasImageSource` (la hoja original o una copia teñida del mismo tamaño).
- Tinte del sprite en el canvas para `retro`: copia teñida de la hoja creada bajo demanda y cacheada por color.
- Cuerpo de la serpiente dibujado como un único `path` (todos los segmentos en un solo `fill`) para que el glow cueste un solo `shadowBlur`.
- `createEngine(canvas, events, options?)`: resuelve la skin inicial desde `options.skin` e implementa `setSkin(skin)` en caliente.
- Glow (`shadowBlur`) en `neon` y scanlines (`drawScanlines`) en `retro`, según `skin.effects`.
- Entrada `snake: { initialLives: 1, skins: true }` en `GAME_META` (`lib/games/registry.ts`).
- Verificación con Playwright de las tres skins a 1280 px.

**Out of scope (para specs futuras):**

- El sistema base (tipos, contrato, selector, `localStorage`): es `specs/10-skins-sistema.md`.
- Corregir los contrastes heredados de `clasico` (ver "Contraste"): `clasico` no cambia por regla del sistema.
- Cambiar formas, radios de las esquinas, tamaño de los ojos, tamaño de la fruta, tipografía o textos del canvas.
- Dibujar un borde del tablero, añadir paneles detrás de los textos o cualquier elemento nuevo.
- Sprite sheet alternativo por skin o frutas dibujadas con formas.
- Cambiar la jugabilidad, la velocidad, la puntuación o las reglas de SPEC 09.
- Efectos extra: persistencia de fósforo, curvatura, ruido, parpadeo de CRT o animaciones de la fruta.
- Sonido.
- Skins de Tetris y Arkanoid (cada una en su spec).
- Tests automatizados (el proyecto no tiene test runner).

---

## Data model

### `lib/games/snake/skins.ts` (nuevo)

```ts
import type { GameSkin, SkinSet } from "@/lib/game-skins";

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

export const SNAKE_SKINS = {
  clasico: {/* tabla de paletas */},
  neon: {/* ... */},
  retro: {/* ... */},
} as const satisfies SkinSet<SnakeSkin>;
```

Los tokens base de `GameSkin` se usan así en Snake: `bg` = fondo del canvas y de la franja del HUD, `fg` = cuerpo de la serpiente, `accent` = halo de la fruta y del título `¡TABLERO COMPLETO!`, `danger` = halo del título `GAME OVER`, `hud` = texto del HUD y texto de espera, `hudDim` = línea `ENTER PARA REINICIAR`.

### Paletas (hex concretos)

| Token               | `clasico`                | `neon`               | `retro`             |
| ------------------- | ------------------------ | -------------------- | ------------------- |
| `bg`                | `#000000`                | `#0a0a0f`            | `#050c07`           |
| `boardA`            | `#0a1a14`                | `#0a0a0f`            | `#050c07`           |
| `boardB`            | `#0d2119`                | `#0f0f18`            | `#0a160d`           |
| `fg` (cuerpo)       | `#00ff88`                | `#00ff88`            | `#33ff66`           |
| `head`              | `#b6ffd8`                | `#00f5ff`            | `#b4ffc8`           |
| `eyes`              | `#04120d`                | `#0a0a0f`            | `#050c07`           |
| `fruitTint`         | `null`                   | `null`               | `#b4ffc8`           |
| `accent`            | `#ffffff`                | `#f5ff00`            | `#b4ffc8`           |
| `danger`            | `#ffffff`                | `#ff006e`            | `#b4ffc8`           |
| `hud`               | `#ffffff`                | `#e6e9ff`            | `#33ff66`           |
| `title`             | `#ffffff`                | `#e6e9ff`            | `#b4ffc8`           |
| `hudSoft`           | `rgba(255,255,255,0.8)`  | `#e6e9ff`            | `#33ff66`           |
| `hudDim`            | `rgba(255,255,255,0.65)` | `#8a8fb5`            | `#3dcc66`           |
| `overlay`           | `rgba(0, 0, 0, 0.6)`     | `rgba(10,10,15,0.9)` | `rgba(5,12,7,0.88)` |
| `effects.glow`      | `0`                      | `12`                 | `0`                 |
| `effects.scanlines` | `false`                  | `false`              | `true`              |

Origen de los valores:

- `clasico`: los valores actuales del motor (`#000` = `#000000`, `#fff` = `#ffffff`). `accent` y `danger` valen `#ffffff` y no se ven: sin glow no hay halo.
- `neon`: `--bg` `#0a0a0f`, `--bg-2` `#0f0f18`, `--green` `#00ff88`, `--cyan` `#00f5ff`, `--yellow` `#f5ff00`, `--magenta` `#ff006e`, `--ink` `#e6e9ff` e `--ink-dim` `#8a8fb5` de `app/globals.css`. El velo es `--bg` al 90 %.
- `retro`: 5 colores de fósforo verde. Fondo `#050c07` (tubo apagado, también casilla par y ojos), casilla impar `#0a160d`, fósforo apagado `#3dcc66` (línea de reinicio), fósforo `#33ff66` (cuerpo, HUD, puntaje y texto de espera) y fósforo pálido `#b4ffc8` (cabeza, frutas y títulos). El velo es el fondo al 88 %.

### Mapeo color escrito a mano → token

| #   | Archivo y línea   | Valor actual             | Token de la skin                                                                             |
| --- | ----------------- | ------------------------ | -------------------------------------------------------------------------------------------- |
| 1   | `constants.ts:25` | `#0a1a14`                | `boardA` (la constante se elimina)                                                           |
| 2   | `constants.ts:26` | `#0d2119`                | `boardB` (la constante se elimina)                                                           |
| 3   | `constants.ts:27` | `#00ff88`                | `fg` (la constante se elimina)                                                               |
| 4   | `constants.ts:28` | `#b6ffd8`                | `head` (la constante se elimina)                                                             |
| 5   | `constants.ts:31` | `rgba(0, 0, 0, 0.6)`     | `overlay` (la constante se elimina)                                                          |
| 6   | `engine.ts:213`   | `#000`                   | `bg`                                                                                         |
| 7   | `engine.ts:215`   | `#fff`                   | `hud`                                                                                        |
| 8   | `engine.ts:246`   | `#04120d`                | `eyes`                                                                                       |
| 9   | `engine.ts:259`   | `OVERLAY_BG`             | `overlay`                                                                                    |
| 10  | `engine.ts:263`   | `#fff`                   | `title` (halo `danger` en `GAME OVER`, `accent` en `¡TABLERO COMPLETO!`)                     |
| 11  | `engine.ts:267`   | `rgba(255,255,255,0.8)`  | `hudSoft`                                                                                    |
| 12  | `engine.ts:270`   | `rgba(255,255,255,0.65)` | `hudDim`                                                                                     |
| 13  | `engine.ts:274`   | `#000`                   | `bg`                                                                                         |
| 14  | `engine.ts:282`   | `OVERLAY_BG`             | `overlay`                                                                                    |
| 15  | `engine.ts:286`   | `#fff`                   | `hud`                                                                                        |
| 16  | `sprites.ts:71`   | sprite original          | hoja original si `fruitTint` es `null`; copia teñida si es un hex; halo `accent` si hay glow |

### Sprite de las frutas

| Skin      | Tratamiento                                                                                                                         |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `clasico` | Sprite original sin cambios.                                                                                                        |
| `neon`    | Sprite original con halo: `shadowColor = accent` (`#f5ff00`) y `shadowBlur = 12` en el `drawImage`.                                 |
| `retro`   | Silueta teñida de `fruitTint` (`#b4ffc8`): copia de la hoja con `globalCompositeOperation = "source-in"` y un `fillRect` del color. |

- La copia teñida es un `HTMLCanvasElement` del mismo tamaño que la hoja (3790×442), así las coordenadas de `FRUITS` no cambian.
- Se crea con `document.createElement("canvas")` **dentro** de `createEngine`, la primera vez que se dibuja una fruta con `fruitTint` distinto de `null` y la hoja ya cargada. Se guarda en un `Map<string, HTMLCanvasElement>` del closure, con el color como clave.
- `clasico` y `neon` nunca crean la copia. `destroy()` vacía el `Map`.
- `drawFruit(ctx, source, sprite, col, row)` recibe `source: CanvasImageSource` en lugar de `img: HTMLImageElement`. El escalado y el centrado no cambian.

### Efectos

- **Glow (`effects.glow > 0`, solo `neon`):** `ctx.shadowBlur = skin.effects.glow` y `ctx.shadowColor` según el elemento: cuerpo → `fg`, cabeza → `head`, fruta → `accent`, título `GAME OVER` → `danger`, título `¡TABLERO COMPLETO!` → `accent`. **No** se aplica al damero, a los ojos, al texto del HUD, al texto de espera, a la línea `PUNTAJE` ni a la de reinicio. Cada dibujo con glow va entre `save()`/`restore()`.
- **Cuerpo en un solo `path`:** todos los segmentos del cuerpo (índices 1 a `length − 1`) se añaden con `roundRect` a un mismo `beginPath()` y se rellenan con un único `fill()`. Después se dibuja la cabeza y luego los ojos. Los segmentos no se solapan (hueco de 4 px) y tienen el mismo color: el resultado en `clasico` es idéntico al bucle actual.
- **Scanlines (`effects.scanlines`, solo `retro`):** `drawScanlines(ctx, CANVAS_W, CANVAS_H)` de `lib/game-skins.ts`, como última instrucción de `draw()`, después del HUD y de los overlays.
- `clasico` no tiene glow ni scanlines.

### Motor

- `createEngine(canvas, events, options?)` guarda en el closure `let skin: SnakeSkin = SNAKE_SKINS[isSkinId(options?.skin) ? options.skin : DEFAULT_SKIN]`.
- `setSkin(id)`: si `isSkinId(id)`, cambia `skin` y, si `paused` o la hoja aún no ha cargado, llama a `draw()`. Con el bucle en marcha (`ready`, `playing`, `gameover` o `win`) el siguiente frame ya usa la skin nueva. No toca estado ni emite eventos.
- `drawHud`, `drawBoard`, `drawSnake`, `drawEndOverlay` y `draw` leen la skin del closure. `drawEndOverlay(title, haloColor)` recibe el color del halo.
- `restart()`, `initGame()`, el reinicio con `Enter` y `endGame()` no cambian la skin.

### Contraste WCAG (modo oscuro)

Ratios calculadas con la fórmula WCAG 2.x: luminancia relativa `L = 0.2126 R + 0.7152 G + 0.0722 B` sobre canales linealizados (`c ≤ 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055)^2.4`), y ratio `(L1 + 0.05) / (L2 + 0.05)`. Los colores con alfa se componen en sRGB contra lo que tienen debajo. Límite de fondo: `#1a1a24` tiene `L = 0.0109`.

El "peor caso" de los textos de overlay es el píxel más claro que puede quedar debajo del velo: una fruta blanca (`#ffffff`, el nabo del atlas) en `clasico` y `neon`, y la cabeza o una fruta teñida (`#b4ffc8`) en `retro`. En `retro` se añade además la fila de scanline (texto y fondo × 0,85).

**`clasico`** (fondo `#000000`, `L = 0.0000`; damero `#0a1a14` `L = 0.0085` y `#0d2119` `L = 0.0124`)

| Par                                               | Ratio             | Mínimo   | Cumple                                            |
| ------------------------------------------------- | ----------------- | -------- | ------------------------------------------------- |
| Casilla `#0d2119` / límite `#1a1a24`              | L 0.0124 > 0.0109 | ≤ 0.0109 | No (heredado, ver Risks)                          |
| Cuerpo `#00ff88` / casilla `#0d2119`              | 12.54:1           | 3:1      | Sí                                                |
| Cabeza `#b6ffd8` / casilla `#0d2119`              | 14.65:1           | 3:1      | Sí                                                |
| Ojos `#04120d` / cabeza `#b6ffd8`                 | 16.66:1           | 3:1      | Sí                                                |
| HUD `#ffffff` / franja `#000000`                  | 21.00:1           | 4.5:1    | Sí                                                |
| Título `#ffffff` / velo sobre damero              | 19.68:1           | 4.5:1    | Sí                                                |
| `PUNTAJE` blanco 80 % / velo sobre damero         | 12.56:1           | 4.5:1    | Sí                                                |
| `ENTER…` blanco 65 % / velo sobre damero          | 8.42:1            | 4.5:1    | Sí                                                |
| Título `#ffffff` / velo sobre fruta blanca (peor) | 5.74:1            | 4.5:1    | Sí                                                |
| `PUNTAJE` / velo sobre fruta blanca (peor)        | 4.35:1            | 4.5:1    | No (heredado, ver Risks)                          |
| `ENTER…` / velo sobre cuerpo `#00ff88`            | 3.95:1            | 4.5:1    | No (heredado, ver Risks)                          |
| `ENTER…` / velo sobre fruta blanca (peor)         | 3.47:1            | 4.5:1    | No (heredado, ver Risks)                          |
| Cabeza `#b6ffd8` / cuerpo `#00ff88`               | 1.17:1            | 3:1      | Por forma (radio 10 frente a 8, ojos, va delante) |

Mínimas: entidades 12.54:1 (cuerpo sobre casilla clara), texto 8.42:1 sobre damero; 3.47:1 en el peor caso heredado.

**`neon`** (fondo `#0a0a0f`, `L = 0.0031`; casilla `#0f0f18` `L = 0.0049`, ambos ≤ 0.0109)

| Par                                                                   | Ratio   | Mínimo | Cumple                                                 |
| --------------------------------------------------------------------- | ------- | ------ | ------------------------------------------------------ |
| Cuerpo `#00ff88` / casilla `#0f0f18`                                  | 14.27:1 | 3:1    | Sí                                                     |
| Cabeza `#00f5ff` / casilla `#0f0f18`                                  | 14.13:1 | 3:1    | Sí                                                     |
| Halo de la fruta `#f5ff00` / casilla `#0f0f18`                        | 17.48:1 | 3:1    | Sí                                                     |
| Ojos `#0a0a0f` / cabeza `#00f5ff`                                     | 14.59:1 | 3:1    | Sí                                                     |
| HUD `#e6e9ff` / franja `#0a0a0f`                                      | 16.43:1 | 4.5:1  | Sí                                                     |
| Título y `PUNTAJE` `#e6e9ff` / velo sobre damero                      | 16.4:1  | 4.5:1  | Sí                                                     |
| `ENTER…` `#8a8fb5` / velo sobre damero                                | 6.28:1  | 4.5:1  | Sí                                                     |
| Título, `PUNTAJE` y espera `#e6e9ff` / velo sobre fruta blanca (peor) | 13.05:1 | 4.5:1  | Sí                                                     |
| `ENTER…` `#8a8fb5` / velo sobre fruta blanca (peor)                   | 4.99:1  | 4.5:1  | Sí                                                     |
| Cabeza `#00f5ff` / cuerpo `#00ff88`                                   | 1.01:1  | 3:1    | Por forma y tono (radio 10, ojos, cian frente a verde) |

Mínimas: entidades 14.13:1 (cabeza), texto 4.99:1 (`ENTER…` en el peor caso).

**`retro`** (fondo `#050c07`, `L = 0.0031`; casilla `#0a160d` `L = 0.0067`, ambos ≤ 0.0109). La cifra entre paréntesis es el peor caso con fila de scanline.

| Par                                                      | Ratio (scanline)  | Mínimo | Cumple                                                      |
| -------------------------------------------------------- | ----------------- | ------ | ----------------------------------------------------------- |
| Cuerpo `#33ff66` / casilla `#0a160d`                     | 13.80:1 (10.06:1) | 3:1    | Sí                                                          |
| Cabeza y frutas `#b4ffc8` / casilla `#0a160d`            | 15.95:1 (11.59:1) | 3:1    | Sí                                                          |
| Ojos `#050c07` / cabeza `#b4ffc8`                        | 17.02:1           | 3:1    | Sí                                                          |
| HUD `#33ff66` / franja `#050c07`                         | 14.72:1 (10.62:1) | 4.5:1  | Sí                                                          |
| Título `#b4ffc8` / velo sobre cabeza o fruta (peor)      | 13.10:1 (9.97:1)  | 4.5:1  | Sí                                                          |
| `PUNTAJE` y espera `#33ff66` / velo sobre cabeza o fruta | 11.33:1 (8.66:1)  | 4.5:1  | Sí                                                          |
| `ENTER…` `#3dcc66` / velo sobre cabeza o fruta (peor)    | 7.27:1 (5.63:1)   | 4.5:1  | Sí                                                          |
| Cabeza `#b4ffc8` / cuerpo `#33ff66`                      | 1.16:1            | 3:1    | Por forma (radio 10, ojos, va delante)                      |
| Frutas `#b4ffc8` / cuerpo `#33ff66` y cabeza             | 1.16:1 y 1.00:1   | 3:1    | Por forma (silueta de fruta frente a cuadrados redondeados) |

Mínimas: entidades 10.06:1 (cuerpo en fila de scanline), texto 5.63:1 (`ENTER…` en el peor caso con scanline).

Ajustes hechos antes de escribir esta spec:

- `neon`: el título `GAME OVER` se propuso primero en magenta `#ff006e` relleno con velo al 80 %. Sobre una fruta blanca bajo el velo quedaba en 2.91:1. Se pasó a relleno `#e6e9ff` con halo magenta, y el velo a 90 % para que `ENTER…` (`#8a8fb5`) llegue a 4.99:1 (con 80 % quedaba en 2.32:1).
- `retro`: el fósforo apagado se propuso en `#1f9e45` con velo al 88 %: 4.37:1 limpio y 3.50:1 en fila de scanline. Se subió a `#3dcc66`.

Las frutas de `clasico` y `neon` son sprites multicolor: su contraste no se reduce a un par de colores. En `neon` el halo amarillo (17.48:1) garantiza la silueta; en `clasico` se aceptan tal cual (ver Risks).

---

## Implementation plan

0. Antes de escribir código, confirmar que `specs/10-skins-sistema.md` está `Implementado` (`lib/game-skins.ts` existe y `CreateEngine` acepta `options`) y leer `lib/games/snake/engine.ts`, `lib/games/snake/sprites.ts`, `lib/games/snake/constants.ts`, `lib/games/asteroides/engine.ts` (patrón de `setSkin`) y `lib/game-skins.ts`. Tomar capturas de referencia de `/juegos/snake/jugar` a 1280 px en estado `ready` y en `GAME OVER` (`.playwright-screenshots/skins-snake-antes-1280.png` y `skins-snake-antes-gameover-1280.png`). Prueba manual: ninguna (lectura y capturas).
1. Crear `lib/games/snake/skins.ts` con `SnakeSkin` y `SNAKE_SKINS` según la tabla de paletas. Prueba manual: `npm run lint` y `npm run build` sin errores; el juego no cambia (nadie importa el archivo todavía).
2. En `engine.ts`, sustituir los usos 1 a 15 del mapeo por tokens de `SNAKE_SKINS.clasico`, quitar las cinco constantes de color de `constants.ts` y dibujar el cuerpo como un único `path`. Sin glow, sin tinte ni scanlines todavía. Prueba manual: `/juegos/snake/jugar` se ve igual que las capturas de referencia (damero, serpiente, ojos, fruta, HUD, franja de espera y `GAME OVER`).
3. Cambiar `drawFruit` para que reciba `source: CanvasImageSource` y añadir en el closure el `Map` de copias teñidas con su creación bajo demanda. Prueba manual: `npm run build` sin errores; en `clasico` la fruta se ve igual.
4. Resolver la skin inicial desde `options?.skin`, guardarla en el closure e implementar `setSkin` (redibuja si está en pausa o sin hoja). `destroy()` vacía el `Map`. Prueba manual: `npm run build` sin errores; con `skins` aún sin activar el juego sigue en `clasico`.
5. Aplicar los efectos: glow según `skin.effects.glow` en cuerpo, cabeza, fruta y títulos, con `save()`/`restore()`, y `drawScanlines` al final de `draw()` si `skin.effects.scanlines`. Prueba manual: `clasico` sigue igual a las capturas de referencia.
6. Cambiar la entrada de `GAME_META` a `snake: { initialLives: 1, skins: true }` en `lib/games/registry.ts`. Prueba manual: aparece el desplegable `Skin` en el HUD, tras NIVEL; `Neon` y `Retro` cambian el canvas al instante sin reiniciar la partida; recargar conserva la elección; sigue habiendo 1 `♥`.
7. Verificar con Playwright a 1280 px las tres skins con una partida en curso (serpiente de al menos 6 segmentos y una fruta visible) y la pantalla `GAME OVER` de cada una. Guardar `.playwright-screenshots/skins-snake-clasico-1280.png`, `skins-snake-neon-1280.png`, `skins-snake-retro-1280.png` y sus variantes `-gameover`. Revisar la consola sin errores. Repetir a 375 px. Ejecutar `npm run lint` y `npm run build`.

---

## Acceptance criteria

### Paletas y mapeo

- [ ] `lib/games/snake/skins.ts` exporta `SnakeSkin` y `SNAKE_SKINS` con las tres skins y exactamente los valores de la tabla de paletas.
- [ ] `grep -nE "#[0-9a-fA-F]{3,6}|rgba\(" lib/games/snake/engine.ts lib/games/snake/constants.ts lib/games/snake/sprites.ts` no devuelve ningún color literal.
- [ ] `constants.ts` ya no exporta `BOARD_COLOR_A`, `BOARD_COLOR_B`, `SNAKE_BODY`, `SNAKE_HEAD` ni `OVERLAY_BG`.
- [ ] Los 16 usos del inventario usan el token indicado en la tabla de mapeo.
- [ ] `GAME_META.snake` es `{ initialLives: 1, skins: true }` y `/juegos/snake/jugar` muestra el desplegable `Skin` con `Classic`, `Retro` y `Neon`.

### Contraste (modo oscuro)

- [ ] En `neon` y `retro`, el fondo y las dos casillas del damero tienen luminancia relativa ≤ 0.0109 (`#0a0a0f`, `#0f0f18`, `#050c07` y `#0a160d`).
- [ ] En las tres skins, cuerpo, cabeza y ojos (contra la cabeza) tienen contraste ≥ 3:1 contra el fondo y las casillas, incluido el peor caso con scanlines en `retro`.
- [ ] En `neon` y `retro`, el texto del HUD, el texto de espera, los títulos, `PUNTAJE` y `ENTER PARA REINICIAR` tienen contraste ≥ 4.5:1 en el peor caso de la tabla (velo sobre el píxel más claro y fila de scanline).
- [ ] En `clasico`, los contrastes son exactamente los heredados de la tabla (no se corrigen) y cada uno por debajo del mínimo figura en Risks.
- [ ] Los pares de entidades por debajo de 3:1 entre sí (cabeza, cuerpo y fruta) se distinguen por forma: cabeza con radio 10 y ojos, cuerpo con radio 8, fruta con silueta de sprite.

### Skins

- [ ] `clasico`: las capturas `skins-snake-clasico-1280.png` y su `-gameover` coinciden con las de referencia del paso 0 (damero verde oscuro, cuerpo `#00ff88`, cabeza menta, frutas a color, sin glow ni scanlines).
- [ ] `neon`: fondo y damero `#0a0a0f`/`#0f0f18`, cuerpo verde y cabeza cian con halo, frutas a color con halo amarillo, HUD `#e6e9ff`, `GAME OVER` blanco con halo magenta y `¡TABLERO COMPLETO!` (revisión de código) con halo amarillo.
- [ ] `neon`: el damero, los ojos, el HUD, el texto de espera, `PUNTAJE` y `ENTER PARA REINICIAR` no tienen halo.
- [ ] `retro`: solo se ven `#050c07`, `#0a160d`, `#3dcc66`, `#33ff66` y `#b4ffc8` (más sus mezclas por velo, antialiasing y scanlines), sin halo.
- [ ] `retro`: cada fruta se ve como una silueta lisa `#b4ffc8` con la forma de su sprite, y cambia de forma al comer.
- [ ] `retro`: se ven líneas horizontales oscuras cada 3 px sobre todo el canvas, incluidos la franja del HUD y los overlays.

### Comportamiento

- [ ] Cambiar de skin en mitad de una partida no cambia puntaje, nivel, longitud, dirección, posición de la serpiente ni de la fruta, y no abre ni cierra el modal.
- [ ] Cambiar de skin en estado `ready` redibuja el canvas con la skin nueva y la serpiente sigue quieta.
- [ ] Cambiar de skin con el juego en PAUSA redibuja el canvas con la skin nueva y el juego sigue en pausa.
- [ ] Cambiar de skin en la pantalla `GAME OVER` la redibuja con la skin nueva y el modal sigue abierto.
- [ ] Tras "JUGAR DE NUEVO", `Enter` en el canvas o FIN, la skin elegida se mantiene.
- [ ] Tras elegir `Retro` y recargar, la partida nueva arranca en `retro`, incluida la fruta teñida.
- [ ] Tras elegir una skin en el desplegable, las flechas y WASD giran la serpiente.
- [ ] Elegir `Retro`, volver a `Classic` y otra vez a `Retro` reutiliza la copia teñida (el `Map` tiene una sola entrada).

### Regresiones

- [ ] Jugabilidad sin cambios: 10 puntos por fruta, nivel cada 5 frutas, paso de 150 ms en el nivel 1, 1 vida.
- [ ] El HUD de la plataforma (puntuación, vidas, nivel) sigue sincronizado con el del canvas en las tres skins.
- [ ] Asteroides mantiene sus skins; Tetris y Arkanoid se ven igual que antes de esta spec.
- [ ] `git diff` no toca `lib/games/asteroides/`, `lib/games/tetris/`, `lib/games/arkanoid/`, `lib/game-skins.ts`, `lib/game-engine.ts`, `components/`, `public/games/snake/` ni `references/`.
- [ ] Salir y volver a entrar crea una partida nueva sin bucles duplicados (la serpiente avanza a un solo ritmo) en cualquier skin.

### Calidad

- [ ] Existen las capturas `skins-snake-{clasico,neon,retro}-1280.png` y sus `-gameover` en `.playwright-screenshots/`.
- [ ] La consola no muestra errores ni advertencias en `/juegos/snake/jugar` al cambiar entre las tres skins.
- [ ] Con la serpiente en su longitud máxima de la verificación y `neon` activo no hay tirones visibles (el cuerpo se dibuja con un solo `fill`).
- [ ] A 375 px de ancho `/juegos/snake/jugar` no tiene scroll horizontal con el selector visible.
- [ ] `npm run lint` termina sin errores ni advertencias.
- [ ] `npm run build` termina sin errores.

---

## Decisions

- **Sí:** tinte en el canvas para las frutas de `retro` (silueta `source-in` de `#b4ffc8`). Un monitor de fósforo monocromo no muestra color; la silueta conserva las 22 formas del atlas y su contraste es exacto y calculable.
- **No:** sprite sheet alternativo por skin. Añadiría hasta 585 KB por skin de un asset de terceros (ver Risks de SPEC 09), una segunda carga asíncrona y un estado de "cargando" al cambiar de skin.
- **No:** frutas dibujadas con formas del canvas. Perdería la variedad de las 22 frutas, que es la identidad del juego (decisión de SPEC 09).
- **No:** filtro `ctx.filter` (escala de grises, `sepia`) para el tinte. Su soporte en canvas no es uniforme entre navegadores; `source-in` funciona en todos.
- **Sí:** en `neon`, sprite original con halo amarillo. Las frutas a color sobre el negro ya parecen luces; el halo da a todas una silueta ≥ 3:1 aunque el sprite tenga zonas oscuras.
- **Sí:** copia teñida del tamaño de la hoja completa, creada bajo demanda y cacheada por color. Mantiene las coordenadas de `FRUITS` sin cambios y solo cuesta memoria a quien elige `retro`.
- **No:** copia teñida solo de la fila central. Ahorra memoria pero obliga a desplazar las coordenadas del atlas, que SPEC 09 portó sin cambios.
- **Sí:** cuerpo verde `#00ff88` en `clasico` y `neon`. Es el color de Snake en `games`, en su portada y en el token `--green`.
- **Sí:** cabeza cian en `neon` (rol "jugador" de los criterios comunes, como la nave de Asteroides). Marca hacia dónde va la serpiente con un tubo distinto.
- **No:** cabeza amarilla en `neon`. El amarillo es "energía" y ya es el halo de la fruta: cabeza y fruta se confundirían.
- **Sí:** títulos de fin de `neon` en `#e6e9ff` con halo de color (magenta en `GAME OVER`, amarillo en `¡TABLERO COMPLETO!`). Es el aspecto de un tubo de neón encendido y cumple 4.5:1 sobre cualquier cosa bajo el velo.
- **No:** título `GAME OVER` relleno de magenta, como en Asteroides. En Snake el velo es translúcido sobre un tablero con frutas blancas y el magenta bajaba a 2.91:1.
- **Sí:** velo de `neon` al 90 % y de `retro` al 88 %. Es lo mínimo que deja los textos secundarios ≥ 4.5:1 en el peor caso; el tablero sigue intuyéndose detrás.
- **No:** paneles opacos detrás de los textos o un borde del tablero. Son elementos nuevos y una skin solo cambia colores y efectos (sistema base).
- **Sí:** `retro` en fósforo verde con 5 colores. Es el color de Snake; Asteroides usa ámbar precisamente para dejar el verde a Snake.
- **No:** copiar la estética de un teléfono o una consola portátil concreta con pantalla verde. La skin es un estilo genérico de fósforo.
- **Sí:** damero de `neon` con `--bg` y `--bg-2`. El tablero se funde con la interfaz y el damero se intuye sin competir con la serpiente.
- **Sí:** cuerpo dibujado como un único `path` en todas las skins. Con `shadowBlur` en un `fill` por segmento, una serpiente larga (hasta 280 celdas) costaría 280 sombras por frame; el resultado visual en `clasico` es idéntico.
- **Sí:** sin glow en ojos, damero ni textos secundarios. El halo en la tipografía de 16–22 px resta nitidez y en los ojos de 3 px los borraría.
- **Sí:** `clasico` se queda con sus contrastes heredados por debajo del mínimo (casilla clara del damero y textos del overlay en el peor caso). La regla del sistema obliga a que `clasico` no cambie; se documentan en Risks.
- **Sí:** aceptar pares por debajo de 3:1 entre cabeza, cuerpo y fruta porque se distinguen por forma, como en Asteroides.
- **Sí:** doble HUD, pausa y FIN de React, y `saveScore` genérico sin cambios (decisiones cerradas de SPEC 05 y SPEC 06).

---

## Risks

| Riesgo                                                                                                                                                                                | Mitigación                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clasico` incumple dos reglas de modo oscuro heredadas de SPEC 09: casilla `#0d2119` con `L = 0.0124` (> 0.0109) y textos del overlay por debajo de 4.5:1 en el peor caso (3.47:1)    | No se corrige: `clasico` no puede cambiar. La casilla difiere de `#1a1a24` en 1.03:1 (imperceptible) y el peor caso solo ocurre si una fruta clara o la serpiente quedan bajo el texto. Si la revisión lo pide, se corrige en una spec del juego, no de skins. |
| Las frutas de `clasico` con zonas oscuras (brócoli, berenjena) pueden quedar cerca de 3:1 contra el damero                                                                            | Son sprites multicolor sin medir píxel a píxel; en `neon` el halo lo resuelve y en `retro` el tinte. Si preocupa, muestrear píxeles en las capturas de Playwright.                                                                                             |
| La copia teñida de la hoja ocupa ~6,7 MB de memoria (3790×442×4 bytes)                                                                                                                | Solo se crea al usar `retro`, una vez por color, y `destroy()` la libera. Si fuera un problema en móvil, otra spec puede recortarla a la fila central.                                                                                                         |
| Crear la copia teñida en el primer frame de `retro` provoca un tirón                                                                                                                  | Es una sola operación de `drawImage` y `fillRect`; ocurre una vez por montaje.                                                                                                                                                                                 |
| `shadowBlur` baja los FPS con la serpiente larga en `neon`                                                                                                                            | Cuerpo en un solo `fill`; sin glow en el damero (280 `fillRect`) ni en textos secundarios. Si hay tirones, bajar `effects.glow`.                                                                                                                               |
| Un `shadowBlur` sin restaurar aplica halo al damero o al HUD en `neon`                                                                                                                | Cada dibujo con glow va entre `save()`/`restore()`; un criterio verifica que el damero y el HUD no tienen halo.                                                                                                                                                |
| El halo de la serpiente en la fila 0 invade la franja del HUD                                                                                                                         | `drawHud` rellena la franja con `bg` después de la serpiente y tapa el halo.                                                                                                                                                                                   |
| En `neon` la cabeza cian y el cuerpo verde quedan en 1.01:1 entre sí                                                                                                                  | Se distinguen por forma (radio y ojos), posición y tono. Si la revisión pide más diferencia, se reabre en otra spec.                                                                                                                                           |
| El velo de `neon` al 90 % oculta casi todo el tablero en `GAME OVER`                                                                                                                  | Es la condición para que `ENTER…` cumpla 4.5:1 en el peor caso; el modal de React tapa el canvas igualmente.                                                                                                                                                   |
| `¡TABLERO COMPLETO!` no se puede ver en la verificación (277 frutas)                                                                                                                  | Se verifica por revisión de código, como en SPEC 09.                                                                                                                                                                                                           |
| Numeración: la spec nació como `01` y se renumeró al moverla a `specs/` | Resuelto: archivo `specs/12-skins-snake.md` y título "SPEC SKINS 02". |
| La spec de skins de Arkanoid (`specs/13-skins-arkanoid.md`) se escribió en paralelo y ambas tocan `GAME_META` en `lib/games/registry.ts`                                        | Cada una cambia solo su propia entrada; si se implementan en ramas distintas, resolver el conflicto de merge conservando ambas entradas.                                                                                                                       |
| Diferencias de antialiasing hacen que la comparación de `clasico` no sea píxel a píxel                                                                                                | La comparación es visual (mismos colores y formas), no un diff binario.                                                                                                                                                                                        |

---

## What is **not** in this spec

- El sistema base de skins (`specs/10-skins-sistema.md`).
- Corregir los contrastes heredados de `clasico`.
- Cambios de formas, tamaños, tipografía, textos, jugabilidad o elementos nuevos (bordes, paneles).
- Sprite sheets alternativos, frutas dibujadas con formas o animaciones.
- Persistencia de fósforo, curvatura, ruido u otros efectos de CRT además de las scanlines.
- Sonido.
- Skins de Tetris y Arkanoid.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
