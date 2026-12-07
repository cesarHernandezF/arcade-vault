# SPEC SKINS 00 — Sistema base de skins de juego

> **Status:** Implementado
> **Depends on:** SPEC 05, SPEC 07
> **Date:** 2026-12-07
> **Objective:** Añadir a la plataforma un sistema opcional y retrocompatible de skins visuales (`clasico`, `neon`, `retro`) por juego, con tipos y paletas compartidas, una extensión opcional del contrato de motores y un selector en `/juegos/[id]/jugar` que recuerda la elección en `localStorage`.

---

## Por qué existe esta spec

Los cuatro motores (Asteroides, Tetris, Arkanoid y Snake) escriben sus colores a mano dentro de `draw`. No hay forma de cambiar su aspecto sin tocar el motor, y la plataforma no tiene un lugar donde el jugador elija cómo se ve un juego. Esta spec define la infraestructura común. Las paletas concretas de cada juego van en su propia spec (`specs/skins/NN-skins-<id>.md`), una por juego.

Se apoya en dos piezas que ya existen:

- El contrato `createEngine(canvas, events)` de `lib/game-engine.ts` (SPEC 05).
- `GAME_META` y `DEFAULT_GAME_META` en `lib/games/registry.ts` (SPEC 07), que ya declaran metadatos opcionales por juego.

Brechas con el código actual y su resolución:

| Brecha                                           | Resolución                                                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| El motor no recibe opciones al crearse           | Tercer parámetro opcional `options?: EngineOptions` en `CreateEngine`. Los motores actuales lo ignoran.       |
| No se puede cambiar el aspecto con el juego vivo | Método opcional `setSkin?(skin)` en `GameEngine`. Solo lo implementan los motores con skins.                  |
| La plataforma no sabe qué juegos tienen skins    | Campo `skins: boolean` en `GameMeta`, `false` por defecto.                                                    |
| No hay selector ni persistencia                  | Desplegable `<select>` en el HUD de `GamePlayer` y clave `av-skin:<id>` en `localStorage`, leída tras el montaje con try/catch. |
| Cada juego reinventaría las scanlines y `rgba`   | Helpers compartidos `rgba(hex, alpha)` y `drawScanlines(ctx, w, h)` en `lib/game-skins.ts`.                   |

---

## Scope

**In:**

- Nuevo módulo `lib/game-skins.ts`: tipo `SkinId`, lista `SKIN_IDS`, `DEFAULT_SKIN`, etiquetas `SKIN_LABELS`, interfaces `GameSkin` y `SkinEffects`, tipo `SkinSet`, guarda `isSkinId`, `skinStorageKey`, y los helpers `rgba` y `drawScanlines`.
- Extensión opcional del contrato en `lib/game-engine.ts`: `EngineOptions`, tercer parámetro `options?` en `CreateEngine` y método opcional `setSkin?` en `GameEngine`.
- Campo `skins` en `GameMeta` y `DEFAULT_GAME_META` (`lib/games/registry.ts`), con `false` por defecto. Esta spec no activa `skins` en ningún juego.
- `components/game-canvas.tsx`: prop opcional `skin`, paso de `{ skin }` al crear el motor y llamada a `setSkin` cuando cambia.
- `components/game-player.tsx`: estado `skin`, lectura y escritura de `av-skin:<id>` con try/catch, y selector de skin (solo si `meta.skins`).
- Clase `.skin-select` en `app/globals.css` (estilo del desplegable `<select>`; la etiqueta reutiliza `.hud-stat .l`).
- Convención para las paletas de cada juego: `lib/games/<id>/skins.ts` exporta un `SkinSet` con las tres skins.

**Out of scope (para specs futuras):**

- Las paletas de cualquier juego concreto. Cada juego tiene su spec en `specs/skins/`.
- Activar `skins: true` en algún juego. Lo hace la spec de skins de ese juego.
- Skins que cambien formas, sprites, tipografías, tamaños o sonido. Una skin solo cambia colores y efectos (`glow`, `scanlines`).
- Guardar la skin en Supabase o asociarla al usuario. Es preferencia local del navegador.
- Skins de la interfaz de la plataforma (HUD de React, modal, marco CRT). La interfaz sigue solo en modo oscuro con sus tokens.
- Modo claro, temas por usuario y un editor de paletas.
- Selector en la ficha `/juegos/[id]` o en la biblioteca.
- Tests automatizados (el proyecto no tiene test runner).

---

## Data model

### `lib/game-skins.ts` (nuevo)

