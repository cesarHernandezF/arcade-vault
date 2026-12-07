# SPEC SKINS 01 — Skins de Asteroides (clásico, neón y retro)

> **Status:** Implementado
> **Depends on:** `specs/10-skins-sistema.md`, SPEC 05 (`specs/05-asteroides-juego.md`)
> **Date:** 2026-12-07
> **Objective:** Dar a Asteroides las skins `clasico` (el aspecto vectorial blanco actual), `neon` (tubos de neón con glow sobre los tokens de la plataforma) y `retro` (monitor vectorial de fósforo ámbar con scanlines), todas con contraste WCAG verificado sobre fondo oscuro.

---

## Por qué existe esta spec

Asteroides (SPEC 05) es el primer juego de la plataforma y el más sencillo de vestir: todo es vectorial, dibujado con trazos del canvas, sin sprites ni assets (`public/games/asteroides/` no existe). Sus colores están escritos a mano en dos archivos y casi todos son blanco puro sobre negro. Esta spec los saca a una paleta con nombre (`lib/games/asteroides/skins.ts`), activa el selector del sistema base (`specs/10-skins-sistema.md`) y define las tres skins con hex concretos y ratios de contraste calculadas.

Intención visual de cada skin (diseñadas con la guía de `/frontend-design`):

- **`clasico`**: el original sin tocar un píxel. Blanco vectorial sobre negro, power-up cian y llama naranja.
- **`neon`**: un "tubo de neón en el vacío". Cada tipo de objeto tiene un token de la plataforma con su significado: la nave es cian (el color de Asteroides en `games`), la amenaza es magenta, la energía (balas y llama) es amarilla y el beneficio (power-up `3x`) es verde. El fondo es el mismo `--bg` de la interfaz, así el canvas se funde con el marco CRT.
- **`retro`**: un monitor vectorial monocromo de fósforo ámbar. Un solo tono en tres intensidades (pálido, ámbar y apagado) más el fondo cálido casi negro, sin glow y con scanlines. Es un estilo genérico de terminal de fósforo, no imita ninguna máquina comercial. Se elige ámbar y no verde porque el verde ya es el color de Snake y del token `--green`.

### Inventario de colores escritos a mano

| #   | Archivo y línea                        | Valor actual                 | Uso                                            |
| --- | -------------------------------------- | ---------------------------- | ---------------------------------------------- |
| 1   | `lib/games/asteroides/engine.ts:250`   | `#000`                       | Fondo del canvas (`fillRect`)                  |
| 2   | `lib/games/asteroides/engine.ts:226`   | `#fff`                       | Texto del HUD (`SCORE`, `NIVEL`)               |
| 3   | `lib/games/asteroides/engine.ts:213`   | `#fff`                       | Iconos de vidas (silueta de la nave)           |
| 4   | `lib/games/asteroides/engine.ts:235`   | `#0ff`                       | Contador del power-up en el HUD (`3x  4.2s`)   |
| 5   | `lib/games/asteroides/engine.ts:241`   | `#fff`                       | Título del overlay (`GAME OVER`)               |
| 6   | `lib/games/asteroides/engine.ts:245`   | `rgba(255,255,255,0.65)`     | Subtítulo del overlay (puntaje y reinicio)     |
| 7   | `lib/games/asteroides/entities.ts:33`  | `#fff`                       | Balas (`Bullet.draw`, relleno)                 |
| 8   | `lib/games/asteroides/entities.ts:86`  | `#fff`                       | Asteroides (`Asteroid.draw`, trazo)            |
| 9   | `lib/games/asteroides/entities.ts:126` | `#0ff`                       | Rombo del power-up (`PowerUp.draw`, trazo)     |
| 10  | `lib/games/asteroides/entities.ts:131` | `#0ff`                       | Texto `3x` del power-up                        |
| 11  | `lib/games/asteroides/entities.ts:208` | `#fff`                       | Nave (`Ship.draw`, trazo)                      |
| 12  | `lib/games/asteroides/entities.ts:225` | `rgba(255, 130, 0, 0.85)`    | Llama del propulsor                            |
| 13  | `lib/games/asteroides/entities.ts:258` | `rgba(255,255,255,${alpha})` | Partículas de explosión (alfa = vida restante) |

