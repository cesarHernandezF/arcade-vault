# SPEC SKINS 03 — Skins de Arkanoid (clásico, neón y retro)

> **Status:** Implementado
> **Depends on:** `specs/10-skins-sistema.md` (SPEC SKINS 00), SPEC 08 (`specs/08-arkanoid-juego.md`)
> **Date:** 2026-12-07
> **Objective:** Dar a Arkanoid las skins `clasico` (el spritesheet actual sin cambios), `neon` (ladrillos de tubo de neón con glow sobre los tokens de la plataforma) y `retro` (monitor de fósforo blanco-azulado de 4 colores con scanlines), todas con contraste WCAG verificado sobre fondo oscuro.

---

## Por qué existe esta spec

Arkanoid (SPEC 08) es el primer juego con skins que dibuja con **sprites**: ladrillos, explosiones, paleta, pelota e iconos de vidas salen de `public/games/arkanoid/spritesheet-breakout.png`. Solo el fondo, el HUD y los overlays usan colores escritos a mano. Una skin que solo cambiara esos colores dejaría los ladrillos idénticos en las tres skins, así que esta spec decide cómo se pintan las entidades fuera de `clasico`: con **formas del canvas** (rectángulos y círculos del mismo tamaño que los sprites) cuyos colores salen de la paleta.

El sistema base ya está implementado (`specs/10-skins-sistema.md`): `lib/game-skins.ts`, `options?.skin`, `setSkin?`, `GameMeta.skins` y el desplegable `Skin` del HUD. Asteroides es la referencia de cómo un motor adopta skins (`specs/11-skins-asteroides.md`).

Intención visual de cada skin (diseñadas con la guía de `/frontend-design`):

- **`clasico`**: el original sin tocar un píxel. Spritesheet pixel art con biselado, fondo negro y texto blanco.
- **`neon`**: "letrero de neón en la pared de un bar arcade". Cada ladrillo es un tubo de neón rectangular con un relleno tenue del mismo color, sobre el `--bg` de la interfaz. La paleta del jugador es cian (jugador), la pelota es amarilla (energía, como las balas de Asteroides), `GAME OVER` es magenta (amenaza) y la victoria es verde (beneficio). Los ladrillos usan los cuatro tokens más tres tonos de apoyo para que las filas se lean por color.
- **`retro`**: un monitor monocromo de fósforo **blanco-azulado**, con cuatro colores (fondo y tres intensidades), sin glow y con scanlines. Las filas se distinguen por intensidad y por estilo (ladrillo **macizo** o **hueco**), como en los terminales monocromo, sin copiar ninguna máquina comercial. Se elige blanco-azulado porque el ámbar ya es el `retro` de Asteroides y el verde es el color de Snake y de `--green`.

### Inventario de colores escritos a mano y sprites

| #   | Archivo y línea                      | Valor actual               | Uso                                                         |
| --- | ------------------------------------ | -------------------------- | ----------------------------------------------------------- |
| 1   | `lib/games/arkanoid/engine.ts:273`   | `#000`                     | Fondo del canvas (`fillRect`)                               |
| 2   | `lib/games/arkanoid/engine.ts:288`   | `#fff`                     | Texto del HUD (`Score:` y `Nivel:`)                         |
| 3   | `lib/games/arkanoid/constants.ts:30` | `rgba(0, 0, 0, 0.6)`       | Velo del overlay (`OVERLAY_BG`, usado en `engine.ts:257`)   |
| 4   | `lib/games/arkanoid/engine.ts:261`   | `#fff`                     | Título del overlay (`GAME OVER` y `¡Completaste el juego!`) |
| 5   | `lib/games/arkanoid/engine.ts:265`   | `rgba(255,255,255,0.8)`    | Puntaje del overlay (`PUNTAJE: n`)                          |
| 6   | `lib/games/arkanoid/engine.ts:268`   | `rgba(255,255,255,0.65)`   | Pista del overlay (`ENTER PARA REINICIAR`)                  |
| S1  | `lib/games/arkanoid/engine.ts:277`   | sprite `SPRITES.blocks[c]` | Ladrillos (7 colores)                                       |
| S2  | `lib/games/arkanoid/engine.ts:283`   | sprite `EXPLOSION_FRAMES`  | Explosión de 4 frames al romper un ladrillo                 |
| S3  | `lib/games/arkanoid/engine.ts:285`   | sprite `SPRITES.paddle`    | Paleta (81×14 px)                                           |
| S4  | `lib/games/arkanoid/engine.ts:286`   | sprite `SPRITES.ball`      | Pelota (16×16 px)                                           |
| S5  | `lib/games/arkanoid/engine.ts:297`   | sprite `SPRITES.ball`      | Iconos de vidas del HUD (16×16 px)                          |

`lib/games/arkanoid/sprites.ts` y `levels.ts` no tienen colores (solo coordenadas y nombres de color). En `public/games/arkanoid/` hay un único spritesheet y dos `.mp3`.

Los nombres de `BlockColor` no coinciden con el tono real del sprite, y esta spec **no** lo corrige (`clasico` no cambia):

| `BlockColor` | Fila del sprite (`sy`) | Tono real en el sprite |
| ------------ | ---------------------- | ---------------------- |
| `red`        | 176                    | rojo                   |
| `cyan`       | 192                    | verde turquesa         |
| `green`      | 208                    | azul                   |
| `magenta`    | 224                    | violeta                |
| `yellow`     | 240                    | amarillo dorado        |
| `hotpink`    | 256                    | naranja                |
| `gray`       | 288                    | piedra gris oscura     |