```ts
export type SkinId = "clasico" | "neon" | "retro";
export const SKIN_IDS: readonly SkinId[] = ["clasico", "retro", "neon"]; // orden del desplegable
export const DEFAULT_SKIN: SkinId = "clasico";
export const SKIN_LABELS: Record<SkinId, string> = {
  clasico: "Classic",
  neon: "Neon",
  retro: "Retro",
};

export interface SkinEffects {
  glow: number; // shadowBlur en px para entidades; 0 = sin glow
  scanlines: boolean; // dibuja drawScanlines() al final de cada frame
}

// Colores con nombre. Cada juego extiende esta interfaz con los suyos.
export interface GameSkin {
  bg: string; // fondo del canvas
  fg: string; // trazo principal de las entidades del juego
  accent: string; // power-ups, bonus y su texto
  hud: string; // texto del HUD del canvas
  hudDim: string; // texto secundario (subtítulo de overlays)
  danger: string; // amenazas y título de GAME OVER
  effects: SkinEffects;
}

export type SkinSet<T extends GameSkin = GameSkin> = Record<SkinId, T>;

export function isSkinId(value: unknown): value is SkinId;
export function skinStorageKey(gameId: string): string; // `av-skin:${gameId}`
export function rgba(hex: string, alpha: number | string): string; // "rgba(r,g,b,a)"
export function drawScanlines(ctx: CanvasRenderingContext2D, w: number, h: number): void;
```

- `drawScanlines` rellena una fila de 1 px cada 3 px (`y = 0, 3, 6…`) con `rgba(0,0,0,0.15)`. Se llama al final de `draw()`, después del HUD y los overlays. Constantes `SCANLINE_GAP = 3` y `SCANLINE_ALPHA = 0.15` en el mismo archivo.
- `rgba("#ff8200", 0.85)` devuelve `rgba(255,130,0,0.85)`. Acepta `#rgb` y `#rrggbb`. Sirve para conservar las transparencias que los motores ya usan (llamas, partículas) cuando el color viene de la skin.
- El módulo no usa `window` ni `document` al cargarse y no importa React.
- Las skins son **inmutables**: se declaran con `as const satisfies SkinSet<...>` y el motor nunca las modifica.

### Contrato (`lib/game-engine.ts`)

```ts
import type { SkinId } from "@/lib/game-skins";

export interface EngineOptions {
  skin?: SkinId; // ausente o desconocida = "clasico"
}

export interface GameEngine {
  // ...pause, resume, restart, endGame y destroy sin cambios
  setSkin?(skin: SkinId): void; // solo motores con skins; aplica en caliente
}

export type CreateEngine = (
  canvas: HTMLCanvasElement,
  events: GameEvents,
  options?: EngineOptions,
) => GameEngine;
```

Un motor con dos parámetros sigue siendo asignable a `CreateEngine`, así que Asteroides, Tetris, Arkanoid y Snake compilan sin cambios.

Reglas para los motores que declaran skins:

- Al crearse, resuelven la skin con `isSkinId(options?.skin) ? options.skin : DEFAULT_SKIN`.
- La skin actual vive en el closure de `createEngine`. `restart()`, el reinicio desde el canvas y `endGame()` no la cambian.
- `setSkin(skin)` ignora valores que no pasen `isSkinId`. Si el motor está en pausa o en game over sin bucle activo, redibuja un frame para que el cambio se vea al momento.
- `setSkin` no toca el estado de la partida y no emite eventos.
- `clasico` reproduce exactamente los colores actuales del motor.

### Registro (`lib/games/registry.ts`)

```ts
export interface GameMeta {
  initialLives: number;
  lines: boolean;
  skins: boolean; // el motor acepta options.skin e implementa setSkin; GamePlayer muestra el selector
}
export const DEFAULT_GAME_META: GameMeta = { initialLives: 3, lines: false, skins: false };
```

`GAME_META` no cambia en esta spec. Cada spec de skins de un juego añade `skins: true` a su entrada.

### Persistencia (`localStorage`)

| Clave          | Valor                             | Lectura                                          | Escritura                         |
| -------------- | --------------------------------- | ------------------------------------------------ | --------------------------------- |
| `av-skin:<id>` | `"clasico"`, `"neon"` o `"retro"` | En un `useEffect` tras el montaje, con try/catch | Al elegir una skin, con try/catch |

- Si no hay valor, el valor no pasa `isSkinId` o `localStorage` lanza una excepción, se usa `clasico`.
- La clave es por juego: elegir `neon` en Asteroides no cambia Tetris.
- La lectura ocurre tras el montaje (como `av_player_name`): el primer render del servidor y del cliente coincide y no hay error de hidratación.

