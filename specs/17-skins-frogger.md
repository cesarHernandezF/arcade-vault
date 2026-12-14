# SPEC SKINS 04 — Skins de Frogger (clásico, neón y retro)

> **Status:** Implementado
> **Depends on:** `specs/10-skins-sistema.md` (SPEC SKINS 00), `specs/game-jam/frogger/01-frogger-core.md` (motor de Frogger)
> **Date:** 2026-12-14
> **Objective:** Dar a Frogger las skins `clasico` (el aspecto actual sin cambios), `neon` (autopista y río nocturnos de tubos de neón con glow sobre los tokens de la plataforma) y `retro` (monitor de fósforo aguamarina de 5 colores con scanlines), todas con contraste WCAG verificado sobre fondo oscuro.

---

## Por qué existe esta spec

Frogger es el quinto juego de la plataforma y el primero con **tres zonas de fondo distintas** (carretera, río y franjas seguras) que el jugador tiene que leer al instante: el río mata y la franja segura no. Todo se dibuja con formas del canvas (no hay `public/games/frogger/`, ni sprites ni sonidos), y sus colores están escritos a mano en `lib/games/frogger/constants.ts` y `lib/games/frogger/engine.ts`. Esta spec los saca a una paleta con nombre (`lib/games/frogger/skins.ts`), activa el selector del sistema base (`specs/10-skins-sistema.md`, ya `Implementado`) y define las tres skins con hex concretos y ratios calculadas.

El motor implementado (`lib/games/frogger/`, commit `3d2a739`) sigue el contrato de la plataforma (`createEngine`, canvas 800×600, mapa de 16×14 celdas de 40 px con una franja de HUD de 40 px). La spec del juego describe un componente React y un canvas de 640×560 que no son los que se implementaron: esta spec se basa en el código, no en ese texto.

Intención visual de cada skin (diseñadas con la guía de `/frontend-design`):

- **`clasico`**: el original sin tocar un píxel. Carretera casi negra, río azul marino, franjas verdes, coches rojo, amarillo y azul, troncos marrones y rana verde lima.
- **`neon`**: "una autopista y un río de noche, vistos desde arriba". Las zonas se funden con la interfaz (`--bg`, `--bg-2`) con un tinte azul en el río y verde en las franjas seguras. Los vehículos son tubos macizos de los tokens de la plataforma (magenta, amarillo, cian), como en la portada `cover-frogger`. Las plataformas del río (troncos y tortugas) llevan **relleno apagado y tubo brillante**: así la rana verde (`--green`, el color de Frogger en `games`) destaca a ≥ 3:1 cuando viaja sobre ellas. Las bocas destino son marcos amarillos encendidos.
- **`retro`**: un monitor monocromo de **fósforo aguamarina**. Cinco niveles de luz: fondo, agua, fósforo apagado (vehículos y plataformas), fósforo (HUD) y fósforo pálido (la rana, que es lo más brillante de la pantalla). El río se distingue por su tono de agua; la carretera, por las marcas de carril. Sin glow y con scanlines. Es un estilo genérico de pantalla de fósforo; no imita ninguna máquina comercial. El aguamarina no se ha usado en otro juego (ámbar en Asteroides, blanco-azulado en Arkanoid, verde en Snake) y encaja con el agua del río.

### Inventario de colores escritos a mano

| #   | Archivo y línea                     | Valor actual                                       | Uso                                                                             |
| --- | ----------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | `lib/games/frogger/constants.ts:58` | `#0b0b10` (`COLOR_ROAD`)                           | Filas de carretera 8–12 (`drawZones`, `engine.ts:297`)                          |
| 2   | `lib/games/frogger/constants.ts:59` | `#0a2a5e` (`COLOR_RIVER`)                          | Filas de río 1–6 (`drawZones`, `engine.ts:296`)                                 |
| 3   | `lib/games/frogger/constants.ts:60` | `#0d3b1e` (`COLOR_SAFE`)                           | Filas 0, 7 y 13 (`drawZones`, `engine.ts:295`)                                  |
| 4   | `lib/games/frogger/constants.ts:61` | `#14532d` (`COLOR_GOAL_BG`)                        | Relleno de las 5 bocas (`drawGoals`, `engine.ts:317`)                           |
| 5   | `lib/games/frogger/constants.ts:62` | `#ffd700` (`COLOR_GOAL_BORDER`)                    | Borde de las bocas (`drawGoals`, `engine.ts:319`)                               |
| 6   | `lib/games/frogger/constants.ts:63` | `#39ff14` (`COLOR_FROG`)                           | Rana (`engine.ts:405`), vidas (`engine.ts:455`), barra > 50 % (`engine.ts:465`) |
| 7   | `lib/games/frogger/constants.ts:64` | `#05050a` (`COLOR_BG`)                             | Fondo del canvas (`engine.ts:475`) y franja del HUD (`engine.ts:445`)           |
| 8   | `lib/games/frogger/constants.ts:65` | `#e6f1ff` (`COLOR_HUD`)                            | Texto del HUD (`engine.ts:447`), espera (`:493`) y `PUNTAJE` (`:499`)           |
| 9   | `lib/games/frogger/constants.ts:66` | `#8a9bb5` (`COLOR_HUD_DIM`)                        | `ENTER PARA REINICIAR` (`engine.ts:500`)                                        |
| 10  | `lib/games/frogger/constants.ts:67` | `rgba(0, 0, 0, 0.72)` (`COLOR_OVERLAY`)            | Franja de espera (`engine.ts:491`) y velo de fin (`engine.ts:496`)              |
| 11  | `lib/games/frogger/constants.ts:68` | `#ff3366` (`COLOR_DANGER`)                         | Barra ≤ 25 % (`engine.ts:465`) y título `GAME OVER` (`engine.ts:498`)           |
| 12  | `lib/games/frogger/constants.ts:69` | `["#ff3b3b", "#ffd23b", "#3b8bff"]` (`COLOR_CARS`) | Coches, por `lane.row % 3` (`drawEntity`, `engine.ts:330`)                      |
| 13  | `lib/games/frogger/constants.ts:70` | `#8d96a3` (`COLOR_TRUCK_BODY`)                     | Caja del camión (`engine.ts:341`)                                               |
| 14  | `lib/games/frogger/constants.ts:71` | `#d9dee5` (`COLOR_TRUCK_CAB`)                      | Cabina del camión (`engine.ts:343`)                                             |
| 15  | `lib/games/frogger/constants.ts:72` | `#7a4a21` (`COLOR_LOG`)                            | Relleno del tronco (`engine.ts:347`)                                            |
| 16  | `lib/games/frogger/constants.ts:73` | `#4e2d12` (`COLOR_LOG_LINE`)                       | Vetas del tronco (`engine.ts:351`)                                              |
| 17  | `lib/games/frogger/constants.ts:74` | `#2fbf5b` (`COLOR_TURTLE`)                         | Cuerpo de la tortuga visible (`engine.ts:373`)                                  |
| 18  | `lib/games/frogger/constants.ts:75` | `#1b7a3a` (`COLOR_TURTLE_SHELL`)                   | Dibujo del caparazón (`engine.ts:375`)                                          |
| 19  | `lib/games/frogger/engine.ts:302`   | `rgba(255, 255, 255, 0.25)`                        | Marcas discontinuas entre carriles de carretera                                 |
| 20  | `lib/games/frogger/engine.ts:334`   | `rgba(255,255,255,0.35)`                           | Parabrisas de los coches                                                        |
| 21  | `lib/games/frogger/engine.ts:367`   | `rgba(47, 191, 91, 0.35)`                          | Contorno discontinuo de la tortuga sumergida                                    |
| 22  | `lib/games/frogger/engine.ts:389`   | `#111`                                             | Ruedas de coches y camiones (`drawWheels`)                                      |
| 23  | `lib/games/frogger/engine.ts:423`   | `#fff`                                             | Blanco de los ojos de la rana                                                   |
| 24  | `lib/games/frogger/engine.ts:427`   | `#000`                                             | Pupilas de la rana                                                              |
| 25  | `lib/games/frogger/engine.ts:463`   | `rgba(255,255,255,0.12)`                           | Fondo (pista) de la barra de tiempo                                             |
| 26  | `lib/games/frogger/engine.ts:465`   | `#ffd23b`                                          | Barra de tiempo entre 25 % y 50 %                                               |