---

## Scope

**In:**

- Nuevo archivo `lib/games/arkanoid/skins.ts` con `ArkanoidSkin`, `BrickPaint` y el `SkinSet` `ARKANOID_SKINS` (`clasico`, `neon`, `retro`).
- Sustituir los 6 colores escritos a mano del inventario por tokens de la skin en `engine.ts` (el velo del overlay deja de leerse de `OVERLAY_BG`).
- Modo de dibujo por skin: `clasico` (`shapes: null`) dibuja los sprites como hoy; `neon` y `retro` dibujan ladrillos, explosiones, paleta, pelota e iconos de vidas con formas del canvas, con el mismo tamaño y posición que los sprites.
- Caché offscreen de ladrillos por skin (un canvas por `BlockColor`), regenerada al crear el motor y en `setSkin`.
- `createEngine(canvas, events, options?)`: resuelve la skin inicial desde `options.skin` e implementa `setSkin(skin)` en caliente.
- Glow (`shadowBlur`) en `neon` y scanlines (`drawScanlines`) en `retro`, según `skin.effects`.
- Entrada `arkanoid: { skins: true }` en `GAME_META` (`lib/games/registry.ts`).
- Verificación con Playwright de las tres skins a 1280 px.

**Out of scope (para specs futuras):**

- El sistema base (tipos, contrato, selector, `localStorage`): es `specs/10-skins-sistema.md`.
- Renombrar las claves de `BlockColor` para que coincidan con el tono del sprite.
- Spritesheets alternativos por skin o assets nuevos en `public/games/arkanoid/`.
- Cambiar tamaños, hitboxes, posiciones, tipografía, textos, niveles, física o puntuación.
- Efectos extra: estelas de la pelota, partículas, temblor de pantalla, curvatura o parpadeo de CRT.
- Sonidos distintos por skin.
- Quitar `OVERLAY_BG` de `constants.ts` (puede quedar sin uso o eliminarse; no cambia el aspecto).
- Skins de Tetris y Snake (cada una en su spec).
- Tests automatizados (el proyecto no tiene test runner).

---

## Data model

### `lib/games/arkanoid/skins.ts` (nuevo)

```ts
import type { GameSkin, SkinSet } from "@/lib/game-skins";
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

export const ARKANOID_SKINS = {
  clasico: {/* tabla de paletas */},
  neon: {/* ... */},
  retro: {/* ... */},
} as const satisfies SkinSet<ArkanoidSkin>;
```

Los tokens base de `GameSkin` se usan así en Arkanoid: `fg` = pelota e iconos de vidas, `accent` = título de victoria (`¡Completaste el juego!`), `hud` = texto del HUD, `hudDim` = pista `ENTER PARA REINICIAR`, `danger` = título `GAME OVER`.

Regla del modo de dibujo: si `skin.bricks === null`, el motor dibuja ladrillos, explosiones, paleta, pelota y vidas con el spritesheet, y **no lee** `fg` ni `paddle`. Si `skin.bricks` es un objeto, no usa el spritesheet para dibujar.

### Paletas (hex concretos)

| Token                | `clasico`                | `neon`               | `retro`             |
| -------------------- | ------------------------ | -------------------- | ------------------- |
| `bg`                 | `#000000`                | `#0a0a0f`            | `#070a12`           |
| `fg` (pelota, vidas) | `#ffffff` (no se lee)    | `#f5ff00`            | `#e6f0ff`           |
| `paddle`             | `#ffffff` (no se lee)    | `#00f5ff`            | `#e6f0ff`           |
| `accent` (victoria)  | `#ffffff`                | `#00ff88`            | `#e6f0ff`           |
| `hud`                | `#ffffff`                | `#e6e9ff`            | `#e6f0ff`           |
| `overlayScore`       | `rgba(255,255,255,0.8)`  | `#e6e9ff`            | `#e6f0ff`           |
| `hudDim`             | `rgba(255,255,255,0.65)` | `#8a8fb5`            | `#8fb4ff`           |
| `danger`             | `#ffffff`                | `#ff006e`            | `#e6f0ff`           |
| `overlay`            | `rgba(0, 0, 0, 0.6)`     | `rgba(10,10,15,0.7)` | `rgba(7,10,18,0.7)` |
| `bricks`             | `null` (sprites)         | tabla de ladrillos   | tabla de ladrillos  |
| `effects.glow`       | `0`                      | `12`                 | `0`                 |
| `effects.scanlines`  | `false`                  | `false`              | `true`              |

Ladrillos (`bricks`):

| `BlockColor` | `neon` `stroke` | `neon` `fill`       | `retro` `stroke` | `retro` `fill` | Estilo `retro` |
| ------------ | --------------- | ------------------- | ---------------- | -------------- | -------------- |
| `red`        | `#ff5a36`       | `rgba(stroke,0.15)` | `#8fb4ff`        | `#8fb4ff`      | macizo         |
| `yellow`     | `#f5ff00`       | `rgba(stroke,0.15)` | `#e6f0ff`        | `#e6f0ff`      | macizo         |
| `cyan`       | `#00f5ff`       | `rgba(stroke,0.15)` | `#8fb4ff`        | `#8fb4ff`      | macizo         |
| `magenta`    | `#ff006e`       | `rgba(stroke,0.15)` | `#e6f0ff`        | `#070a12`      | hueco          |
| `hotpink`    | `#ff4fd8`       | `rgba(stroke,0.15)` | `#8fb4ff`        | `#070a12`      | hueco          |
| `green`      | `#00ff88`       | `rgba(stroke,0.15)` | `#8fb4ff`        | `#8fb4ff`      | macizo         |
| `gray`       | `#8a8fb5`       | `rgba(stroke,0.15)` | `#4a74c8`        | `#4a74c8`      | macizo         |