### `GameCanvas` y `GamePlayer`

- `GameCanvas` recibe `skin?: SkinId`. La guarda en una ref (`skinRef`) para que el efecto que crea el motor siga dependiendo solo de `id`. Al crear el motor pasa `{ skin: skinRef.current }` si hay skin, y nada si no la hay. Un segundo efecto sobre `[skin]` llama a `engine?.setSkin?.(skin)`.
- `GamePlayer` tiene el estado `skin` (inicial `DEFAULT_SKIN`). Solo si `meta.skins`: lee `av-skin:<id>` tras el montaje, pasa `skin` a `GameCanvas` y muestra el selector. Si `meta.skins` es `false`, no pasa `skin` y no lee ni escribe `localStorage`.
- Selector: un `<div className="hud-stat">` dentro del primer grupo del `.player-hud`, **después de NIVEL (y de LINES si existe)** y antes de los botones PAUSA, FIN y SALIR. Contiene `<label className="l" htmlFor="skin-select">Skin</label>` y `<select id="skin-select" className="skin-select" value={skin}>` con un `<option>` por cada `SKIN_IDS` (orden Classic, Retro, Neon; texto de `SKIN_LABELS`). Al cambiar, aplica la skin, la guarda y llama a `e.currentTarget.blur()` para que Espacio y las flechas vuelvan al juego.
- `.skin-select`: `font-family: var(--pixel)`, fondo `var(--bg-2)`, borde `1px solid var(--line)`, texto `var(--ink)`, `color-scheme: dark`, `cursor: pointer`, y anillo de foco visible (`:focus-visible`). La etiqueta `Skin` es la de `.hud-stat .l`. Diseño tomado del mockup aportado por el usuario; no introduce colores nuevos.

---

## Implementation plan

0. Antes de escribir código, leer en `node_modules/next/dist/docs/01-app` la guía de Client Components y revisar `lib/game-engine.ts`, `lib/games/registry.ts`, `components/game-canvas.tsx`, `components/game-player.tsx` y las reglas `.chip`, `.hall-tabs`, `.crt` y `.crt-bottom` de `app/globals.css`. Prueba manual: ninguna (lectura).
1. Crear `lib/game-skins.ts` con los tipos, constantes, `isSkinId`, `skinStorageKey`, `rgba` y `drawScanlines`. Prueba manual: `npm run lint` y `npm run build` sin errores; ningún archivo existente cambia.
2. Extender `lib/game-engine.ts` con `EngineOptions`, el tercer parámetro opcional de `CreateEngine` y `setSkin?` en `GameEngine`. Añadir `skins: false` a `GameMeta` y `DEFAULT_GAME_META` en `lib/games/registry.ts`. Prueba manual: `npm run build` sin errores y los cuatro juegos siguen jugables y con el mismo aspecto.
3. En `components/game-canvas.tsx`, añadir la prop `skin`, `skinRef`, el paso de `options` al crear el motor y el efecto que llama a `setSkin?`. Prueba manual: los cuatro juegos se ven igual; salir y volver a entrar no duplica bucles (un disparo en Asteroides crea una sola bala).
4. En `components/game-player.tsx`, añadir el estado `skin`, la lectura y escritura de `av-skin:<id>` con try/catch, y el selector condicionado a `meta.skins`. Añadir `.skin-select` en `app/globals.css`. Prueba manual: con `skins: false` en todos los juegos no aparece el selector en ninguna ruta de jugar y `localStorage` no gana claves `av-skin:*`. Para probar el selector antes de que exista un juego con skins, poner `skins: true` en un juego en local, comprobar que aparece y que la clave se escribe, y **revertir** ese cambio antes del commit.
5. Verificar con Playwright a 1280 px y 375 px `/juegos/asteroides/jugar`, `/juegos/tetris/jugar`, `/juegos/arkanoid/jugar` y `/juegos/snake/jugar` (capturas en `.playwright-screenshots/`, p. ej. `skins-sistema-<id>-1280.png`) y comparar con capturas tomadas antes del paso 1. Ejecutar `npm run lint` y `npm run build`.

---

## Acceptance criteria

### Tipos y contrato