No hay más colores en `lib/games/asteroides/` (`constants.ts` no tiene ninguno) ni sprites en `public/games/asteroides/`.

---

## Scope

**In:**

- Nuevo archivo `lib/games/asteroides/skins.ts` con la interfaz `AsteroidesSkin` y el `SkinSet` `ASTEROIDES_SKINS` (`clasico`, `neon`, `retro`).
- Sustituir los 13 colores del inventario por tokens de la skin actual en `lib/games/asteroides/engine.ts` y `lib/games/asteroides/entities.ts`.
- Los métodos `draw` de `Bullet`, `Asteroid`, `PowerUp`, `Ship` y `Particle` reciben la skin como segundo parámetro: `draw(ctx, skin)`.
- `createEngine(canvas, events, options?)`: resuelve la skin inicial desde `options.skin` e implementa `setSkin(skin)` en caliente.
- Glow (`shadowBlur`) en la skin `neon` y scanlines (`drawScanlines`) en la skin `retro`, según `skin.effects`.
- Entrada `asteroides: { skins: true }` en `GAME_META` (`lib/games/registry.ts`).
- Verificación con Playwright de las tres skins a 1280 px.

**Out of scope (para specs futuras):**

- El sistema base (tipos, contrato, selector, `localStorage`): es `specs/10-skins-sistema.md`.
- Cambiar formas, grosores de línea (`lineWidth`), tamaños, tipografía o textos del canvas.
- Cambiar la jugabilidad, las constantes de `constants.ts`, la puntuación o la física.
- Sprites, texturas o rellenos para nave y asteroides. El juego sigue siendo vectorial.
- Efectos extra: persistencia de fósforo (estelas), curvatura de pantalla, ruido, parpadeo de CRT o vibración en las explosiones.
- Sonido.
- Skins de Tetris, Arkanoid y Snake (cada una en su spec).
- Tests automatizados (el proyecto no tiene test runner).

---

## Data model

### `lib/games/asteroides/skins.ts` (nuevo)

```ts
import type { GameSkin, SkinSet } from "@/lib/game-skins";

export interface AsteroidesSkin extends GameSkin {
  ship: string; // nave e iconos de vidas
  bullet: string; // balas
  thrust: string; // llama del propulsor (hex; el motor aplica alfa 0.85 con rgba())
  particle: string; // partículas (hex; el motor aplica el alfa de vida con rgba())
}

export const ASTEROIDES_SKINS = {
  clasico: {/* tabla de paletas */},
  neon: {/* ... */},
  retro: {/* ... */},
} as const satisfies SkinSet<AsteroidesSkin>;
```

Los tokens base de `GameSkin` se usan así en Asteroides: `fg` = asteroides, `accent` = power-up y su contador, `hud` = texto del HUD, `hudDim` = subtítulo del overlay, `danger` = título `GAME OVER`.

### Paletas (hex concretos)

| Token               | `clasico`                | `neon`    | `retro`   |
| ------------------- | ------------------------ | --------- | --------- |
| `bg`                | `#000000`                | `#0a0a0f` | `#0f0b05` |
| `fg` (asteroides)   | `#ffffff`                | `#ff006e` | `#ffb000` |
| `ship`              | `#ffffff`                | `#00f5ff` | `#ffe3a3` |
| `bullet`            | `#ffffff`                | `#f5ff00` | `#ffe3a3` |
| `accent`            | `#00ffff`                | `#00ff88` | `#ffe3a3` |
| `thrust`            | `#ff8200`                | `#f5ff00` | `#c98a1c` |
| `particle`          | `#ffffff`                | `#ff006e` | `#ffb000` |
| `hud`               | `#ffffff`                | `#e6e9ff` | `#ffb000` |
| `hudDim`            | `rgba(255,255,255,0.65)` | `#8a8fb5` | `#c98a1c` |
| `danger`            | `#ffffff`                | `#ff006e` | `#ffe3a3` |
| `effects.glow`      | `0`                      | `12`      | `0`       |
| `effects.scanlines` | `false`                  | `false`   | `true`    |