`entities.ts`, `levels.ts` y `collisions.ts` no tienen colores. `public/games/frogger/` no existe: no hay sprites que teñir.

---

## Scope

**In:**

- Nuevo archivo `lib/games/frogger/skins.ts` con la interfaz `FroggerSkin` y el `SkinSet` `FROGGER_SKINS` (`clasico`, `neon`, `retro`).
- Quitar de `lib/games/frogger/constants.ts` las 18 constantes `COLOR_*` (líneas 58–75); sus valores pasan a `FROGGER_SKINS.clasico`.
- Sustituir los 26 usos del inventario por tokens de la skin actual en `lib/games/frogger/engine.ts`.
- Tortugas de un grupo dibujadas como un único `path` (un `fill` por grupo) para que el glow cueste una sola sombra por grupo.
- `createEngine(canvas, events, options?)`: resuelve la skin inicial desde `options.skin` e implementa `setSkin(skin)` en caliente.
- Glow (`shadowBlur`) en `neon` y scanlines (`drawScanlines`) en `retro`, según `skin.effects`.
- Entrada `frogger: { skins: true }` en `GAME_META` (`lib/games/registry.ts`).
- Verificación con Playwright de las tres skins a 1280 px.

**Out of scope (para specs futuras):**

- El sistema base (tipos, contrato, selector, `localStorage`): es `specs/10-skins-sistema.md`.
- Corregir los contrastes heredados de `clasico` (ver "Contraste"): `clasico` no cambia por regla del sistema.
- Cambiar formas, tamaños, tipografía, textos o la disposición del mapa y del HUD del canvas.
- Añadir elementos nuevos: bordes de zona, orillas, ondas en el agua, paneles detrás de los textos.
- Sprites o sprite sheets para Frogger.
- Caché offscreen de entidades con glow (solo si la verificación detecta tirones; ver Risks).
- Cambiar la jugabilidad, velocidades, temporizador, puntuación o reglas del motor.
- Controles táctiles de Frogger (`TOUCH_MAPS`).
- Efectos extra de CRT: persistencia de fósforo, curvatura, ruido o parpadeo.
- Sonido.
- Skins de Tetris (su propia spec).
- Tests automatizados (el proyecto no tiene test runner).

---

## Data model

### `lib/games/frogger/skins.ts` (nuevo)

```ts
import type { GameSkin, SkinSet } from "@/lib/game-skins";

export interface FroggerSkin extends GameSkin {
  road: string; // filas de carretera 8–12
  river: string; // filas de río 1–6
  safe: string; // filas 0, 7 y 13
  goalBg: string; // relleno de las bocas
  laneMark: string; // marcas discontinuas entre carriles
  eyeWhite: string; // blanco de los ojos
  pupil: string; // pupilas
  cars: readonly [string, string, string]; // por lane.row % 3
  truckBody: string;
  truckCab: string;
  wheel: string;
  windshield: string; // rgba completo
  log: string; // relleno del tronco
  logLine: string; // vetas del tronco
  turtle: string; // cuerpo de la tortuga visible
  turtleShell: string; // dibujo del caparazón
  turtleSubmerged: string; // contorno discontinuo de la tortuga sumergida
  timerTrack: string; // pista de la barra de tiempo (rgba completo)
  timerWarn: string; // barra entre 25 % y 50 %
  title: string; // relleno del título GAME OVER
  overlay: string; // franja de espera y velo de fin (rgba completo)
}

export const FROGGER_SKINS = {
  clasico: {/* tabla de paletas */},
  neon: {/* ... */},
  retro: {/* ... */},
} as const satisfies SkinSet<FroggerSkin>;
```

Los tokens base de `GameSkin` se usan así en Frogger: `bg` = fondo del canvas y franja del HUD, `fg` = rana, iconos de vidas y barra de tiempo > 50 %, `accent` = borde de las bocas destino, `hud` = texto del HUD, texto de espera y línea `PUNTAJE`, `hudDim` = línea `ENTER PARA REINICIAR`, `danger` = barra de tiempo ≤ 25 % y halo del título `GAME OVER`.

### Paletas (hex concretos)