En `skins.ts` el `fill` de `neon` se escribe ya resuelto con `rgba()` del sistema base (p. ej. `rgba("#ff5a36", 0.15)`), para que la skin siga siendo un objeto constante.

Origen de los valores:

- `clasico`: los valores actuales del motor. `fg` y `paddle` se rellenan con `#ffffff` solo para cumplir el tipo; con `bricks: null` no se leen.
- `neon`: `--bg` `#0a0a0f`, `--cyan` `#00f5ff`, `--magenta` `#ff006e`, `--yellow` `#f5ff00`, `--green` `#00ff88`, `--ink` `#e6e9ff` y `--ink-dim` `#8a8fb5` de `app/globals.css`. Dos tonos de apoyo para ladrillos: `#ff5a36` (rojo neón, para `red`) y `#ff4fd8` (rosa neón, para `hotpink`). `gray` reutiliza `--ink-dim` (acero apagado). Cada clave de `BlockColor` se pinta con el tono que nombra, no con el tono del sprite.
- `retro`: 4 colores. Fondo `#070a12` (tubo apagado azulado), fósforo brillante `#e6f0ff`, fósforo medio `#8fb4ff` y fósforo bajo `#4a74c8`.

### Mapeo color escrito a mano y sprite → token

| #   | Archivo y línea   | Valor actual             | Token de la skin                                             |
| --- | ----------------- | ------------------------ | ------------------------------------------------------------ |
| 1   | `engine.ts:273`   | `#000`                   | `bg`                                                         |
| 2   | `engine.ts:288`   | `#fff`                   | `hud`                                                        |
| 3   | `constants.ts:30` | `rgba(0, 0, 0, 0.6)`     | `overlay`                                                    |
| 4   | `engine.ts:261`   | `#fff`                   | `danger` (`GAME OVER`) o `accent` (`¡Completaste el juego!`) |
| 5   | `engine.ts:265`   | `rgba(255,255,255,0.8)`  | `overlayScore`                                               |
| 6   | `engine.ts:268`   | `rgba(255,255,255,0.65)` | `hudDim`                                                     |
| S1  | `engine.ts:277`   | sprite de ladrillo       | `bricks[color]` (o sprite si `bricks === null`)              |
| S2  | `engine.ts:283`   | sprite de explosión      | `bricks[color].stroke` (o sprite si `bricks === null`)       |
| S3  | `engine.ts:285`   | sprite de paleta         | `paddle` (o sprite si `bricks === null`)                     |
| S4  | `engine.ts:286`   | sprite de pelota         | `fg` (o sprite si `bricks === null`)                         |
| S5  | `engine.ts:297`   | sprite de pelota (vidas) | `fg` (o sprite si `bricks === null`)                         |

`drawOverlay(title, font)` pasa a recibir también el color del título: `drawOverlay(GAME_OVER_TEXT, OVERLAY_TITLE_FONT, skin.danger)` y `drawOverlay(WIN_TEXT, OVERLAY_WIN_FONT, skin.accent)`.

### Formas (solo `neon` y `retro`)

Todas las formas ocupan exactamente la caja que hoy ocupa el sprite. Las hitboxes no cambian.

- **Ladrillo** (caja 64×24): `fillRect` con `fill` en la caja reducida 2 px por lado (60×20) y `strokeRect` de 2 px con `stroke` en la caja reducida 3 px por lado. El hueco de 2 px por lado deja ver el fondo entre ladrillos (junta de 4 px).
- **Explosión** (150 ms, 4 frames como hoy): el contorno del ladrillo con `stroke` de su color, expandido `2 × (frame + 1)` px por lado y con alfa `1 − 0.25 × frame` (1, 0.75, 0.5, 0.25). Sin relleno.
- **Paleta** (caja 81×14): rectángulo redondeado (`roundRect`, radio 7) relleno con `paddle`.
- **Pelota** (caja 16×16): círculo de radio 8 centrado en la caja, relleno con `fg`.
- **Iconos de vidas** (caja 16×16, mismas posiciones): círculo de radio 8 con `fg`.

### Efectos

- **Glow (`effects.glow > 0`, solo `neon`):** `shadowColor` = el color de la forma y `shadowBlur = skin.effects.glow` en ladrillos (dentro de la caché), paleta, pelota, iconos de vidas y títulos `GAME OVER` y `¡Completaste el juego!`. **No** se aplica a las explosiones (efímeras), al texto del HUD, al puntaje ni a la pista del overlay. Cada dibujo con glow va entre `save()`/`restore()`.
- **Scanlines (`effects.scanlines`, solo `retro`):** `drawScanlines(c, W, H)` de `lib/game-skins.ts` como última instrucción de `draw()`, después del HUD y del overlay.
- `clasico` no tiene glow ni scanlines: el dibujo es idéntico al actual.

### Caché de ladrillos

- `buildBrickCache(skin)` crea, si `skin.bricks` no es `null`, un canvas offscreen (`document.createElement("canvas")`) por cada `BlockColor`, de `(64 + 2 × pad) × (24 + 2 × pad)` con `pad = skin.effects.glow`, y dibuja en él el ladrillo con su glow una sola vez.
- `draw()` pinta cada ladrillo vivo con `drawImage(cache[color], b.x − pad, b.y − pad)`. El coste por frame es el mismo que con sprites: no hay `shadowBlur` por ladrillo en cada frame.
- La caché se construye al crear el motor y en cada `setSkin`. Con `clasico` queda vacía.