Origen de los valores:

- `clasico`: los valores actuales del motor (`#0ff` = `#00ffff`; `rgba(255, 130, 0, 0.85)` = `#ff8200` con alfa 0,85).
- `neon`: `--bg` `#0a0a0f`, `--cyan` `#00f5ff`, `--magenta` `#ff006e`, `--yellow` `#f5ff00`, `--green` `#00ff88`, `--ink` `#e6e9ff` y `--ink-dim` `#8a8fb5` de `app/globals.css`.
- `retro`: 4 colores. Fondo `#0f0b05` (negro cálido de tubo apagado), fósforo pálido `#ffe3a3` (nave, balas, power-up y título), ámbar `#ffb000` (asteroides, partículas y HUD) y ámbar apagado `#c98a1c` (llama y subtítulo).

### Mapeo color escrito a mano → token

| #   | Archivo y línea   | Valor actual              | Token de la skin                   |
| --- | ----------------- | ------------------------- | ---------------------------------- |
| 1   | `engine.ts:250`   | `#000`                    | `bg`                               |
| 2   | `engine.ts:226`   | `#fff`                    | `hud`                              |
| 3   | `engine.ts:213`   | `#fff`                    | `ship`                             |
| 4   | `engine.ts:235`   | `#0ff`                    | `accent`                           |
| 5   | `engine.ts:241`   | `#fff`                    | `danger`                           |
| 6   | `engine.ts:245`   | `rgba(255,255,255,0.65)`  | `hudDim`                           |
| 7   | `entities.ts:33`  | `#fff`                    | `bullet`                           |
| 8   | `entities.ts:86`  | `#fff`                    | `fg`                               |
| 9   | `entities.ts:126` | `#0ff`                    | `accent`                           |
| 10  | `entities.ts:131` | `#0ff`                    | `accent`                           |
| 11  | `entities.ts:208` | `#fff`                    | `ship`                             |
| 12  | `entities.ts:225` | `rgba(255, 130, 0, 0.85)` | `rgba(thrust, 0.85)`               |
| 13  | `entities.ts:258` | `rgba(255,255,255,${a})`  | `rgba(particle, alpha.toFixed(2))` |

### Efectos

- **Glow (`effects.glow > 0`, solo `neon`):** `ctx.shadowColor` = el color del trazo y `ctx.shadowBlur = skin.effects.glow` en nave, iconos de vidas, asteroides, balas, rombo y texto `3x` del power-up, llama y título `GAME OVER`. **No** se aplica a las partículas (pueden ser decenas por explosión) ni al texto del HUD ni al subtítulo (el halo resta nitidez a la tipografía de 15 px). Cada dibujo con glow va entre `save()`/`restore()` o deja `shadowBlur = 0` al terminar, para que no contamine el siguiente.
- **Scanlines (`effects.scanlines`, solo `retro`):** `drawScanlines(ctx, W, H)` de `lib/game-skins.ts`, como última instrucción de `draw()` (después del HUD y del overlay). Fila de 1 px cada 3 px con `rgba(0,0,0,0.15)`.
- `clasico` no tiene glow ni scanlines: el dibujo es idéntico al actual.

### Motor

- `createEngine(canvas, events, options?)` guarda en el closure `let skin = ASTEROIDES_SKINS[isSkinId(options?.skin) ? options.skin : DEFAULT_SKIN]`.
- `setSkin(id)`: si `isSkinId(id)` cambia `skin` y, si `paused`, llama a `draw()`. Con el bucle en marcha (jugando, muerto o en game over) el siguiente frame ya usa la skin nueva. No toca estado ni emite eventos.
- `drawHUD`, `drawLifeIcon`, `drawOverlay` y `draw` leen la skin del closure. Las entidades la reciben por parámetro y no la guardan.
- `restart()`, `initGame()`, `nextLevel()` y el reinicio con Espacio no cambian la skin.