| Token               | `clasico`                       | `neon`                          | `retro`                 |
| ------------------- | ------------------------------- | ------------------------------- | ----------------------- |
| `bg`                | `#05050a`                       | `#0a0a0f`                       | `#030d0d`               |
| `road`              | `#0b0b10`                       | `#0f0f18`                       | `#030d0d`               |
| `river`             | `#0a2a5e`                       | `#031a33`                       | `#051a1c`               |
| `safe`              | `#0d3b1e`                       | `#0a1a12`                       | `#030d0d`               |
| `goalBg`            | `#14532d`                       | `#0a0a0f`                       | `#051a1c`               |
| `accent` (bocas)    | `#ffd700`                       | `#f5ff00`                       | `#d4fff6`               |
| `laneMark`          | `rgba(255, 255, 255, 0.25)`     | `#5f6490`                       | `#1c9384`               |
| `fg` (rana)         | `#39ff14`                       | `#00ff88`                       | `#d4fff6`               |
| `eyeWhite`          | `#ffffff`                       | `#e6e9ff`                       | `#d4fff6`               |
| `pupil`             | `#000000`                       | `#0a0a0f`                       | `#030d0d`               |
| `cars`              | `#ff3b3b`, `#ffd23b`, `#3b8bff` | `#ff006e`, `#f5ff00`, `#00f5ff` | `#1c9384` (×3)          |
| `truckBody`         | `#8d96a3`                       | `#8a8fb5`                       | `#1c9384`               |
| `truckCab`          | `#d9dee5`                       | `#e6e9ff`                       | `#3dffd8`               |
| `wheel`             | `#111111`                       | `#0a0a0f`                       | `#030d0d`               |
| `windshield`        | `rgba(255,255,255,0.35)`        | `rgba(10,10,15,0.45)`           | `rgba(3,13,13,0.5)`     |
| `log`               | `#7a4a21`                       | `#b8621a`                       | `#1c9384`               |
| `logLine`           | `#4e2d12`                       | `#ff9d3b`                       | `#030d0d`               |
| `turtle`            | `#2fbf5b`                       | `#00868e`                       | `#1c9384`               |
| `turtleShell`       | `#1b7a3a`                       | `#00f5ff`                       | `#030d0d`               |
| `turtleSubmerged`   | `rgba(47, 191, 91, 0.35)`       | `#00868e`                       | `#1c9384`               |
| `hud`               | `#e6f1ff`                       | `#e6e9ff`                       | `#3dffd8`               |
| `hudDim`            | `#8a9bb5`                       | `#8a8fb5`                       | `#3dffd8`               |
| `danger`            | `#ff3366`                       | `#ff006e`                       | `#d4fff6`               |
| `title`             | `#ff3366`                       | `#e6e9ff`                       | `#d4fff6`               |
| `timerTrack`        | `rgba(255,255,255,0.12)`        | `rgba(230,233,255,0.12)`        | `rgba(61,255,216,0.12)` |
| `timerWarn`         | `#ffd23b`                       | `#f5ff00`                       | `#3dffd8`               |
| `overlay`           | `rgba(0, 0, 0, 0.72)`           | `rgba(10,10,15,0.9)`            | `rgba(3,13,13,0.88)`    |
| `effects.glow`      | `0`                             | `12`                            | `0`                     |
| `effects.scanlines` | `false`                         | `false`                         | `true`                  |

Origen de los valores:

- `clasico`: los valores actuales del motor (`#111` = `#111111`, `#fff` = `#ffffff`, `#000` = `#000000`). Los `rgba` se copian con el mismo texto.
- `neon`: `--bg` `#0a0a0f`, `--bg-2` `#0f0f18`, `--green` `#00ff88`, `--cyan` `#00f5ff`, `--magenta` `#ff006e`, `--yellow` `#f5ff00`, `--ink` `#e6e9ff` e `--ink-dim` `#8a8fb5` de `app/globals.css`. Propios de Frogger: río `#031a33` (azul noche), franja segura `#0a1a12` (verde noche), marcas de carril `#5f6490` (ink-dim apagado), tronco `#b8621a` con vetas `#ff9d3b` (el naranja de los troncos de `cover-frogger`) y tortuga `#00868e` con caparazón `#00f5ff`. El velo es `--bg` al 90 %.
- `retro`: 5 colores de fósforo aguamarina. Fondo `#030d0d` (tubo apagado: carretera, franjas seguras, HUD, ruedas, pupilas, vetas y caparazón), agua `#051a1c` (río y bocas), fósforo apagado `#1c9384` (vehículos, troncos, tortugas y marcas de carril), fósforo `#3dffd8` (HUD, cabina del camión, barra en aviso) y fósforo pálido `#d4fff6` (rana, bordes de bocas, título y barra en peligro). El velo es el fondo al 88 %.

### Mapeo color escrito a mano → token

| #   | Archivo y línea   | Valor actual                        | Token de la skin                                               |
| --- | ----------------- | ----------------------------------- | -------------------------------------------------------------- |
| 1   | `constants.ts:58` | `#0b0b10`                           | `road` (la constante se elimina)                               |
| 2   | `constants.ts:59` | `#0a2a5e`                           | `river` (la constante se elimina)                              |
| 3   | `constants.ts:60` | `#0d3b1e`                           | `safe` (la constante se elimina)                               |
| 4   | `constants.ts:61` | `#14532d`                           | `goalBg` (la constante se elimina)                             |
| 5   | `constants.ts:62` | `#ffd700`                           | `accent` (la constante se elimina)                             |
| 6   | `constants.ts:63` | `#39ff14`                           | `fg` en `engine.ts:405`, `:455` y `:465`                       |
| 7   | `constants.ts:64` | `#05050a`                           | `bg` en `engine.ts:445` y `:475`                               |
| 8   | `constants.ts:65` | `#e6f1ff`                           | `hud` en `engine.ts:447`, `:493` y `:499`                      |
| 9   | `constants.ts:66` | `#8a9bb5`                           | `hudDim` en `engine.ts:500`                                    |
| 10  | `constants.ts:67` | `rgba(0, 0, 0, 0.72)`               | `overlay` en `engine.ts:491` y `:496`                          |
| 11  | `constants.ts:68` | `#ff3366`                           | `danger` en `engine.ts:465`; `title` (halo `danger`) en `:498` |
| 12  | `constants.ts:69` | `["#ff3b3b", "#ffd23b", "#3b8bff"]` | `cars[lane.row % 3]`                                           |
| 13  | `constants.ts:70` | `#8d96a3`                           | `truckBody`                                                    |
| 14  | `constants.ts:71` | `#d9dee5`                           | `truckCab`                                                     |
| 15  | `constants.ts:72` | `#7a4a21`                           | `log`                                                          |
| 16  | `constants.ts:73` | `#4e2d12`                           | `logLine`                                                      |
| 17  | `constants.ts:74` | `#2fbf5b`                           | `turtle`                                                       |
| 18  | `constants.ts:75` | `#1b7a3a`                           | `turtleShell`                                                  |
| 19  | `engine.ts:302`   | `rgba(255, 255, 255, 0.25)`         | `laneMark`                                                     |
| 20  | `engine.ts:334`   | `rgba(255,255,255,0.35)`            | `windshield`                                                   |
| 21  | `engine.ts:367`   | `rgba(47, 191, 91, 0.35)`           | `turtleSubmerged`                                              |
| 22  | `engine.ts:389`   | `#111`                              | `wheel`                                                        |
| 23  | `engine.ts:423`   | `#fff`                              | `eyeWhite`                                                     |
| 24  | `engine.ts:427`   | `#000`                              | `pupil`                                                        |
| 25  | `engine.ts:463`   | `rgba(255,255,255,0.12)`            | `timerTrack`                                                   |
| 26  | `engine.ts:465`   | `#ffd23b`                           | `timerWarn`                                                    |

