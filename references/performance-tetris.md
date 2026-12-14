# Performance de Tetris — registro de mediciones

Auditoría del agente `game-performance-booter` con el método de `specs/19-performance-frogger.md` (medir → decidir con umbrales → optimizar solo lo justificado → volver a medir). Formato de `references/performance-frogger.md`.

**Resultado: no se reproduce ningún tirón y no hay bugs B1–B3. No se cambió código del motor.**

## Entorno de la medición

| Dato                   | Valor                                                                                                                                                                                                                                                                                                       |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha                  | 2026-12-14                                                                                                                                                                                                                                                                                                  |
| Navegador              | Chrome 158.0.8127.109 (canal `chrome`, lanzado por Playwright en un navegador propio), Windows 11                                                                                                                                                                                                           |
| Modo                   | **Con ventana** (`headless: false`; el user agent no contiene `HeadlessChrome`)                                                                                                                                                                                                                              |
| Frecuencia del monitor | **≈ 165 Hz** (mediana de `requestAnimationFrame` en reposo: 6,1 ms; frame ideal 6,06 ms), `devicePixelRatio` 1                                                                                                                                                                                              |
| Viewport               | 1280×800                                                                                                                                                                                                                                                                                                    |
| Servidor               | **Build de producción** (`NEXT_DIST_DIR=.next-perf-tetris npm run build` + `next start -p 3102`), verificado: `/_next/static/development/_buildManifest.js` da 404                                                                                                                                          |
| Contención de CPU      | **Alta.** Se midió a la vez que otras 3 instancias del agente (asteroides, arkanoid, snake), cada una con su build, su servidor y su Chrome con ventana. Las cifras son, por tanto, un límite superior pesimista.                                                                                             |
| Flags de Chrome        | `--disable-backgrounding-occluded-windows --disable-renderer-backgrounding --disable-background-timer-throttling`. Sin ellos, una ejecución (B `retro` 1×) dio 361 frames con deltas de 1000 ms: Chrome estrangula `requestAnimationFrame` cuando otra ventana tapa la suya. Esa ejecución se descartó y se repitieron las tres skins con los flags. |

## Protocolo (repetible)

1. Instrumentación temporal `// PERF-TEMP` en `lib/games/tetris/engine.ts`, activa solo con `window.__perf`: tiempo de `draw()` en `loop` (`performance.now()` alrededor de la llamada) y contador de eventos del motor (envoltorio de `events`). `NEXT_DIST_DIR=.next-perf-tetris npm run build` y `NEXT_DIST_DIR=.next-perf-tetris npx next start -p 3102`.
2. Playwright (`browser_run_code_unsafe`) lanza su propio Chrome con ventana (`channel: 'chrome'`) y crea un contexto nuevo por ejecución, viewport 1280×800. `addInitScript` fija `localStorage['av-skin:tetris']`, define `window.__perf = { draws: [], events: 0 }`, mide los deltas de `requestAnimationFrame` y registra long tasks con `PerformanceObserver`.
3. Cargar `/juegos/tetris/jugar`, esperar a que el motor dibuje, fijar `Emulation.setCPUThrottlingRate` (CDP) a 1 o 4.
4. Calentar 3 s, reiniciar contadores, medir 20 s.
5. Escenario **A**: sin pulsar teclas. Tetris no tiene estado `ready`: arranca en `playing` y la pieza cae sola (1 paso por segundo en nivel 1), así que A es «`draw()` + gravedad, sin entrada ni eventos de React» (0 eventos en todas las ejecuciones). Escenario **B**: una tecla cada 600 ms del ciclo `ArrowLeft, ArrowUp, ArrowRight, Space, ArrowRight, ArrowDown, ArrowLeft, Space` (las teclas de `onKeyDown`); si aparece `.modal-bd` se quita el foco y se pulsa `Enter`. Escenario **D**: A con `*{animation:none!important}` inyectado.
6. Percentiles `sorted[floor(p·n)]`. Los renders de `GamePlayer`/`GameCanvas` no se volvieron a contar: el hallazgo compartido ya está medido en `references/performance-frogger.md`.