### Contraste WCAG (modo oscuro)

Ratios calculadas con la fórmula WCAG 2.x: luminancia relativa `L = 0.2126 R + 0.7152 G + 0.0722 B` sobre canales linealizados, y ratio `(L1 + 0.05) / (L2 + 0.05)`. Los colores con alfa se calculan sobre su color efectivo compuesto contra el fondo. Límite de fondo: `#1a1a24` tiene `L = 0.0109`.

**`clasico`** (fondo `#000000`, `L = 0.0000` ≤ 0.0109)

| Par                                            | Ratio   | Mínimo | Cumple                                                       |
| ---------------------------------------------- | ------- | ------ | ------------------------------------------------------------ |
| Asteroides `#ffffff` / fondo                   | 21.00:1 | 3:1    | Sí                                                           |
| Nave, vidas y balas `#ffffff` / fondo          | 21.00:1 | 3:1    | Sí                                                           |
| Power-up `#00ffff` / fondo                     | 16.75:1 | 3:1    | Sí                                                           |
| Llama `#ff8200` al 85 % (≈ `#d96e00`) / fondo  | 6.48:1  | 3:1    | Sí                                                           |
| HUD `#ffffff` / fondo                          | 21.00:1 | 4.5:1  | Sí                                                           |
| Contador `3x` `#00ffff` / fondo                | 16.75:1 | 4.5:1  | Sí                                                           |
| Título `#ffffff` / fondo                       | 21.00:1 | 4.5:1  | Sí                                                           |
| Subtítulo blanco al 65 % (≈ `#a6a6a6`) / fondo | 8.63:1  | 4.5:1  | Sí                                                           |
| Power-up `#00ffff` / asteroides `#ffffff`      | 1.25:1  | 3:1    | Por forma (rombo con texto `3x` frente a polígono irregular) |
| Nave / asteroides (mismo `#ffffff`)            | 1.00:1  | 3:1    | Por forma (triángulo con muesca frente a polígono)           |

Mínimas: entidades 6.48:1 (llama), texto 8.63:1 (subtítulo).

**`neon`** (fondo `#0a0a0f`, `L = 0.0032` ≤ 0.0109)

| Par                                       | Ratio   | Mínimo | Cumple                                                      |
| ----------------------------------------- | ------- | ------ | ----------------------------------------------------------- |
| Asteroides `#ff006e` / fondo              | 5.15:1  | 3:1    | Sí                                                          |
| Nave y vidas `#00f5ff` / fondo            | 14.58:1 | 3:1    | Sí                                                          |
| Balas `#f5ff00` / fondo                   | 18.05:1 | 3:1    | Sí                                                          |
| Power-up `#00ff88` / fondo                | 14.73:1 | 3:1    | Sí                                                          |
| Llama `#f5ff00` al 85 % / fondo           | 12.97:1 | 3:1    | Sí                                                          |
| HUD `#e6e9ff` / fondo                     | 16.43:1 | 4.5:1  | Sí                                                          |
| Contador `3x` `#00ff88` / fondo           | 14.73:1 | 4.5:1  | Sí                                                          |
| Título `#ff006e` / fondo                  | 5.15:1  | 4.5:1  | Sí                                                          |
| Subtítulo `#8a8fb5` / fondo               | 6.28:1  | 4.5:1  | Sí                                                          |
| Balas `#f5ff00` / asteroides `#ff006e`    | 3.50:1  | 3:1    | Sí                                                          |
| Nave `#00f5ff` / asteroides `#ff006e`     | 2.83:1  | 3:1    | Por forma y tono (triángulo cian frente a polígono magenta) |
| Power-up `#00ff88` / asteroides `#ff006e` | 2.86:1  | 3:1    | Por forma y tono (rombo con `3x` frente a polígono)         |
| Power-up `#00ff88` / nave `#00f5ff`       | 1.01:1  | 3:1    | Por forma (rombo con `3x` frente a triángulo)               |