Con `lane.row % 3`, las filas 9 y 12 usan `cars[0]`, la 10 usa `cars[1]` y la 11 usa `cars[2]`. El orden del array no cambia.

### Sprites

Frogger no tiene sprites: todo se dibuja con formas del canvas (decisión de la spec del juego). No hay que elegir entre tinte, sprite sheet alternativo o formas: las tres skins cambian solo colores y efectos sobre las mismas formas.

### Efectos

- **Glow (`effects.glow > 0`, solo `neon`):** `ctx.shadowBlur = skin.effects.glow` y `ctx.shadowColor` según el elemento:
  - Rana (también las ranas de las bocas ocupadas) → `fg`, solo en el cuerpo y las patas.
  - Coche → su color de `cars`. Caja del camión → `truckBody`. Cabina → `truckCab`.
  - Tronco → `logLine` (halo naranja alrededor del relleno apagado), solo en el relleno.
  - Grupo de tortugas visibles → `turtleShell`, solo en el relleno.
  - Borde de las bocas → `accent`.
  - Título `GAME OVER` → `danger`.
- **Sin glow:** zonas, marcas de carril, ruedas, parabrisas, vetas, dibujo del caparazón, tortugas sumergidas, ojos, texto del HUD, iconos de vidas, barra de tiempo, texto de espera, `PUNTAJE` y `ENTER PARA REINICIAR`. Cada dibujo con glow va entre `save()`/`restore()`; en `drawFrogShape` el `shadowBlur` vuelve a `0` antes de los ojos.
- **Tortugas en un solo `path`:** los círculos de un grupo visible se añaden a un mismo `beginPath()` (con `moveTo` al borde de cada círculo) y se rellenan con un único `fill()`; después se traza el caparazón de todos con un único `stroke()`. Los círculos (radio 15 en celdas de 40 px) no se solapan: en `clasico` el resultado es idéntico.
- **Scanlines (`effects.scanlines`, solo `retro`):** `drawScanlines(ctx, CANVAS_W, CANVAS_H)` de `lib/game-skins.ts`, como última instrucción de `draw()`, después del HUD y de los overlays.
- `clasico` no tiene glow ni scanlines.

### Motor

- `createEngine(canvas, events, options?)` guarda en el closure `let skin: FroggerSkin = FROGGER_SKINS[isSkinId(options?.skin) ? options.skin : DEFAULT_SKIN]`.
- `setSkin(id)`: si `isSkinId(id)`, cambia `skin` y, si `paused`, llama a `draw()`. Con el bucle en marcha (`ready`, `playing` o `gameover`) el siguiente frame ya usa la skin nueva. No toca estado ni emite eventos.
- `drawZones`, `drawGoals`, `drawEntity`, `drawWheels`, `drawFrogShape`, `drawHud` y `draw` leen la skin del closure.
- `restart()`, `initGame()`, el reinicio con `Enter` y `endGame()` no cambian la skin.

### Contraste WCAG (modo oscuro)

Ratios calculadas con la fórmula WCAG 2.x: luminancia relativa `L = 0.2126 R + 0.7152 G + 0.0722 B` sobre canales linealizados (`c ≤ 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055)^2.4`), y ratio `(L1 + 0.05) / (L2 + 0.05)`. Los colores con alfa se componen en sRGB contra lo que tienen debajo. Límite de fondo: `#1a1a24` tiene `L = 0.0109`.

El "peor caso" de los textos de overlay es el píxel más claro que puede quedar bajo el velo: el blanco de los ojos (`#ffffff`) en `clasico`, un coche o borde amarillo (`#f5ff00`) en `neon` y la rana (`#d4fff6`) en `retro`. La franja de espera cubre las filas 5–7 del mapa (río y franja central): su peor caso es una tortuga. En `retro` se añade la fila de scanline (texto y fondo × 0,85).

**`clasico`** (fondo `#05050a` `L = 0.0016`; carretera `#0b0b10` `L = 0.0035`; río `#0a2a5e` `L = 0.0253`; franja segura `#0d3b1e` `L = 0.0331`; boca `#14532d` `L = 0.0652`)

| Par                                                | Ratio                 | Mínimo   | Cumple                                     |
| -------------------------------------------------- | --------------------- | -------- | ------------------------------------------ |
| Río, franja segura y boca / límite `#1a1a24`       | L 0.0253–0.0652       | ≤ 0.0109 | No (heredado, ver Risks)                   |
| Rana `#39ff14` / franja segura                     | 9.32:1                | 3:1      | Sí                                         |
| Rana / carretera                                   | 14.48:1               | 3:1      | Sí                                         |
| Rana / tronco `#7a4a21`                            | 5.47:1                | 3:1      | Sí                                         |
| Rana / tortuga `#2fbf5b`                           | 1.78:1                | 3:1      | Por forma (elipse con ojos sobre círculos) |
| Coches `#ff3b3b`, `#ffd23b`, `#3b8bff` / carretera | 5.55 / 13.59 / 5.91:1 | 3:1      | Sí                                         |
| Camión `#8d96a3` y cabina `#d9dee5` / carretera    | 6.57 / 14.52:1        | 3:1      | Sí                                         |
| Tronco `#7a4a21` / río                             | 1.88:1                | 3:1      | No (heredado, ver Risks)                   |
| Tortuga `#2fbf5b` / río                            | 5.79:1                | 3:1      | Sí                                         |
| Tortuga sumergida (35 %) / río                     | 1.86:1                | 3:1      | No (heredado, ver Risks)                   |
| Borde de boca `#ffd700` / franja segura y boca     | 9.01 / 6.50:1         | 3:1      | Sí                                         |
| Marcas de carril (blanco 25 %) / carretera         | 2.16:1                | 3:1      | No (heredado, ver Risks)                   |
| HUD `#e6f1ff` / franja `#05050a`                   | 17.81:1               | 4.5:1    | Sí                                         |
| Espera `#e6f1ff` / velo sobre tortuga              | 11.87:1               | 4.5:1    | Sí                                         |
| `GAME OVER` `#ff3366` / velo sobre carretera       | 5.81:1                | 4.5:1    | Sí                                         |
| `GAME OVER` / velo sobre ojo blanco (peor)         | 2.60:1                | 4.5:1    | No (heredado, ver Risks)                   |
| `PUNTAJE` `#e6f1ff` / velo sobre ojo blanco (peor) | 8.09:1                | 4.5:1    | Sí                                         |
| `ENTER…` `#8a9bb5` / velo sobre carretera          | 7.30:1                | 4.5:1    | Sí                                         |
| `ENTER…` / velo sobre ojo blanco (peor)            | 3.27:1                | 4.5:1    | No (heredado, ver Risks)                   |