## Antipatrones estáticos

| Id  | Antipatrón                                         | Dónde                                                                                     | Veredicto                                                                                                                                                                                                                         |
| --- | -------------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | `shadowBlur` con `save()`/`restore()` por entidad  | `lib/games/tetris/engine.ts:187-215` (`drawBlocks`), `:284-292` (caja NEXT), `:313-321` (GAME OVER) | **Ausente.** `drawBlocks` ya agrupa por tipo de pieza: un `path` y una sombra por color (≤ 8 tablero + 1 pieza actual + 1 NEXT + 1 marco ≈ 11 sombras por frame como máximo en `neon`), no una por bloque. El fantasma va sin glow. |
| C2  | Scanlines con cientos de `fillRect` por frame       | `lib/games/tetris/engine.ts:337` → `lib/game-skins.ts` `drawScanlines` (200 `fillRect` en `retro`) | **Presente** (en el helper compartido). Medido: no cuesta (ver C2 en decisiones).                                                                                                                                                |
| C3  | Capa estática redibujada cada frame                 | `lib/games/tetris/engine.ts:224-240` (fondo y 28 líneas de rejilla, un `stroke` por línea), `:259-305` (etiquetas, caja NEXT y CONTROLES) | **Presente.** Medido: no cuesta (ver C3).                                                                                                                                                                                        |
| B1  | `destroy()` sin cancelar rAF / listeners; bucles duplicados | `lib/games/tetris/engine.ts:350-358` (`startLoop` con guarda `rafId !== null`), `:376-396` | **Ausente.** `destroy()` cancela el rAF y quita el único listener (`keydown`); `restart()` y `setSkin()` no arrancan bucles nuevos.                                                                                               |
| B2  | Eventos del motor emitidos en cada frame            | `lib/games/tetris/engine.ts:67-81` (`setScore`, `setLevel`, `setLines`), `:83-89`, `:126-141` | **Ausente.** Solo emiten si el valor cambia; `initGame` emite una vez al (re)iniciar. Medido: 0 eventos en A, 18–19 en B en 20 s.                                                                                                 |
| B3  | `dt` sin acotar / lógica atada al framerate         | `lib/games/tetris/engine.ts:40` (`MAX_DT = 50`), `:146-153` (`update`), `:343`             | **Ausente.** `dt` acotado a 50 ms, la gravedad va por tiempo acumulado y `resume()` reinicia `lastTime`. Observación menor, no corregida: `dropAccum = 0` descarta el sobrante del frame (hasta 16,7 ms por paso a 60 Hz, ≈ 1,7 % más lento que a 165 Hz en nivel 1). Cambiarlo alteraría la jugabilidad a 60 Hz. |
| B4  | Asignaciones por frame                              | `lib/games/tetris/engine.ts:189` (`new Map` por llamada a `drawBlocks`, 3–4 por frame), `:217-223` y `:241-245` (arrays de `Cell`), `:269` (`toLocaleString` por frame), `:262-265` (cambios de `font` repetidos) | **Presente.** Medido: `draw` p95 ≤ 0,3 ms a 1×; no se justifica (sin umbral).                                                                                                                                                  |

## Línea base

Todos los tiempos en ms. 20 s ≈ 3300 frames por ejecución a 165 Hz.