Mínimas: entidades 5.15:1 (asteroides), texto 5.15:1 (título).

**`retro`** (fondo `#0f0b05`, `L = 0.0035` ≤ 0.0109). La segunda cifra es el peor caso: el píxel cae en una fila de scanline (color y fondo multiplicados por 0,85).

| Par                                              | Ratio (peor caso) | Mínimo | Cumple                                                              |
| ------------------------------------------------ | ----------------- | ------ | ------------------------------------------------------------------- |
| Asteroides y partículas `#ffb000` / fondo        | 10.71:1 (7.82:1)  | 3:1    | Sí                                                                  |
| Nave, vidas, balas y power-up `#ffe3a3` / fondo  | 15.67:1 (11.27:1) | 3:1    | Sí                                                                  |
| Llama `#c98a1c` al 85 % / fondo                  | 5.07:1 (3.89:1)   | 3:1    | Sí                                                                  |
| HUD `#ffb000` / fondo                            | 10.71:1 (7.82:1)  | 4.5:1  | Sí                                                                  |
| Contador `3x` y título `#ffe3a3` / fondo         | 15.67:1 (11.27:1) | 4.5:1  | Sí                                                                  |
| Subtítulo `#c98a1c` / fondo                      | 6.67:1 (5.00:1)   | 4.5:1  | Sí                                                                  |
| Nave y power-up `#ffe3a3` / asteroides `#ffb000` | 1.46:1            | 3:1    | Por forma (monocromo: triángulo y rombo con `3x` frente a polígono) |

Mínimas: entidades 3.89:1 (llama en fila de scanline), texto 5.00:1 (subtítulo en fila de scanline).

Ajuste hecho antes de escribir esta spec: el subtítulo de `retro` se propuso primero en `#b8790f` (5.40:1 limpio, pero 4.12:1 en fila de scanline, por debajo de 4.5:1). Se subió a `#c98a1c`.

Las partículas son decorativas y se desvanecen hasta alfa 0: su ratio se da con alfa 1 y no se exige durante el desvanecimiento.

---

## Implementation plan

0. Antes de escribir código, confirmar que `specs/10-skins-sistema.md` está `Implementado` (`lib/game-skins.ts` existe y `CreateEngine` acepta `options`). Leer `lib/games/asteroides/engine.ts`, `lib/games/asteroides/entities.ts` y `lib/game-skins.ts`. Tomar capturas de referencia de `/juegos/asteroides/jugar` a 1280 px en `.playwright-screenshots/skins-asteroides-antes-1280.png`. Prueba manual: ninguna (lectura y capturas).
1. Crear `lib/games/asteroides/skins.ts` con `AsteroidesSkin` y `ASTEROIDES_SKINS` según la tabla de paletas. Prueba manual: `npm run lint` y `npm run build` sin errores; el juego no cambia (nadie importa el archivo todavía).
2. Cambiar `draw(ctx)` por `draw(ctx, skin: AsteroidesSkin)` en las cinco clases de `entities.ts` y sustituir los colores 7 a 13 del mapeo. En `engine.ts`, sustituir los colores 1 a 6 y pasar siempre `ASTEROIDES_SKINS.clasico`. Sin glow ni scanlines todavía. Prueba manual: `/juegos/asteroides/jugar` se ve igual que la captura de referencia (nave, asteroides, power-up, llama, explosión, HUD y `GAME OVER`).
3. En `engine.ts`, resolver la skin inicial desde `options?.skin`, guardarla en el closure e implementar `setSkin` (redibuja si está en pausa). Prueba manual: `npm run build` sin errores; con `skins` aún en `false` el juego sigue en `clasico`.
4. Aplicar los efectos: glow según `skin.effects.glow` en las entidades y el título listados en "Efectos", con `shadowBlur` restaurado a 0, y `drawScanlines` al final de `draw()` si `skin.effects.scanlines`. Prueba manual: `clasico` sigue igual a la captura de referencia.
5. Añadir `asteroides: { skins: true }` a `GAME_META` en `lib/games/registry.ts`. Prueba manual: aparece el desplegable `Skin` en el HUD, tras NIVEL; `Neon` y `Retro` cambian el canvas al instante sin reiniciar la partida; recargar conserva la elección.
6. Verificar con Playwright a 1280 px las tres skins con una partida en curso (nave propulsando, al menos un power-up visible si es posible y una explosión) y la pantalla `GAME OVER` de cada una. Guardar `.playwright-screenshots/skins-asteroides-clasico-1280.png`, `skins-asteroides-neon-1280.png`, `skins-asteroides-retro-1280.png` y sus variantes `-gameover`. Revisar la consola sin errores. Repetir a 375 px. Ejecutar `npm run lint` y `npm run build`.