- [ ] `lib/game-skins.ts` exporta `SkinId`, `SKIN_IDS`, `DEFAULT_SKIN`, `SKIN_LABELS`, `GameSkin`, `SkinEffects`, `SkinSet`, `isSkinId`, `skinStorageKey`, `rgba` y `drawScanlines`.
- [ ] `isSkinId("neon")` devuelve `true`, e `isSkinId("Neon")`, `isSkinId("")` e `isSkinId(null)` devuelven `false`.
- [ ] `skinStorageKey("tetris")` devuelve `"av-skin:tetris"`.
- [ ] `rgba("#ff8200", 0.85)` devuelve `"rgba(255,130,0,0.85)"` y `rgba("#fff", "0.50")` devuelve `"rgba(255,255,255,0.50)"`.
- [ ] `CreateEngine` acepta un tercer parámetro opcional `options?: EngineOptions` y `GameEngine` tiene `setSkin?` opcional.
- [ ] `DEFAULT_GAME_META` tiene `skins: false` y `GAME_META` no tiene `skins: true` en ningún juego.

### Selector y persistencia

- [ ] Con `skins: false`, `/juegos/<id>/jugar` no muestra el grupo `Skin del juego` para ninguno de los cuatro juegos.
- [ ] Con `skins: false`, jugar no crea claves `av-skin:*` en `localStorage`.
- [ ] Con `skins: true` en un juego, el HUD muestra, tras NIVEL, un desplegable `Skin` con `Classic`, `Retro` y `Neon`, con `Classic` seleccionado en la primera visita.
- [ ] Elegir una skin guarda su id en `av-skin:<id>` y, al recargar la página, esa skin queda activa en el selector y en el canvas.
- [ ] Con `av-skin:<id>` igual a `"azul"` o vacío, la página carga con `clasico` sin errores en consola.
- [ ] Con `localStorage` bloqueado (`getItem` y `setItem` lanzan), la página carga con `clasico`, el selector funciona durante la sesión y no hay errores no capturados.
- [ ] Cambiar de skin no reinicia la partida: puntaje, vidas, nivel y posición de las entidades se conservan y no se emite `onRestart`.
- [ ] Cambiar de skin con el juego en pausa redibuja el canvas con la skin nueva y el juego sigue en pausa.
- [ ] Tras elegir una skin en el desplegable, `Space` y las flechas controlan el juego (el `<select>` no conserva el foco).
- [ ] `restart()`, "JUGAR DE NUEVO" y el reinicio desde el canvas conservan la skin elegida.
- [ ] La skin de un juego no cambia la de otro (`av-skin:asteroides` y `av-skin:tetris` son independientes).

### Regresiones

- [ ] Asteroides, Tetris, Arkanoid y Snake se ven igual que antes de esta spec (comparación de capturas de Playwright a 1280 px antes y después).
- [ ] Los cuatro motores no cambian en `git diff` (`lib/games/*/` sin cambios).
- [ ] Salir y volver a entrar a cada juego crea una partida nueva sin bucles ni listeners duplicados.
- [ ] El HUD de la plataforma, la pausa, FIN, el modal y el guardado de puntuación funcionan igual.

### Calidad

- [ ] Sin errores ni advertencias de hidratación en la consola en las cuatro rutas de jugar.
- [ ] A 375 px de ancho las rutas de jugar no tienen scroll horizontal.
- [ ] `npm run lint` termina sin errores ni advertencias.
- [ ] `npm run build` termina sin errores.

---

## Decisions