### Motor

- `createEngine(canvas, events, options?)` guarda en el closure `let skin = ARKANOID_SKINS[isSkinId(options?.skin) ? options.skin : DEFAULT_SKIN]` y su caché.
- `setSkin(id)`: si `isSkinId(id)`, cambia `skin`, reconstruye la caché y, si `paused`, llama a `draw()`. Con el bucle en marcha (jugando, `gameover` o `win`, que siguen dibujando cada frame) el siguiente frame ya usa la skin nueva. No toca estado, sonido ni eventos.
- El bucle sigue arrancando solo cuando carga el spritesheet en las tres skins (SPEC 08). `draw()` sigue saliendo tras pintar el fondo si `sheet` es `null`.
- `restart()`, `initGame()`, `loadLevel()`, el reinicio con Enter y `endGame()` no cambian la skin.

### Contraste WCAG (modo oscuro)

Ratios calculadas con la fórmula WCAG 2.x: luminancia relativa `L = 0.2126 R + 0.7152 G + 0.0722 B` sobre canales sRGB linealizados, y ratio `(L1 + 0.05) / (L2 + 0.05)`. Los colores con alfa se calculan sobre su color efectivo compuesto. Límite de fondo: `#1a1a24` tiene `L = 0.0109`.

El texto del overlay se mide contra el fondo: el velo de cada skin compuesto sobre su propio `bg` da un color igual o más oscuro que `bg`, así que la ratio contra `bg` es el caso desfavorable en las zonas sin entidades (la franja del texto, `y` entre 250 y 385, queda debajo de los ladrillos y encima de la paleta).

**`clasico`** (fondo `#000000`, `L = 0.0000` ≤ 0.0109). Los colores de los sprites son el **tono medio estimado** de cada sprite; el paso 0 los mide con `getImageData` y actualiza la tabla si difieren.

| Par                                                   | Ratio   | Mínimo | Cumple                                             |
| ----------------------------------------------------- | ------- | ------ | -------------------------------------------------- |
| Ladrillo `red` (medido `#a42b3f`) / fondo             | 2.996:1 | 3:1    | **No**: excepción aceptada (ver Decisions y Risks) |
| Ladrillo `magenta` violeta (medido `#5c2ec6`) / fondo | 2.66:1  | 3:1    | **No**: excepción aceptada (ver Decisions y Risks) |
| Ladrillo `green` azul (medido `#498ed5`) / fondo      | 6.11:1  | 3:1    | Sí                                                 |
| Ladrillo `hotpink` naranja (medido `#d06525`) / fondo | 5.57:1  | 3:1    | Sí                                                 |
| Ladrillo `cyan` turquesa (medido `#49ab8d`) / fondo   | 7.49:1  | 3:1    | Sí                                                 |
| Ladrillo `yellow` (medido `#b69b45`) / fondo          | 7.76:1  | 3:1    | Sí                                                 |
| Ladrillo `gray` piedra (medido `#40404c`) / fondo     | 2.06:1  | 3:1    | **No**: excepción aceptada (ver Decisions y Risks) |
| Paleta (medido `#aa979c`) / fondo                     | 7.62:1  | 3:1    | Sí                                                 |
| Pelota y vidas (medido `#9897a0`) / fondo             | 7.27:1  | 3:1    | Sí                                                 |
| HUD y títulos `#ffffff` / fondo                       | 21.00:1 | 4.5:1  | Sí                                                 |
| Puntaje blanco al 80 % (≈ `#cccccc`) / fondo          | 13.08:1 | 4.5:1  | Sí                                                 |
| Pista blanco al 65 % (≈ `#a6a6a6`) / fondo            | 8.63:1  | 4.5:1  | Sí                                                 |

Mínimas: entidades 2.996:1 (`red`), 2.66:1 (`magenta`) y 2.06:1 (`gray`), las tres excepciones aceptadas, texto 8.63:1 (pista). Valores medidos en el paso 0 con `getImageData` (media de los píxeles opacos de cada sprite).

**`neon`** (fondo `#0a0a0f`, `L = 0.0031` ≤ 0.0109). La ratio de los ladrillos es la de su borde (`stroke`), que es lo que define el contorno.

| Par                                                 | Ratio   | Mínimo | Cumple                                                     |
| --------------------------------------------------- | ------- | ------ | ---------------------------------------------------------- |
| Ladrillo `magenta` `#ff006e` / fondo                | 5.15:1  | 3:1    | Sí                                                         |
| Ladrillo `gray` `#8a8fb5` / fondo                   | 6.28:1  | 3:1    | Sí                                                         |
| Ladrillo `red` `#ff5a36` / fondo                    | 6.37:1  | 3:1    | Sí                                                         |
| Ladrillo `hotpink` `#ff4fd8` / fondo                | 6.93:1  | 3:1    | Sí                                                         |
| Ladrillo `cyan` y paleta `#00f5ff` / fondo          | 14.59:1 | 3:1    | Sí                                                         |
| Ladrillo `green` `#00ff88` / fondo                  | 14.73:1 | 3:1    | Sí                                                         |
| Ladrillo `yellow`, pelota y vidas `#f5ff00` / fondo | 18.05:1 | 3:1    | Sí                                                         |
| HUD y puntaje `#e6e9ff` / fondo                     | 16.43:1 | 4.5:1  | Sí                                                         |
| Título `GAME OVER` `#ff006e` / fondo                | 5.15:1  | 4.5:1  | Sí                                                         |
| Título de victoria `#00ff88` / fondo                | 14.73:1 | 4.5:1  | Sí                                                         |
| Pista `#8a8fb5` / fondo                             | 6.28:1  | 4.5:1  | Sí                                                         |
| Pelota `#f5ff00` / paleta `#00f5ff`                 | 1.24:1  | 3:1    | Por forma (círculo de 16 px frente a barra de 81×14)       |
| Pelota `#f5ff00` / ladrillo `yellow`                | 1.00:1  | 3:1    | Por forma (círculo macizo frente a rectángulo hueco 60×20) |
| Paleta `#00f5ff` / ladrillo `cyan`                  | 1.00:1  | 3:1    | Por forma y posición (barra redondeada fija en `y = 560`)  |