---

## Acceptance criteria

### Paletas y mapeo

- [ ] `lib/games/asteroides/skins.ts` exporta `AsteroidesSkin` y `ASTEROIDES_SKINS` con las tres skins y exactamente los hex de la tabla de paletas.
- [ ] `grep -nE "#[0-9a-fA-F]{3,6}|rgba\(" lib/games/asteroides/engine.ts lib/games/asteroides/entities.ts` no devuelve ningún color literal (solo llamadas a `rgba(` del helper con tokens de la skin).
- [ ] Los 13 colores del inventario usan el token indicado en la tabla de mapeo.
- [ ] `GAME_META.asteroides` es `{ skins: true }` y `/juegos/asteroides/jugar` muestra el desplegable `Skin` con `Classic`, `Retro` y `Neon`.

### Contraste (modo oscuro)

- [ ] El fondo del canvas de cada skin tiene luminancia relativa ≤ 0.0109 (`#1a1a24`): `#000000`, `#0a0a0f` y `#0f0b05`.
- [ ] Nave, asteroides, balas, power-up, llama e iconos de vidas tienen contraste ≥ 3:1 contra el fondo en las tres skins (tablas de contraste, incluido el peor caso con scanlines en `retro`).
- [ ] El texto del HUD (`SCORE`, `NIVEL`, contador `3x`), el título `GAME OVER` y su subtítulo tienen contraste ≥ 4.5:1 contra el fondo en las tres skins, incluido el peor caso con scanlines en `retro`.
- [ ] Los pares de entidades con contraste menor de 3:1 entre sí (nave, power-up y asteroides) se distinguen por forma: triángulo con muesca, rombo con texto `3x` y polígono irregular, sin cambios de forma entre skins.

### Skins

- [ ] `clasico`: la captura `skins-asteroides-clasico-1280.png` coincide con `skins-asteroides-antes-1280.png` (fondo negro, trazos blancos, power-up cian, llama naranja, sin glow ni scanlines).
- [ ] `neon`: fondo `#0a0a0f`, nave e iconos de vidas cian, asteroides y partículas magenta, balas y llama amarillas, power-up y contador `3x` verdes, HUD `#e6e9ff` y `GAME OVER` magenta.
- [ ] `neon`: nave, asteroides, balas, power-up, llama, iconos de vidas y título tienen halo (`shadowBlur = 12`); el texto del HUD, el subtítulo y las partículas no lo tienen.
- [ ] `retro`: solo se ven los colores `#0f0b05`, `#ffe3a3`, `#ffb000` y `#c98a1c` (más sus mezclas por alfa y scanlines), sin halo.
- [ ] `retro`: se ven líneas horizontales oscuras cada 3 px sobre todo el canvas, incluido el HUD y el overlay.

### Comportamiento