Mínimas: entidades 5.47:1 sin contar los heredados (1.88:1 el tronco sobre el río), texto 5.81:1 sobre zona (2.60:1 en el peor caso heredado).

**`neon`** (fondo `#0a0a0f` `L = 0.0032`; carretera `#0f0f18` `L = 0.0051`; río `#031a33` `L = 0.0100`; franja segura `#0a1a12` `L = 0.0085`; boca `#0a0a0f`; todos ≤ 0.0109)

| Par                                                            | Ratio                   | Mínimo | Cumple                                    |
| -------------------------------------------------------------- | ----------------------- | ------ | ----------------------------------------- |
| Rana `#00ff88` / franja segura, carretera y río                | 13.39 / 14.21 / 13.06:1 | 3:1    | Sí                                        |
| Rana / tronco `#b8621a`                                        | 3.26:1                  | 3:1    | Sí                                        |
| Rana / tortuga `#00868e`                                       | 3.26:1                  | 3:1    | Sí                                        |
| Coches `#ff006e`, `#f5ff00`, `#00f5ff` / carretera             | 4.97 / 17.41 / 14.07:1  | 3:1    | Sí                                        |
| Camión `#8a8fb5` y cabina `#e6e9ff` / carretera                | 6.06 / 15.85:1          | 3:1    | Sí                                        |
| Tronco `#b8621a` / río                                         | 4.00:1                  | 3:1    | Sí                                        |
| Vetas `#ff9d3b` / río                                          | 8.45:1                  | 3:1    | Sí                                        |
| Tortuga `#00868e` / río                                        | 4.00:1                  | 3:1    | Sí                                        |
| Caparazón `#00f5ff` / río                                      | 12.93:1                 | 3:1    | Sí                                        |
| Tortuga sumergida `#00868e` (discontinua) / río                | 4.00:1                  | 3:1    | Sí                                        |
| Borde de boca `#f5ff00` / franja segura y boca                 | 16.41 / 18.05:1         | 3:1    | Sí                                        |
| Marcas de carril `#5f6490` / carretera                         | 3.37:1                  | 3:1    | Sí                                        |
| Pupila `#0a0a0f` / ojo `#e6e9ff`                               | 16.43:1                 | 3:1    | Sí                                        |
| HUD `#e6e9ff` / franja `#0a0a0f`                               | 16.43:1                 | 4.5:1  | Sí                                        |
| Vidas `#00ff88`, aviso `#f5ff00`, peligro `#ff006e` / franja   | 14.73 / 18.05 / 5.15:1  | 3:1    | Sí                                        |
| Espera `#e6e9ff` / velo sobre caparazón cian (peor)            | 13.82:1                 | 4.5:1  | Sí                                        |
| `GAME OVER` y `PUNTAJE` `#e6e9ff` / velo sobre amarillo (peor) | 13.36:1                 | 4.5:1  | Sí                                        |
| `ENTER…` `#8a8fb5` / velo sobre carretera                      | 6.26:1                  | 4.5:1  | Sí                                        |
| `ENTER…` `#8a8fb5` / velo sobre amarillo (peor)                | 5.11:1                  | 4.5:1  | Sí                                        |
| Cabina `#e6e9ff` / caja `#8a8fb5`                              | 2.62:1                  | 3:1    | Por forma (dos partes del mismo vehículo) |

Mínimas: entidades 3.26:1 (rana sobre tronco o tortuga), contra fondo 3.37:1 (marcas de carril), texto 5.11:1 (`ENTER…` en el peor caso).

**`retro`** (fondo, carretera y franja segura `#030d0d` `L = 0.0034`; río y boca `#051a1c` `L = 0.0085`; ambos ≤ 0.0109). La cifra entre paréntesis es el peor caso con fila de scanline.

| Par                                                     | Ratio (scanline)  | Mínimo | Cumple                                    |
| ------------------------------------------------------- | ----------------- | ------ | ----------------------------------------- |
| Rana `#d4fff6` / fondo                                  | 18.21:1 (13.03:1) | 3:1    | Sí                                        |
| Rana / río                                              | 16.60:1 (12.14:1) | 3:1    | Sí                                        |
| Rana / tronco, tortuga o vehículo `#1c9384`             | 3.50:1 (3.27:1)   | 3:1    | Sí                                        |
| Vehículos, marcas de carril `#1c9384` / carretera       | 5.21:1 (3.98:1)   | 3:1    | Sí                                        |
| Troncos, tortugas y sumergidas `#1c9384` / río          | 4.74:1 (3.71:1)   | 3:1    | Sí                                        |
| Vetas y caparazón `#030d0d` / relleno `#1c9384`         | 5.21:1 (3.98:1)   | 3:1    | Sí                                        |
| Cabina `#3dffd8` / carretera                            | 15.45:1 (11.11:1) | 3:1    | Sí                                        |
| Borde de boca `#d4fff6` / boca `#051a1c`                | 16.60:1 (12.14:1) | 3:1    | Sí                                        |
| Pupila `#030d0d` / rana                                 | 18.21:1 (13.03:1) | 3:1    | Sí                                        |
| HUD y barra `#3dffd8` / franja `#030d0d`                | 15.45:1 (11.11:1) | 4.5:1  | Sí                                        |
| Espera `#3dffd8` / velo sobre tortuga                   | 13.74:1 (10.15:1) | 4.5:1  | Sí                                        |
| `GAME OVER` `#d4fff6` / velo sobre rana (peor)          | 13.75:1 (10.50:1) | 4.5:1  | Sí                                        |
| `PUNTAJE` y `ENTER…` `#3dffd8` / velo sobre rana (peor) | 11.67:1 (8.95:1)  | 4.5:1  | Sí                                        |
| Cabina `#3dffd8` / caja `#1c9384`                       | 2.97:1 (2.79:1)   | 3:1    | Por forma (dos partes del mismo vehículo) |