| Escenario | Skin    | CPU | frame media | p95  | p99  | >25 ms | >33 ms | >50 ms | draw media | draw p95 | long tasks | eventos motor |
| --------- | ------- | --- | ----------- | ---- | ---- | ------ | ------ | ------ | ---------- | -------- | ---------- | ------------- |
| A         | clasico | 1×  | 6,06        | 6,2  | 6,2  | 0      | 0      | 0      | 0,14       | 0,2      | 0          | 0             |
| B         | clasico | 1×  | 6,06        | 6,2  | 6,2  | 0      | 0      | 0      | 0,16       | 0,3      | 0          | 18            |
| A         | clasico | 4×  | 6,06        | 6,2  | 6,2  | 0      | 0      | 0      | 0,87       | 1,2      | 0          | 0             |
| B         | clasico | 4×  | 6,08        | 6,2  | 6,2  | 1      | 0      | 0      | 0,93       | 1,3      | 0          | 18            |
| A         | retro   | 1×  | 6,06        | 6,2  | 6,2  | 0      | 0      | 0      | 0,17       | 0,3      | 0          | 0             |
| B         | retro   | 1×  | 6,06        | 6,2  | 6,2  | 0      | 0      | 0      | 0,18       | 0,3      | 0          | 18            |
| A         | retro   | 4×  | 6,06        | 6,2  | 6,2  | 0      | 0      | 0      | 0,88       | 1,2      | 0          | 0             |
| B         | retro   | 4×  | 6,08        | 6,1  | 6,2  | 0      | 0      | 0      | 0,88       | 1,2      | 0          | 18            |
| A         | neon    | 1×  | 6,06        | 6,2  | 6,2  | 0      | 0      | 0      | 0,14       | 0,2      | 0          | 0             |
| B         | neon    | 1×  | 6,06        | 6,2  | 6,2  | 0      | 0      | 0      | 0,17       | 0,3      | 0          | 18            |
| A         | neon    | 4×  | 6,06        | 6,2  | 6,2  | 0      | 0      | 0      | 1,03       | 1,4      | 0          | 0             |
| B         | neon    | 4×  | 6,08        | 6,1  | 6,2  | 2      | 0      | 0      | 1,03       | 1,4      | 0          | 18            |
| D         | clasico | 1×  | 6,06        | 6,1  | 6,2  | 0      | 0      | 0      | 0,15       | 0,3      | 0          | 0             |
| D         | retro   | 1×  | 6,06        | 6,2  | 6,2  | 0      | 0      | 0      | 0,17       | 0,3      | 0          | 0             |
| D         | neon    | 1×  | 6,06        | 6,2  | 6,2  | 0      | 0      | 0      | 0,22       | 0,3      | 0          | 0             |

Ejecuciones descartadas o repetidas por contención (las cifras de la tabla son las repeticiones):

| Ejecución       | Resultado descartado                                                       | Causa                                                                                                          | Repetición                                                                    |
| --------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| B `retro` 1×    | 361 frames, media 52,9 ms, p99 1000,3 ms, 17 frames > 50 ms; `draw` p95 0,3 | Ventana tapada por otra instancia: Chrome estrangula rAF a ≈ 1 fps (el coste de `draw` siguió en 0,3 ms)        | Sin estrangulamiento: p95 6,2 ms, 0 frames > 25 ms                              |
| B `neon` 4×     | p95 12,1 ms, p99 18,2 ms, 1 frame > 50 ms, 1 long task; `draw` p95 1,8     | Pico de CPU de las otras 3 mediciones simultáneas                                                                | Dos repeticiones: p95 6,1 ms, 0 frames > 33 ms, 0 long tasks (la tabla usa la primera) |
| B `neon` 1×     | —                                                                          | Repetida para confirmar                                                                                         | p95 6,2 ms, 0 frames > 25 ms, `draw` p95 0,3 ms, 19 eventos                      |

Una primera pasada de `clasico` sin los flags dio las mismas cifras (p95 6,1–6,2 ms, `draw` p95 ≤ 0,3 ms a 1× y ≤ 1,3 ms a 4×).

**Comparación con Frogger** (`references/performance-frogger.md`, misma máquina, sin contención de otras instancias): Frogger da p95 de frame 6,1–6,2 ms y `draw` p95 ≤ 0,4 ms a 1× (≤ 1,8 ms a 4×). Tetris da p95 6,1–6,2 ms y `draw` p95 ≤ 0,3 ms a 1× (≤ 1,4 ms a 4×): igual o algo más barato, incluso con CPU compartida.

## Decisiones aplicadas

Se evalúan con la línea base a CPU 1×.