Mínimas: entidades 5.15:1 (ladrillo `magenta`), texto 5.15:1 (`GAME OVER`).

**`retro`** (fondo `#070a12`, `L = 0.0030` ≤ 0.0109). La cifra entre paréntesis es el peor caso: el píxel cae en una fila de scanline (color y fondo multiplicados por 0,85).

| Par                                                                     | Ratio (peor caso) | Mínimo | Cumple |
| ----------------------------------------------------------------------- | ----------------- | ------ | ------ |
| Paleta, pelota, vidas, ladrillos `yellow` y `magenta` `#e6f0ff` / fondo | 17.23:1 (12.34:1) | 3:1    | Sí     |
| Ladrillos `red`, `cyan`, `green` y `hotpink` `#8fb4ff` / fondo          | 9.56:1 (7.02:1)   | 3:1    | Sí     |
| Ladrillo `gray` `#4a74c8` / fondo                                       | 4.36:1 (3.39:1)   | 3:1    | Sí     |
| HUD, títulos y puntaje `#e6f0ff` / fondo                                | 17.23:1 (12.34:1) | 4.5:1  | Sí     |
| Pista `#8fb4ff` / fondo                                                 | 9.56:1 (7.02:1)   | 4.5:1  | Sí     |

Mínimas: entidades 3.39:1 (ladrillo `gray` en fila de scanline), texto 7.02:1 (pista en fila de scanline).

Las explosiones son decorativas y se desvanecen (alfa hasta 0.25 en 150 ms): su ratio es la del ladrillo con alfa 1 y no se exige durante el desvanecimiento.

### Distinción entre ladrillos

En Arkanoid el color del ladrillo **no indica un tipo ni un estado**: todos se rompen de un golpe y valen 10 puntos (SPEC 08). Aun así, las skins mantienen las filas legibles:

- `neon`: siete tonos distintos (rojo, amarillo, cian, magenta, rosa, verde y acero). Los pares por debajo de 3:1 entre sí (p. ej. `red`/`magenta`, 1.24:1) se distinguen por tono.
- `retro`: con un solo fósforo, cada par de filas **adyacentes** en los 5 niveles difiere en intensidad o en estilo (macizo o hueco). Pares adyacentes de los niveles: `red`/`yellow`, `yellow`/`cyan`, `cyan`/`magenta`, `magenta`/`hotpink`, `hotpink`/`green`, `gray`/`cyan`, `cyan`/`hotpink`, `hotpink`/`yellow`, `yellow`/`magenta`, `magenta`/`green`, `green`/`yellow`, `hotpink`/`red`. Ninguno comparte intensidad y estilo a la vez.

---

## Implementation plan

0. Antes de escribir código, confirmar que `specs/10-skins-sistema.md` está `Implementado` (`lib/game-skins.ts` existe y `CreateEngine` acepta `options`). Leer `lib/games/arkanoid/engine.ts`, `sprites.ts`, `constants.ts` y `lib/game-skins.ts`, y `lib/games/asteroides/engine.ts` como referencia de `setSkin`. Tomar capturas de referencia de `/juegos/arkanoid/jugar` a 1280 px (`.playwright-screenshots/skins-arkanoid-antes-1280.png`) y de la pantalla `GAME OVER` (`-antes-gameover`). Medir con `getImageData` el color medio de cada sprite de ladrillo, la paleta y la pelota, y actualizar la tabla de `clasico` si alguna ratio cambia de lado del 3:1. Prueba manual: ninguna (lectura, capturas y medición).
1. Crear `lib/games/arkanoid/skins.ts` con `BrickPaint`, `ArkanoidSkin` y `ARKANOID_SKINS` según las tablas de paletas y ladrillos. Prueba manual: `npm run lint` y `npm run build` sin errores; el juego no cambia (nadie importa el archivo todavía).
2. En `engine.ts`, sustituir los colores 1 a 6 del mapeo por tokens de `ARKANOID_SKINS.clasico` (fondo, HUD, velo, títulos con `danger`/`accent`, puntaje y pista). Sin formas, glow ni scanlines todavía. Prueba manual: `/juegos/arkanoid/jugar` se ve igual que la captura de referencia, incluidos `GAME OVER` y el HUD.
3. En `engine.ts`, resolver la skin inicial desde `options?.skin`, guardarla en el closure e implementar `setSkin` (redibuja si está en pausa). Prueba manual: `npm run build` sin errores; con `skins` aún sin activar el juego sigue en `clasico`.
4. Añadir el dibujo con formas (ladrillos, explosiones, paleta, pelota y vidas) cuando `skin.bricks !== null`, con la caché offscreen de ladrillos construida al crear el motor y en `setSkin`. Sin glow todavía. Prueba manual: forzando `retro` en local con `options`, los ladrillos, la paleta y la pelota ocupan las mismas cajas que los sprites y la pelota rebota en los mismos sitios; revertir el forzado.
5. Aplicar los efectos: glow según `skin.effects.glow` en la caché de ladrillos, paleta, pelota, vidas y títulos, con `save()`/`restore()`, y `drawScanlines` al final de `draw()` si `skin.effects.scanlines`. Prueba manual: `clasico` sigue igual a la captura de referencia.
6. Añadir `arkanoid: { skins: true }` a `GAME_META` en `lib/games/registry.ts` sin tocar las demás entradas. Prueba manual: aparece el desplegable `Skin` en el HUD, tras NIVEL; `Neon` y `Retro` cambian el canvas al instante sin reiniciar la partida; recargar conserva la elección.
7. Verificar con Playwright a 1280 px las tres skins con una partida en curso (nivel 1 con las 6 filas, pelota en vuelo y una explosión si es posible), la pantalla `GAME OVER` y, si es viable llegar con un nivel forzado en local, la de victoria. Guardar `.playwright-screenshots/skins-arkanoid-clasico-1280.png`, `skins-arkanoid-neon-1280.png`, `skins-arkanoid-retro-1280.png` y sus variantes `-gameover`. Revisar la consola sin errores. Repetir a 375 px. Ejecutar `npm run lint` y `npm run build`.