Mínimas: entidades 3.27:1 (rana sobre plataforma con scanline), contra fondo 3.71:1 (plataforma sobre el río con scanline), texto 8.95:1.

**Estados y tipos:**

- Tortuga visible frente a sumergida: se distinguen por patrón en las tres skins (disco relleno con caparazón frente a contorno discontinuo).
- Coche, camión, tronco y tortuga: formas distintas (rectángulo redondeado con parabrisas, caja con cabina, barra con vetas, círculos).
- Barra de tiempo (> 50 %, 25–50 %, ≤ 25 %): la longitud de la barra es la codificación principal. En `neon` los tramos están en 1.23:1 (verde/amarillo), 3.50:1 (amarillo/magenta) y 2.86:1 (verde/magenta); en `retro` el color alterna pálido / fósforo / pálido. Se acepta por la longitud, como en `clasico`.
- Colores de los coches por carril: solo decoran; todos los coches son igual de letales.

Ajustes hechos antes de escribir esta spec:

- `neon`: el título `GAME OVER` relleno de magenta quedaba en 4.19:1 sobre el amarillo bajo el velo. Pasa a relleno `#e6e9ff` con halo magenta (13.36:1), como en Snake.
- `neon`: las marcas de carril se probaron en `#4a4f75` (2.42:1) y `#565b85` (2.93:1). Quedan en `#5f6490` (3.37:1).
- `neon`: un tronco relleno de `#ff9d3b` dejaba la rana en 1.54:1. El relleno baja a `#b8621a` y el naranja pasa a las vetas y al halo. Lo mismo con la tortuga: relleno `#00868e`, cian en el caparazón y el halo.
- `retro`: el agua se probó en `#072226` (`L = 0.0133`) y `#06201f` (`L = 0.0117`), por encima del límite. Queda en `#051a1c` (`L = 0.0085`).
- `retro`: el fósforo apagado `#1f9e8f` dejaba la rana en 3.06:1 (3.01:1 con scanline). Baja a `#1c9384` (3.50:1, 3.27:1 con scanline).

---

## Implementation plan

0. Antes de escribir código, confirmar que `specs/10-skins-sistema.md` está `Implementado` (`lib/game-skins.ts` exporta `isSkinId`, `DEFAULT_SKIN` y `drawScanlines`; `CreateEngine` acepta `options`) y leer `lib/games/frogger/engine.ts`, `lib/games/frogger/constants.ts` y `lib/games/snake/engine.ts` (patrón de `setSkin`). Repetir `grep -nE "#[0-9a-fA-F]{3,6}|rgba\(" lib/games/frogger/` y comprobar que coincide con el inventario; si las líneas cambiaron, actualizar las referencias, no los valores. Tomar capturas de referencia de `/juegos/frogger/jugar` a 1280 px en estado `ready` y en `GAME OVER` (`.playwright-screenshots/skins-frogger-antes-1280.png` y `skins-frogger-antes-gameover-1280.png`). Prueba manual: ninguna (lectura y capturas).
1. Crear `lib/games/frogger/skins.ts` con `FroggerSkin` y `FROGGER_SKINS` según la tabla de paletas. Prueba manual: `npm run lint` y `npm run build` sin errores; el juego no cambia (nadie importa el archivo todavía).
2. En `engine.ts`, sustituir los usos 1 a 26 del mapeo por tokens de `FROGGER_SKINS.clasico` y quitar las 18 constantes `COLOR_*` de `constants.ts`. Sin glow ni scanlines todavía. Prueba manual: `/juegos/frogger/jugar` se ve igual que las capturas de referencia (zonas, bocas, vehículos, troncos, tortugas, rana, HUD, franja de espera y `GAME OVER`).
3. Dibujar cada grupo de tortugas visibles como un único `path` con un `fill()` y un `stroke()` del caparazón. Prueba manual: en `clasico` las tortugas se ven igual y siguen sumergiéndose con contorno discontinuo.
4. Resolver la skin inicial desde `options?.skin`, guardarla en el closure e implementar `setSkin` (redibuja si está en pausa). Prueba manual: `npm run build` sin errores; con `skins` aún sin activar el juego sigue en `clasico`.
5. Aplicar los efectos: glow según `skin.effects.glow` en los elementos de la lista, con `save()`/`restore()` y `shadowBlur = 0` antes de los ojos, y `drawScanlines` al final de `draw()` si `skin.effects.scanlines`. Prueba manual: `clasico` sigue igual a las capturas de referencia.
6. Añadir `frogger: { skins: true }` a `GAME_META` en `lib/games/registry.ts`. Prueba manual: aparece el desplegable `Skin` en el HUD, tras NIVEL; `Neon` y `Retro` cambian el canvas al instante sin reiniciar la partida; recargar conserva la elección; siguen las 3 vidas.
7. Verificar con Playwright a 1280 px las tres skins con una partida en curso (rana en la franja central, fila 7, con carretera y río visibles) y la pantalla `GAME OVER` de cada una. Guardar `.playwright-screenshots/skins-frogger-clasico-1280.png`, `skins-frogger-neon-1280.png`, `skins-frogger-retro-1280.png` y sus variantes `-gameover`. Revisar la consola sin errores. Ejecutar `npm run lint` y `npm run build`.

---

## Acceptance criteria

### Paletas y mapeo

- [ ] `lib/games/frogger/skins.ts` exporta `FroggerSkin` y `FROGGER_SKINS` con las tres skins y exactamente los valores de la tabla de paletas.
- [ ] `grep -nE "#[0-9a-fA-F]{3,6}|rgba\(" lib/games/frogger/engine.ts lib/games/frogger/constants.ts` no devuelve ningún color literal.
- [ ] `constants.ts` ya no exporta ninguna constante `COLOR_*`.
- [ ] Los 26 usos del inventario usan el token indicado en la tabla de mapeo.
- [ ] `GAME_META.frogger` es `{ skins: true }` y `/juegos/frogger/jugar` muestra el desplegable `Skin` con `Classic`, `Retro` y `Neon`.

### Contraste (modo oscuro)