- [ ] Cambiar de skin en mitad de una partida no cambia puntaje, vidas, nivel, posiciones ni el power-up activo, y no abre ni cierra el modal.
- [ ] Cambiar de skin con el juego en PAUSA redibuja el canvas con la skin nueva y el juego sigue en pausa.
- [ ] Cambiar de skin en la pantalla `GAME OVER` la redibuja con la skin nueva y el modal sigue abierto.
- [ ] Tras perder una vida, pasar de nivel, "JUGAR DE NUEVO" o reiniciar con Espacio, la skin elegida se mantiene.
- [ ] Tras elegir `Retro` y recargar, la partida nueva arranca en `retro`.
- [ ] Tras hacer clic en una skin, `Space` dispara y las flechas giran y propulsan la nave.

### Regresiones

- [ ] Jugabilidad sin cambios: destruir asteroides de tamaño 3, 2 y 1 suma 20, 50 y 100 puntos; 3 vidas; el power-up dura 5 s.
- [ ] El HUD de la plataforma (puntuación, vidas, nivel) sigue sincronizado con el del canvas en las tres skins.
- [ ] Tetris, Arkanoid y Snake no muestran selector y se ven igual que antes.
- [ ] `git diff` no toca `lib/games/asteroides/constants.ts`, `lib/games/tetris/`, `lib/games/arkanoid/`, `lib/games/snake/` ni `references/`.
- [ ] Salir y volver a entrar crea una partida nueva sin bucles duplicados (un disparo crea una sola bala) en cualquier skin.

### Calidad

- [ ] Existen las capturas `skins-asteroides-{clasico,neon,retro}-1280.png` en `.playwright-screenshots/`.
- [ ] La consola no muestra errores ni advertencias en `/juegos/asteroides/jugar` al cambiar entre las tres skins.
- [ ] A 375 px de ancho `/juegos/asteroides/jugar` no tiene scroll horizontal con el selector visible.
- [ ] `npm run lint` termina sin errores ni advertencias.
- [ ] `npm run build` termina sin errores.

---

## Decisions

- **Sí:** Asteroides sigue dibujado con formas del canvas en las tres skins. No tiene sprites y su identidad es vectorial; la skin solo cambia colores y efectos.
- **No:** sprite sheet alternativo por skin. Añadiría assets, carga asíncrona y un estado de "cargando" a un juego que hoy no tiene ninguno.
- **No:** tinte de sprites en el canvas. No aplica: no hay sprites que teñir.
- **Sí:** las entidades reciben la skin por parámetro en `draw(ctx, skin)`. Sigue el patrón de SPEC 05 (`draw(ctx)`, `update(dt, keys)`): las clases no conocen el motor ni guardan estado global.
- **No:** guardar la skin en cada entidad al crearla. Un cambio en caliente obligaría a recorrer todas las entidades vivas.
- **Sí:** `fg` = asteroides. Son la entidad principal y más numerosa del juego.
- **Sí:** iconos de vidas con el token `ship`. Son la silueta de la nave y deben leerse como "naves que te quedan".
- **Sí:** título `GAME OVER` con `danger`. En `neon` y `retro` el fin de partida se distingue del HUD; en `clasico` `danger` vale `#ffffff` y no cambia nada.
- **Sí:** `neon` con un significado por color: cian = jugador, magenta = amenaza, amarillo = energía, verde = beneficio. Con cuatro tokens se leen los cuatro roles del juego sin texto.
- **No:** asteroides cian y nave magenta en `neon`. Asteroides usa `color: cyan` en `games` y la nave es lo que el jugador sigue con la vista: el cian le corresponde.
- **Sí:** fondo de `neon` igual a `--bg` (`#0a0a0f`). El canvas se funde con la interfaz y el neón resalta más que sobre negro puro.
- **Sí:** glow de 12 px en `neon`, sin glow en partículas ni en el texto del HUD. Las partículas pueden ser decenas por explosión (`shadowBlur` es caro) y el halo resta nitidez a la tipografía de 15 px.
- **No:** glow distinto por entidad. Un único valor en `effects.glow` es suficiente para este juego y mantiene el tipo del sistema base simple.
- **Sí:** `retro` monocromo ámbar con 4 colores. Un monitor vectorial de fósforo es la estética natural de un juego vectorial, y el monocromo deja claro que la diferencia entre entidades es de forma.
- **No:** fósforo verde en `retro`. El verde ya es el color de Snake y del token `--green`; el ámbar diferencia Asteroides.
- **No:** copiar la estética de una recreativa vectorial comercial concreta. La skin es un estilo genérico de pantalla de fósforo.
- **Sí:** scanlines encima del HUD y del overlay, con el contraste calculado en el peor caso. Es como se ve un CRT real y el texto sigue ≥ 4.5:1.
- **Sí:** subtítulo de `retro` en `#c98a1c` en lugar de `#b8790f`. El primero cumple 4.5:1 también en filas de scanline (5.00:1); el segundo bajaba a 4.12:1.
- **No:** cambiar `lineWidth` en `retro` o `neon` para que el trazo "brille" más. Cambiar grosores es cambiar formas y queda fuera del sistema de skins.
- **Sí:** aceptar pares de entidades por debajo de 3:1 entre sí (nave/asteroide en `neon`, todo en `retro` y `clasico`) porque se distinguen por forma. La regla del sistema lo permite y `clasico` no puede cambiar.
- **Sí:** las partículas no entran en el mínimo de contraste mientras se desvanecen. Son decorativas y su alfa llega a 0 por diseño.
- **Sí:** doble HUD, pausa y FIN de React, y `saveScore` genérico sin cambios (decisiones cerradas de SPEC 05 y SPEC 06).