---

## Acceptance criteria

### Paletas y mapeo

- [ ] `lib/games/arkanoid/skins.ts` exporta `BrickPaint`, `ArkanoidSkin` y `ARKANOID_SKINS` con las tres skins y exactamente los hex de las tablas de paletas y ladrillos.
- [ ] `ARKANOID_SKINS.clasico.bricks` es `null`; `neon.bricks` y `retro.bricks` tienen las 7 claves de `BlockColor`.
- [ ] `grep -nE "#[0-9a-fA-F]{3,6}|rgba\(" lib/games/arkanoid/engine.ts` no devuelve ningún color literal (solo llamadas a `rgba(` del helper con tokens de la skin, si las hay).
- [ ] Los 6 colores y los 5 usos de sprites del inventario usan el token indicado en la tabla de mapeo.
- [ ] `GAME_META.arkanoid` es `{ skins: true }` y `/juegos/arkanoid/jugar` muestra el desplegable `Skin` con `Classic`, `Retro` y `Neon`.

### Contraste (modo oscuro)

- [ ] El fondo del canvas de cada skin tiene luminancia relativa ≤ 0.0109 (`#1a1a24`): `#000000`, `#0a0a0f` y `#070a12`.
- [ ] En `neon` y `retro`, ladrillos, paleta, pelota e iconos de vidas tienen contraste ≥ 3:1 contra el fondo (tablas de contraste, incluido el peor caso con scanlines en `retro`).
- [ ] En `clasico`, todos los sprites medidos en el paso 0 tienen contraste ≥ 3:1 salvo los ladrillos `gray`, `magenta` (violeta) y `red`, que quedan documentados como excepciones.
- [ ] El texto del HUD (`Score:`, `Nivel:`), los títulos de los overlays, el puntaje y la pista tienen contraste ≥ 4.5:1 contra el fondo en las tres skins, incluido el peor caso con scanlines en `retro`.
- [ ] En `retro`, en cada nivel, dos filas adyacentes de ladrillos nunca comparten a la vez intensidad y estilo (macizo o hueco).

### Skins

- [ ] `clasico`: la captura `skins-arkanoid-clasico-1280.png` coincide con `skins-arkanoid-antes-1280.png` (sprites originales, fondo negro, texto blanco, sin glow ni scanlines).
- [ ] `neon`: fondo `#0a0a0f`, ladrillos con borde de neón de su color y relleno tenue, paleta cian, pelota y vidas amarillas, HUD `#e6e9ff`, `GAME OVER` magenta y título de victoria verde.
- [ ] `neon`: ladrillos, paleta, pelota, vidas y títulos tienen halo (`shadowBlur = 12`); el texto del HUD, el puntaje, la pista y las explosiones no lo tienen.
- [ ] `retro`: solo se ven los colores `#070a12`, `#e6f0ff`, `#8fb4ff` y `#4a74c8` (más sus mezclas por alfa y scanlines), sin halo; los ladrillos `magenta` y `hotpink` son huecos y el resto macizos.
- [ ] `retro`: se ven líneas horizontales oscuras cada 3 px sobre todo el canvas, incluido el HUD y el overlay.
- [ ] En `neon` y `retro`, la paleta mide 81×14 px, la pelota 16×16 px y cada ladrillo ocupa su caja de 64×24 px, en las mismas posiciones que en `clasico`.
- [ ] En `neon` y `retro`, romper un ladrillo muestra un contorno que se expande y se desvanece en 150 ms.

### Comportamiento

- [ ] Cambiar de skin en mitad de una partida no cambia puntaje, vidas, nivel, posición de la pelota, la paleta ni los ladrillos vivos, y no abre ni cierra el modal.
- [ ] Cambiar de skin con el juego en PAUSA redibuja el canvas con la skin nueva y el juego sigue en pausa.
- [ ] Cambiar de skin en la pantalla `GAME OVER` o de victoria la redibuja con la skin nueva y el modal sigue abierto.
- [ ] Tras perder una vida, pasar de nivel, "JUGAR DE NUEVO" o reiniciar con Enter, la skin elegida se mantiene.
- [ ] Tras elegir `Retro` y recargar, la partida nueva arranca en `retro`.
- [ ] Tras elegir una skin en el desplegable, las flechas y el ratón mueven la paleta.