- **Sí:** tres skins fijas (`clasico`, `neon`, `retro`) para todos los juegos. Da una experiencia coherente entre juegos y un selector siempre igual.
- **No:** skins libres por juego (nombres y número distintos). Complica el selector, la persistencia y la revisión de contraste.
- **Sí:** `clasico` es la skin por defecto y reproduce exactamente el aspecto actual. Nadie ve un cambio si no elige otra skin.
- **Sí:** tercer parámetro opcional `options?: EngineOptions` en `createEngine`. Es retrocompatible: los motores de dos parámetros siguen siendo válidos.
- **No:** pasar la skin dentro de `GameEvents`. `GameEvents` son salidas del motor hacia React; la skin es una entrada.
- **Sí:** el cambio de skin se aplica **en caliente** con `setSkin?` opcional. Cambiar de aspecto a mitad de partida no debe costar la partida ni el puntaje.
- **No:** recrear el motor al cambiar de skin (añadir `skin` a las dependencias del efecto de `GameCanvas`). Reiniciaría la partida, perdería el puntaje y emitiría el estado inicial; además rompe la regla de SPEC 05 de que el motor se recrea solo cuando cambia el `id`.
- **No:** permitir el selector solo antes de empezar. La partida arranca al montar: no hay pantalla previa donde elegir.
- **Sí:** `skins: boolean` en `GameMeta`, con `false` por defecto. Reutiliza el mecanismo de SPEC 07 y el selector solo aparece en juegos que implementan `setSkin`.
- **No:** detectar las skins comprobando si el motor tiene `setSkin`. El motor se carga de forma diferida: el selector aparecería tarde y la página saltaría al cargar.
- **Sí:** paletas por juego en `lib/games/<id>/skins.ts`, tipos compartidos en `lib/game-skins.ts`. Cada juego sigue aislado en su carpeta (SPEC 05) y solo comparte tipos y helpers.
- **No:** una paleta global única para todos los juegos. Cada juego tiene entidades distintas (piezas, ladrillos, frutas) que necesitan colores con nombre propios.
- **Sí:** clave `av-skin:<id>` por juego, leída tras el montaje con try/catch. Sigue el patrón de `av_player_name` y evita errores de hidratación.
- **No:** una única clave global de skin. El jugador puede preferir `retro` en un juego y `neon` en otro.
- **Sí:** selector en el HUD, tras NIVEL, como desplegable `<select>` con `blur()` tras cambiar. Es lo que pidió el usuario con un mockup; ocupa poco y encaja con los `.hud-stat`.
- **No:** grupo de chips ni selector bajo el marco CRT (decisión inicial del borrador, sustituida por petición del usuario). El riesgo del `<select>` nativo (las flechas cambiarían la skin con el foco en él) se mitiga con `blur()` tras cada cambio.
- **Sí:** etiquetas en inglés (`Classic`, `Retro`, `Neon`) y orden Classic, Retro, Neon, como en el mockup del usuario, aunque el resto de la interfaz está en español.
- **Sí:** helpers `rgba` y `drawScanlines` compartidos. Las tres primeras specs de juego los necesitan y así las scanlines son iguales en todos.
- **Sí:** scanlines dibujadas dentro del canvas, al final de `draw()`. Así se ven en las capturas y no dependen del CSS del marco.
- **No:** scanlines con CSS sobre `.crt-screen`. Afectarían a todos los juegos y skins, y no se pueden desactivar por skin.
- **Sí:** las skins solo cambian colores y efectos. Formas, tamaños y jugabilidad no cambian, y el doble HUD se mantiene (decisión cerrada de SPEC 05).
- **Sí:** la pausa y FIN siguen siendo de React (cerrado en SPEC 05). `setSkin` no pausa ni reanuda.

---

## Risks

| Riesgo                                                                                  | Mitigación                                                                                                                         |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| El efecto de `GameCanvas` pasa a depender de `skin` y recrea el motor en cada cambio    | La skin inicial se lee de `skinRef`; el efecto de creación sigue con `[id]`. Un criterio verifica que cambiar de skin no reinicia. |
| La skin guardada se lee después de crear el motor y la primera imagen sale en `clasico` | El efecto sobre `[skin]` llama a `setSkin` en cuanto llega el valor guardado. El parpadeo dura como mucho un frame.                |
| El `<select>` conserva el foco y las flechas cambian la skin en lugar de mover la nave | `blur()` tras cada cambio; el motor ya ignora eventos cuyo `target` es `SELECT` o `BUTTON` (verificar en cada motor). |
| `setSkin` en pausa no se ve porque el bucle está parado                                 | Regla del contrato: con el motor en pausa, `setSkin` redibuja un frame.                                                            |
| `shadowBlur` en skins con glow baja los FPS con muchas entidades                        | Las specs de juego no aplican glow a partículas ni al texto del HUD; se verifica con Playwright que no hay tirones visibles.       |
| Las scanlines encima del HUD bajan el contraste del texto                               | Alfa fija de 0,15; cada spec de juego calcula el contraste en el peor caso (fila de scanline).                                     |
| Un juego activa `skins: true` sin implementar `setSkin`                                 | `setSkin?` es opcional en el tipo; cada spec de juego incluye un criterio que verifica el cambio en caliente.                      |
| El desplegable desborda el HUD a 375 px                                                 | `.player-hud` ya envuelve (`flex-wrap`); un criterio verifica que no hay scroll horizontal.                                        |

---

## What is **not** in this spec

- Las paletas de cualquier juego (van en `specs/skins/NN-skins-<id>.md`).
- Activar `skins: true` en algún juego.
- Skins que cambien formas, sprites, tipografías, sonido o jugabilidad.
- Skins de la interfaz de la plataforma, modo claro o temas por usuario.
- Persistencia de la skin en Supabase o asociada a la cuenta.
- Selector fuera de `/juegos/[id]/jugar`.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