---

## Risks

| Riesgo                                                                                                         | Mitigación                                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `clasico` deja de ser idéntico por un detalle de formato (`#0ff` frente a `#00ffff`, espacios en `rgba`)       | Son colores equivalentes para el canvas; el paso 2 compara contra la captura de referencia antes de añadir efectos.                                                |
| `shadowBlur` baja los FPS en niveles altos (hasta `3 + nivel` asteroides grandes que se dividen en 4 pequeños) | Glow solo en trazos, no en partículas; la verificación del paso 6 incluye una explosión y un nivel con muchos asteroides. Si hay tirones, bajar `glow` en la skin. |
| Un `shadowBlur` sin restaurar aplica halo al HUD o a las partículas en `neon`                                  | Cada dibujo con glow va entre `save()`/`restore()`; un criterio verifica que el HUD y las partículas no tienen halo.                                               |
| En `neon` la nave cian y los asteroides magenta quedan en 2.83:1 entre sí                                      | Se distinguen por forma y por tono (complementarios); cada uno supera 5:1 contra el fondo. Si la revisión lo pide, se acepta como está o se reabre en otra spec.   |
| El título magenta de `neon` (5.15:1) queda cerca del mínimo de 4.5:1 para texto                                | Es texto grande (46 px, bold) y con glow; aun así cumple el mínimo de texto normal.                                                                                |
| La llama de `retro` en fila de scanline baja a 3.89:1                                                          | Sigue ≥ 3:1. Es un elemento intermitente (parpadea al azar en el original).                                                                                        |
| El power-up parpadea al final de su vida y puede no salir en las capturas                                      | La captura con power-up es "si es posible"; los colores del power-up se verifican también en el contador `3x` del HUD.                                             |
| Diferencias de antialiasing entre navegadores hacen que la comparación de capturas no sea píxel a píxel        | La comparación de `clasico` es visual (mismos colores y formas), no un diff binario.                                                                               |

---

## What is **not** in this spec

- El sistema base de skins (`specs/10-skins-sistema.md`).
- Cambios de formas, grosores, tamaños, tipografía, textos o jugabilidad.
- Sprites, texturas, estelas de fósforo, curvatura de pantalla u otros efectos de CRT además de las scanlines.
- Sonido.
- Skins de Tetris, Arkanoid y Snake.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