### Regresiones

- [ ] Jugabilidad sin cambios: cada ladrillo suma 10 puntos, 3 vidas, 5 niveles con sus velocidades y la pelota rebota igual en las tres skins.
- [ ] Los sonidos de rebote y rotura suenan igual en las tres skins.
- [ ] El HUD de la plataforma (puntuación, vidas, nivel) sigue sincronizado con el del canvas en las tres skins.
- [ ] Asteroides conserva su selector y sus skins; Tetris y Snake se ven igual que antes de esta spec.
- [ ] `git diff` no toca `lib/games/arkanoid/levels.ts`, `lib/games/arkanoid/sprites.ts`, `public/games/arkanoid/`, `lib/games/asteroides/`, `lib/games/tetris/`, `lib/games/snake/` ni `references/`.
- [ ] Salir y volver a entrar crea una partida nueva sin bucles duplicados (la pelota no va al doble de velocidad) en cualquier skin.

### Calidad

- [ ] Existen las capturas `skins-arkanoid-{clasico,neon,retro}-1280.png` y sus variantes `-gameover` en `.playwright-screenshots/`.
- [ ] La consola no muestra errores ni advertencias en `/juegos/arkanoid/jugar` al cambiar entre las tres skins.
- [ ] En el nivel 1 con `neon`, la partida no muestra tirones visibles respecto a `clasico` (la caché evita `shadowBlur` por ladrillo y frame).
- [ ] A 375 px de ancho `/juegos/arkanoid/jugar` no tiene scroll horizontal con el selector visible.
- [ ] `npm run lint` termina sin errores ni advertencias.
- [ ] `npm run build` termina sin errores.

---

## Decisions

- **Sí:** en `neon` y `retro`, dibujar ladrillos, explosiones, paleta, pelota y vidas con **formas del canvas** del mismo tamaño que los sprites. Da colores exactos de la paleta, contraste calculable y ningún asset nuevo.
- **Sí (confirmado por el usuario, 2026-12-07):** se acepta como excepción al sistema base que `neon` y `retro` dibujen las entidades con formas del canvas en lugar de sprites.
- **No:** tinte del spritesheet en el canvas (`globalCompositeOperation = "source-atop"` sobre una copia offscreen). Conserva el sombreado y los reflejos del pixel art, así que el color final varía dentro de cada ladrillo, el contraste no se puede garantizar y el tinte de `gray` (piedra oscura) seguiría por debajo de 3:1.
- **No:** spritesheets alternativos por skin en `public/games/arkanoid/`. Añaden assets que dibujar y mantener, cargas extra y un estado de "cargando" al cambiar de skin.
- **Sí:** `bricks: null` en `clasico` como señal del modo sprite. Un solo campo decide el modo de dibujo y `clasico` sigue pasando por el mismo código que hoy.
- **Sí:** las formas respetan cajas, posiciones e hitboxes de los sprites. Cambia la representación de las entidades, no su forma de juego; el sistema base prohíbe cambiar formas y tamaños, y aquí un rectángulo sigue siendo un rectángulo de 64×24 y la pelota sigue ocupando 16×16.
- **Sí:** caché offscreen de un canvas por `BlockColor`, reconstruida en `setSkin`. Con hasta 60 ladrillos, aplicar `shadowBlur` a cada uno en cada frame es caro; con la caché el coste por frame es un `drawImage`, igual que con sprites.
- **No:** glow en tiempo real por ladrillo. Riesgo de tirones en equipos modestos sin ninguna ganancia visual.
- **Sí:** junta de 4 px entre ladrillos en `neon` y `retro` (inset de 2 px por lado). Sin ella los bordes de neón de dos ladrillos vecinos se funden en una línea gruesa y las filas macizas de `retro` se ven como una barra continua.
- **Sí:** en `neon` cada clave de `BlockColor` se pinta con el tono que nombra (`cyan` = cian), no con el tono real del sprite (`cyan` = turquesa). El código y los niveles hablan en esos nombres y la skin de neón es la que les da sentido.
- **No:** renombrar las claves de `BlockColor` para que casen con el sprite. Es un cambio de código del motor sin efecto visual y queda fuera de una spec de skins.
- **Sí:** dos tonos de apoyo en `neon` (`#ff5a36` para `red`, `#ff4fd8` para `hotpink`) y `--ink-dim` para `gray`. Los cuatro tokens no alcanzan para 7 tipos de ladrillo; los tonos nuevos son de la misma familia saturada y superan 6:1 contra el fondo.
- **Sí:** roles de color de `neon` iguales a Asteroides: cian = jugador (paleta), amarillo = energía (pelota), magenta = amenaza (`GAME OVER`), verde = beneficio (victoria). Coherencia visual entre juegos.
- **Sí:** victoria con `accent` y `GAME OVER` con `danger`, y `drawOverlay` recibe el color del título. Hoy los dos títulos comparten `#fff`; en `clasico` ambos tokens valen `#ffffff` y no cambia nada.
- **Sí:** nuevo token `overlayScore` en lugar de reutilizar `hud`. En `clasico` el puntaje del overlay es blanco al 80 % y el HUD blanco puro; con un solo token `clasico` cambiaría.
- **Sí:** `retro` monocromo de fósforo **blanco-azulado** con 4 colores. El ámbar ya es el `retro` de Asteroides y el verde es Snake y `--green`; un tercer fósforo da identidad propia a cada juego.
- **Sí:** filas de `retro` distinguidas por intensidad y estilo (macizo o hueco). Los colores de fila forman un grafo que no se puede pintar con 3 intensidades (`yellow`, `cyan`, `magenta` y `hotpink` son adyacentes entre sí), y el estilo hueco añade la cuarta variante sin salir de la paleta.
- **No:** tramas o patrones de puntos en los ladrillos de `retro`. A 60×20 px con scanlines encima se convierten en ruido.
- **No:** copiar la estética de una recreativa o consola comercial concreta. La skin es un estilo genérico de monitor de fósforo.
- **Sí:** el velo del overlay pasa a ser token de la skin, con el tono del fondo en `neon` y `retro`. Un velo negro puro sobre el fondo azulado de `retro` se vería como una mancha gris; con su propio tono el overlay compuesto sobre el fondo queda igual al fondo.
- **Sí:** el bucle sigue esperando al spritesheet también en `neon` y `retro`. Mantiene el arranque de SPEC 08 y permite volver a `clasico` en caliente sin cargas pendientes.
- **Sí (medido en el paso 0, 2026-12-07):** aceptar los ladrillos `gray` (2.06:1), `magenta` violeta (2.66:1) y `red` (2.996:1, a una milésima del mínimo) de `clasico` por debajo de 3:1. El promedio incluye el biselado oscuro; la mayor parte del ladrillo es más clara. `clasico` debe ser idéntico al original; `neon` (6.28:1) y `retro` (3.39:1 en el peor caso) lo corrigen.
- **Sí:** explosiones sin glow y exentas del mínimo de contraste mientras se desvanecen. Son efímeras (150 ms) y decorativas, como las partículas de Asteroides.
- **Sí:** doble HUD, pausa y FIN de React, y `saveScore` genérico sin cambios (decisiones cerradas de SPEC 05, SPEC 06 y SPEC 08).