| Id  | Umbral                                                         | Valor medido                                                                                                         | Decisión  |
| --- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | --------- |
| C1  | `draw` p95 en `neon` ≥ 4 ms                                    | 0,2 ms en A, 0,3 ms en B                                                                                             | No aplica |
| C2  | `draw` p95 `retro` − `clasico` ≥ 1 ms                          | A: 0,3 − 0,2 = 0,1 ms; B: 0,3 − 0,3 = 0 ms                                                                           | No aplica |
| C3  | `draw` p95 en `clasico` ≥ 4 ms                                 | 0,2 ms en A, 0,3 ms en B                                                                                             | No aplica |
| R1  | p99 de B − p99 de A ≥ 4 ms, o B con más frames > 33 ms que A   | clasico 6,2 − 6,2 = 0; retro 6,2 − 6,2 = 0; neon 6,2 − 6,2 = 0 ms. Frames > 33 ms: 0 en A y en B en las tres skins   | No aplica |
| CSS | En D, p95 de frame o frames > 25 ms bajan ≥ 30 % respecto de A | p95 6,2 → 6,1 (clasico), 6,2 → 6,2 (retro, neon); frames > 25 ms 0 → 0 en las tres skins                             | No aplica |

### Rama «no se reproduce»: se cumple

En A y B, a 1×, las tres skins tienen p95 de frame ≤ 20 ms (máximo 6,2 ms) y 0 frames > 50 ms. No se implementa C1–C3 y no se crea `render-cache.ts`. La checklist no encontró bugs B1–B3, así que **no hay cambios de código** en `lib/games/tetris/`.

## Hallazgos compartidos

Fuera del alcance de este agente (afectan a todos los juegos); se registran para una spec propia si algún día se reproduce un tirón:

| Hallazgo                                                                                                                                            | Valor medido en Tetris                                                   | ¿Pide spec? |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------- |
| R1: `GameCanvas` sin `React.memo` y `useEffect` sin dependencias (`components/game-canvas.tsx:21`); `events` nuevo por render y `setState` del HUD por evento (`components/game-player.tsx:204-214`) | B − A en p99 = 0 ms; 18–19 eventos en 20 s; 0 frames > 33 ms              | No          |
| CSS global (`gridscroll`, `flicker`, `backdrop-filter: blur`, `drop-shadow`, `app/globals.css`)                                                     | D sin cambio respecto de A                                               | No          |
| `drawScanlines` (`lib/game-skins.ts`): 200 `fillRect` por frame                                                                                      | `retro` − `clasico` = 0–0,1 ms de `draw` p95                              | No          |

## Después

No aplica: no hubo cambios de código. La instrumentación `PERF-TEMP` se retiró restaurando `lib/games/tetris/engine.ts` con `git checkout` (el archivo estaba limpio antes de instrumentar). Comprobación funcional en la build de producción: la puntuación sube en el HUD (0 → 116 con cuatro `Space`), PAUSA muestra «EN PAUSA» y REANUDAR lo quita, FIN abre el modal con la puntuación final, JUGAR DE NUEVO reinicia a 0, cambiar de skin en caliente y en pausa redibuja el canvas, y la consola no muestra errores ni advertencias.

## Datos que se piden al usuario

Si se nota algún tirón en Tetris, hace falta información del equipo donde ocurre:

1. ¿Se juega en `npm run dev` (puerto 3000) o en una build de producción? El modo desarrollo duplica renders por `StrictMode` y es más lento.
2. Navegador y versión, y si tiene aceleración por hardware activada (`chrome://gpu`).
3. Frecuencia y número de monitores; tarjeta gráfica o gráfica integrada.
4. Con qué skin ocurre (`clasico`, `retro`, `neon`) y en qué momento (al limpiar líneas, con el tablero lleno, al cambiar de pestaña).
5. Un perfil de rendimiento de Chrome (DevTools → Performance, 5 s de juego).
6. Si la medición se quiere repetir sin contención (sin las otras tres instancias en paralelo), basta con volver a lanzar el agente para `tetris` pidiendo re-medir.