- [ ] En `neon` y `retro`, el fondo y todas las zonas tienen luminancia relativa ≤ 0.0109 (`#0a0a0f`, `#0f0f18`, `#031a33`, `#0a1a12`, `#030d0d` y `#051a1c`).
- [ ] En `neon` y `retro`, rana, vehículos, troncos, tortugas (visibles y sumergidas), bordes de las bocas y marcas de carril tienen contraste ≥ 3:1 contra la zona en la que se dibujan, incluido el peor caso con scanlines en `retro`.
- [ ] En `neon` y `retro`, la rana tiene contraste ≥ 3:1 contra troncos y tortugas.
- [ ] En `neon` y `retro`, el texto del HUD, el texto de espera, `GAME OVER`, `PUNTAJE` y `ENTER PARA REINICIAR` tienen contraste ≥ 4.5:1 en el peor caso de la tabla.
- [ ] En `clasico`, los contrastes son exactamente los heredados de la tabla (no se corrigen) y cada uno por debajo del mínimo figura en Risks.
- [ ] Tortuga visible y sumergida se distinguen por patrón (relleno frente a contorno discontinuo) en las tres skins.

### Skins

- [ ] `clasico`: las capturas `skins-frogger-clasico-1280.png` y su `-gameover` coinciden con las de referencia del paso 0 (carretera casi negra, río azul marino, franjas verdes, coches rojo/amarillo/azul, rana `#39ff14`, sin glow ni scanlines).
- [ ] `neon`: río `#031a33`, franjas `#0a1a12`, carretera `#0f0f18`, coches magenta/amarillo/cian con halo, troncos `#b8621a` con vetas y halo naranja, tortugas `#00868e` con caparazón y halo cian, bocas con marco amarillo con halo, rana verde con halo y `GAME OVER` blanco con halo magenta.
- [ ] `neon`: las zonas, las marcas de carril, las ruedas, los ojos, las tortugas sumergidas, el HUD (texto, vidas y barra), el texto de espera, `PUNTAJE` y `ENTER PARA REINICIAR` no tienen halo.
- [ ] `retro`: solo se ven `#030d0d`, `#051a1c`, `#1c9384`, `#3dffd8` y `#d4fff6` (más sus mezclas por velo, antialiasing y scanlines), sin halo.
- [ ] `retro`: la rana es el elemento más claro del mapa y el río se distingue de las franjas seguras por su color de agua.
- [ ] `retro`: se ven líneas horizontales oscuras cada 3 px sobre todo el canvas, incluidos la franja del HUD y los overlays.

### Comportamiento

- [ ] Cambiar de skin en mitad de una partida no cambia puntaje, nivel, vidas, tiempo restante, posición de la rana ni de las entidades, y no abre ni cierra el modal.
- [ ] Cambiar de skin en estado `ready` redibuja el canvas con la skin nueva y la rana sigue en la salida.
- [ ] Cambiar de skin con el juego en PAUSA redibuja el canvas con la skin nueva y el juego sigue en pausa.
- [ ] Cambiar de skin en la pantalla `GAME OVER` la redibuja con la skin nueva y el modal sigue abierto.
- [ ] Tras "JUGAR DE NUEVO", `Enter` en el canvas o FIN, la skin elegida se mantiene.
- [ ] Tras elegir `Retro` y recargar, la partida nueva arranca en `retro`.
- [ ] Tras elegir una skin en el desplegable, las flechas y WASD mueven la rana.

### Regresiones

- [ ] Jugabilidad sin cambios: 3 vidas, +10 por fila nueva, +50 por boca, +200 por ronda, bonus de tiempo, ciclo de las tortugas de 3 s / 1,5 s y temporizador de 15 s en el nivel 1.
- [ ] El HUD de la plataforma (puntuación, vidas, nivel) sigue sincronizado con el del canvas en las tres skins.
- [ ] Asteroides, Snake y Arkanoid mantienen sus skins; Tetris se ve igual que antes de esta spec.
- [ ] `git diff` no toca `lib/games/asteroides/`, `lib/games/tetris/`, `lib/games/arkanoid/`, `lib/games/snake/`, `lib/game-skins.ts`, `lib/game-engine.ts`, `components/` ni `references/`.
- [ ] Salir y volver a entrar crea una partida nueva sin bucles duplicados (las entidades avanzan a un solo ritmo) en cualquier skin.

### Calidad

- [ ] Existen las capturas `skins-frogger-{clasico,neon,retro}-1280.png` y sus `-gameover` en `.playwright-screenshots/`.
- [ ] La consola no muestra errores ni advertencias en `/juegos/frogger/jugar` al cambiar entre las tres skins.
- [ ] Con `neon` activo en el nivel 1 no hay tirones visibles en el movimiento de los carriles.
- [ ] `npm run lint` termina sin errores ni advertencias.
- [ ] `npm run build` termina sin errores.

---

## Decisions

- **Sí:** solo cambian colores y efectos sobre las formas actuales. Frogger no tiene sprites; no hay nada que teñir ni sustituir.
- **No:** sprites o sprite sheets por skin. Añadiría assets y carga asíncrona a un juego que la spec del juego decidió dibujar con formas.
- **Sí:** rana `--green` `#00ff88` en `neon`. Es el color de Frogger en `games` y en `cover-frogger`.
- **No:** rana cian por el rol "jugador" de los criterios comunes. En Frogger la identidad es la rana verde; el cian pasa a las tortugas (agua) y a un carril de coches.
- **Sí:** plataformas del río con relleno apagado y tubo brillante en `neon` (tronco `#b8621a` + vetas `#ff9d3b`; tortuga `#00868e` + caparazón `#00f5ff`). La rana queda a 3.26:1 sobre ellas y el halo mantiene el aspecto de neón.
- **No:** troncos y tortugas rellenos del color brillante. La rana quedaba en 1.54:1 sobre un tronco naranja: se perdería justo cuando más importa verla.
- **Sí:** vehículos magenta, amarillo y cian en `neon`, en el orden de `cars` (rojo → magenta, amarillo → amarillo, azul → cian). Son los coches de `cover-frogger` y conservan el reparto por carril de `clasico`.
- **Sí:** camión con caja `--ink-dim` y cabina `--ink` en `neon`. Mantiene la lectura "metal gris con cabina clara" de `clasico`.
- **Sí:** zonas de `neon` casi negras con tinte (azul en el río, verde en las franjas). Cumplen el límite de `#1a1a24` y el río se sigue leyendo como agua.
- **No:** río de `neon` en un azul más vivo. Cualquier azul reconocible a simple vista supera `L = 0.0109`.
- **Sí:** título `GAME OVER` de `neon` en `#e6e9ff` con halo magenta. El relleno magenta bajaba a 4.19:1 sobre el amarillo bajo el velo; es la misma solución que Snake.
- **Sí:** velo de `neon` al 90 % y de `retro` al 88 %, como en Snake. Deja todos los textos ≥ 4.5:1 en el peor caso.
- **Sí:** `retro` en fósforo aguamarina de 5 colores. No se ha usado en otro juego (ámbar, blanco-azulado y verde ya tienen dueño) y encaja con el agua.
- **No:** copiar la estética de una recreativa o un ordenador concreto. La skin es un estilo genérico de fósforo.
- **Sí:** en `retro`, carretera y franjas seguras con el mismo color de fondo. Lo que importa distinguir es el río (mortal) de la franja segura; la carretera ya se identifica por sus marcas de carril y vehículos. Así la paleta cabe en 5 colores.
- **Sí:** en `retro`, la rana es lo más claro (`#d4fff6`) y vehículos y plataformas van en fósforo apagado. El jugador siempre encuentra su rana a ≥ 3:1 sobre lo que la rodea.
- **Sí:** en `retro`, la barra de tiempo alterna pálido / fósforo / pálido. En monocromo la información la da la longitud; el último tramo pálido avisa por brillo.
- **Sí:** tortugas de un grupo dibujadas en un solo `path`. Con glow, un `fill` por círculo costaría hasta 20 sombras por frame; el resultado en `clasico` es idéntico.
- **No:** caché offscreen de entidades con glow (como Arkanoid). Las entidades se mueven con posiciones fraccionarias y son ~70 sombras por frame, en la línea de Asteroides; se reserva para otra spec si la verificación detecta tirones.
- **Sí:** sin glow en ojos, zonas, marcas, ruedas, tortugas sumergidas ni HUD. El halo en tipografía de 16–24 px resta nitidez y la tortuga sumergida debe verse "apagada".
- **Sí:** `clasico` se queda con sus contrastes heredados por debajo del mínimo. La regla del sistema obliga a que `clasico` no cambie; se documentan en Risks.
- **Sí:** la spec se basa en el motor implementado (`lib/games/frogger/`), no en el texto de la spec del juego (componente React, canvas 640×560). El código es lo que existe.
- **Sí:** doble HUD, pausa y FIN de React, y `saveScore` genérico sin cambios (decisiones cerradas de SPEC 05 y SPEC 06).