---

## Risks

| Riesgo                                                                                                                                                          | Mitigación                                                                                                                                                                                              |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Los ladrillos `gray` (2.06:1), `magenta` violeta (2.66:1) y `red` (2.996:1) de `clasico` quedan por debajo de 3:1 (medido)                                      | Es el sprite original y `clasico` no puede cambiar; se documenta como excepción (medida en el paso 0). `neon` y `retro` los corrigen. Si la revisión no lo acepta, se reabre en otra spec (no en esta). |
| Los colores de los sprites de `clasico` son estimados a ojo del spritesheet                                                                                     | El paso 0 los mide con `getImageData` y actualiza la tabla antes de implementar; el criterio de `clasico` depende de esa medición.                                                                      |
| Dibujar con formas en `neon` y `retro` se lee como "cambiar sprites", que el sistema base deja fuera                                                            | Las cajas, posiciones e hitboxes son idénticas y solo cambia el color y la representación; queda razonado en Decisions para que el revisor lo confirme o lo rechace.                                    |
| Los nombres de `BlockColor` no coinciden con el tono del sprite, y al pasar de `clasico` a `neon` una fila turquesa se vuelve cian o una naranja se vuelve rosa | Es esperado: cada skin tiene su paleta. La tabla del inventario documenta la discrepancia.                                                                                                              |
| La caché de ladrillos no se reconstruye en `setSkin` y quedan ladrillos con la skin anterior                                                                    | `setSkin` reconstruye la caché antes de redibujar; un criterio verifica el cambio en caliente con ladrillos vivos.                                                                                      |
| `shadowBlur` sin restaurar aplica halo al HUD o a las explosiones en `neon`                                                                                     | Cada dibujo con glow va entre `save()`/`restore()`; un criterio verifica que el HUD, la pista y las explosiones no tienen halo.                                                                         |
| La pelota o una explosión pasan detrás del texto del HUD o del overlay y bajan el contraste del texto en ese punto                                              | Es un solapamiento de 16 px que dura unos frames; las ratios se garantizan contra el fondo, que es lo que hay detrás del texto casi siempre. Ocurre igual en `clasico` hoy.                             |
| El título `GAME OVER` magenta de `neon` (5.15:1) queda cerca del mínimo de texto                                                                                | Es texto grande (64 px, bold) y con glow; aun así cumple el mínimo de texto normal.                                                                                                                     |
| El ladrillo `gray` de `retro` baja a 3.39:1 en filas de scanline                                                                                                | Sigue ≥ 3:1; solo aparece en la fila superior del nivel 2.                                                                                                                                              |
| `roundRect` no existe en navegadores antiguos                                                                                                                   | Está disponible en todos los navegadores actuales; si la verificación lo detecta, se dibuja la paleta como rectángulo con dos arcos.                                                                    |
| La spec de Snake (`specs/12-skins-snake.md`) se escribió en paralelo y también puede tocar `GAME_META`                                                          | Cada spec añade solo su propia entrada (`arkanoid` o `snake`); al implementar la segunda, conservar la entrada de la primera. La numeración definitiva se asigna al moverlas a `specs/`.                |

---

## What is **not** in this spec

- El sistema base de skins (`specs/10-skins-sistema.md`).
- Renombrar las claves de `BlockColor` o tocar `levels.ts` y `sprites.ts`.
- Spritesheets alternativos, assets nuevos o sonidos distintos por skin.
- Cambios de tamaños, hitboxes, posiciones, tipografía, textos, niveles, física o puntuación.
- Estelas, partículas, temblor de pantalla, curvatura o parpadeo de CRT además de las scanlines.
- Skins de Tetris y Snake.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