---

## Risks

| Riesgo                                                                                                                                                                                                                                                                           | Mitigación                                                                                                                                                                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `clasico` incumple reglas de modo oscuro heredadas del motor: río, franja segura y boca con `L` de 0.0253 a 0.0652 (> 0.0109); tronco sobre río 1.88:1; tortuga sumergida 1.86:1; marcas de carril 2.16:1; `GAME OVER` 2.60:1 y `ENTER…` 3.27:1 sobre un ojo blanco bajo el velo | No se corrige: `clasico` no puede cambiar. El tronco se distingue del río por tono (marrón sobre azul) y forma; los textos solo fallan si un ojo de la rana queda justo debajo. Si la revisión lo pide, se corrige en una spec del juego, no de skins. |
| La spec del juego (`specs/game-jam/frogger/01-frogger-core.md`) sigue en `Aprobado`, no en `Implementado`, y describe otro diseño (componente React, canvas 640×560)                                                                                                             | Esta spec se basa en el código del commit `3d2a739`. Si el motor cambia antes de implementar, el paso 0 rehace el inventario con `grep` y actualiza las líneas.                                                                                        |
| Los números de línea del inventario cambian si el motor se toca antes de `/spec-impl`                                                                                                                                                                                            | El paso 0 repite el `grep`; los valores y los tokens no cambian, solo las referencias.                                                                                                                                                                 |
| `shadowBlur` baja los FPS en `neon` (~70 sombras por frame, incluidas entidades fuera del mapa recortado)                                                                                                                                                                        | Tortugas en un solo `path` por grupo; sin glow en zonas, marcas ni HUD. Si hay tirones, bajar `effects.glow` o cachear las formas en offscreen en otra spec.                                                                                           |
| Un `shadowBlur` sin restaurar aplica halo a los ojos, a las zonas o al HUD en `neon`                                                                                                                                                                                             | Cada dibujo con glow va entre `save()`/`restore()` y `shadowBlur = 0` antes de los ojos; un criterio verifica que zonas, ojos y HUD no tienen halo.                                                                                                    |
| El halo de la rana o de las bocas (fila 0) invade la franja del HUD                                                                                                                                                                                                              | `drawHud` rellena la franja con `bg` después del mapa y tapa el halo.                                                                                                                                                                                  |
| Rana y plataformas quedan en el mínimo justo (3.26:1 en `neon`, 3.27:1 en `retro` con scanline)                                                                                                                                                                                  | Están calculadas con la fórmula WCAG; además se distinguen por forma (elipse con ojos frente a barras y círculos). Si la revisión pide más margen, oscurecer `log`/`turtle` en `neon` o `#1c9384` en `retro` y recalcular contra el río.               |
| En `retro`, carretera y franja segura comparten color                                                                                                                                                                                                                            | La carretera conserva sus marcas de carril y sus vehículos; el río, que es lo que mata, tiene su propio color.                                                                                                                                         |
| En `neon`, los tramos verde y amarillo de la barra de tiempo quedan en 1.23:1 entre sí                                                                                                                                                                                           | La longitud de la barra es la codificación principal, como en `clasico`.                                                                                                                                                                               |
| `GAME_META.frogger` no existe hoy; al añadirlo con `{ skins: true }` se heredan `initialLives: 3` y `lines: false` del default                                                                                                                                                   | Coincide con `INITIAL_LIVES = 3` del motor. Un criterio verifica las 3 vidas.                                                                                                                                                                          |
| Numeración: `specs/skins/` está vacía porque las specs anteriores se movieron a `specs/`                                                                                                                                                                                         | Se usa el siguiente número de SPEC SKINS (00 sistema, 01 Asteroides, 02 Snake, 03 Arkanoid): `04`. Al moverla a `specs/` se renumera con el siguiente libre.                                                                                           |
| Diferencias de antialiasing hacen que la comparación de `clasico` no sea píxel a píxel                                                                                                                                                                                           | La comparación es visual (mismos colores y formas), no un diff binario.                                                                                                                                                                                |

---

## What is **not** in this spec

- El sistema base de skins (`specs/10-skins-sistema.md`).
- Corregir los contrastes heredados de `clasico`.
- Cambios de formas, tamaños, tipografía, textos, jugabilidad o elementos nuevos (orillas, bordes, paneles).
- Sprites, sprite sheets o caché offscreen de entidades.
- Controles táctiles de Frogger.
- Persistencia de fósforo, curvatura, ruido u otros efectos de CRT además de las scanlines.
- Sonido.
- Skins de Tetris.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
