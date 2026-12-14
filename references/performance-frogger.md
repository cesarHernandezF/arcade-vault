# Performance de Frogger — registro de mediciones

Registro de la spec `specs/19-performance-frogger.md`. La spec es el contrato; este archivo se rellena durante la implementación.

## Entorno de la medición

| Dato                   | Valor                                                                                                |
| ---------------------- | ---------------------------------------------------------------------------------------------------- |
| Fecha                  | 2026-12-14                                                                                           |
| Navegador              | Chrome 158 (Playwright MCP), Windows 11                                                              |
| Modo                   | **Con ventana** (el user agent no contiene `HeadlessChrome`)                                         |
| Frecuencia del monitor | **≈ 165 Hz** (mediana de `requestAnimationFrame` en reposo: 6,1 ms), `devicePixelRatio` 1            |
| Viewport               | 1280×800                                                                                             |
| Servidor               | **Build de producción** (`next build` + `next start -p 3100`), verificado: `/_next/static/development/` da 404 |
| Observación            | Un servidor `next dev` ajeno al agente seguía activo en el puerto 3000 durante la medición (CPU compartida). No se midió contra él. |

## Protocolo (repetible)

1. `npm run build` con la instrumentación `PERF-TEMP` puesta. `npx next start -p 3100`. Comprobar que no es desarrollo: `curl -I http://localhost:3100/_next/static/development/_buildManifest.js` → 404.
2. En Playwright (`browser_run_code_unsafe`), viewport 1280×800, con `page.addInitScript` que define `window.__perf = { frames: [], draws: [], events: 0, rendersPlayer: 0, rendersCanvas: 0 }` y un `PerformanceObserver({ entryTypes: ['longtask'] })` que guarda en `window.__long`.
3. Por cada combinación: cargar `/juegos/frogger/jugar`, fijar la skin con `localStorage.setItem('av-skin:frogger', <skin>)`, recargar, esperar el canvas y fijar `Emulation.setCPUThrottlingRate` (CDP) a 1 o 4.
4. Calentar 3 s, reiniciar `window.__perf` y `window.__long`, medir 20 s, leer los datos.
5. Escenario **A**: sin pulsar teclas (`ready`). Escenario **B**: `ArrowUp` cada 600 ms con `page.keyboard.press`; si aparece `.modal-bd` (fin de partida) se pulsa `Enter`. Escenario **D**: como A, con `page.addStyleTag({ content: '*{animation:none!important}' })`.
6. Métricas: delta de frame (`ts - ts anterior` en `loop`), tiempo de `draw()` (`performance.now()` alrededor de la llamada), long tasks, renders de `GamePlayer` y `GameCanvas`, eventos del motor (`onScore`, `onLives`, `onLevel`, contados en los wrappers de `GameCanvas`). Percentiles: `sorted[floor(p·n)]`.

Con un monitor de 165 Hz el frame ideal es 6,06 ms; 20 s dan ≈ 3300 frames por ejecución.

## Línea base

`>33 ms` se añade al formato de la spec porque el umbral de R1 lo usa.

| Escenario | Skin    | CPU | frame media | p95 | p99 | >25 ms | >33 ms | >50 ms | draw media | draw p95 | long tasks | renders GamePlayer | renders GameCanvas | eventos motor |
| --------- | ------- | --- | ----------- | --- | --- | ------ | ------ | ------ | ---------- | -------- | ---------- | ------------------ | ------------------ | ------------- |
| A         | clasico | 1×  | 6,07        | 6,1 | 6,2 | 0      | 0      | 0      | 0,24       | 0,4      | 0          | 0                  | 0                  | 0             |
| B         | clasico | 1×  | 6,06        | 6,1 | 6,2 | 0      | 0      | 0      | 0,21       | 0,3      | 0          | 49                 | 49                 | 74            |
| A         | clasico | 4×  | 6,07        | 6,1 | 6,2 | 0      | 0      | 0      | 1,28       | 1,7      | 0          | 0                  | 0                  | 0             |
| B         | clasico | 4×  | 6,08        | 6,1 | 6,2 | 0      | 0      | 0      | 1,24       | 1,6      | 0          | 49                 | 49                 | 74            |
| A         | retro   | 1×  | 6,06        | 6,1 | 6,2 | 0      | 0      | 0      | 0,24       | 0,3      | 0          | 0                  | 0                  | 0             |
| B         | retro   | 1×  | 6,06        | 6,1 | 6,2 | 0      | 0      | 0      | 0,23       | 0,3      | 0          | 49                 | 49                 | 74            |
| A         | retro   | 4×  | 6,08        | 6,1 | 6,2 | 0      | 0      | 0      | 1,38       | 1,7      | 0          | 0                  | 0                  | 0             |
| B         | retro   | 4×  | 6,08        | 6,1 | 6,2 | 0      | 0      | 0      | 1,37       | 1,7      | 0          | 49                 | 49                 | 74            |
| A         | neon    | 1×  | 6,06        | 6,1 | 6,2 | 0      | 0      | 0      | 0,25       | 0,3      | 0          | 0                  | 0                  | 0             |
| B         | neon    | 1×  | 6,07        | 6,2 | 6,2 | 0      | 0      | 0      | 0,27       | 0,4      | 0          | 49                 | 49                 | 74            |
| A         | neon    | 4×  | 6,08        | 6,2 | 6,2 | 0      | 0      | 0      | 1,38       | 1,7      | 0          | 0                  | 0                  | 0             |
| B         | neon    | 4×  | 6,08        | 6,2 | 6,2 | 1      | 0      | 0      | 1,40       | 1,8      | 0          | 49                 | 49                 | 74            |
| D         | clasico | 1×  | 6,06        | 6,1 | 6,2 | 0      | 0      | 0      | 0,21       | 0,3      | 0          | 0                  | 0                  | 0             |
| D         | retro   | 1×  | 6,06        | 6,1 | 6,2 | 0      | 0      | 0      | 0,24       | 0,3      | 0          | 0                  | 0                  | 0             |
| D         | neon    | 1×  | 6,06        | 6,1 | 6,2 | 0      | 0      | 0      | 0,25       | 0,3      | 0          | 0                  | 0                  | 0             |

Todos los tiempos en ms. Los escenarios B hicieron 74 eventos del motor en 20 s; `GamePlayer` y `GameCanvas` se renderizaron 49 veces (React agrupa eventos que ocurren en el mismo frame).

## Decisiones aplicadas

Se evalúan con la línea base a CPU 1×.

| Id  | Umbral                                                                    | Valor medido                                                                                                                  | Decisión   |
| --- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------- |
| R1  | p99 de B − p99 de A ≥ 4 ms, o B tiene más frames > 33 ms que A            | clasico 6,2 − 6,2 = 0; retro 6,2 − 6,2 = 0; neon 6,2 − 6,2 = 0 ms. Frames > 33 ms: 0 en A y 0 en B en las tres skins           | No aplica  |
| C1  | `draw` p95 en `neon` ≥ 4 ms                                               | 0,3 ms en A, 0,4 ms en B                                                                                                      | No aplica  |
| C2  | `draw` p95 `retro` − `clasico` ≥ 1 ms                                     | A: 0,3 − 0,4 = −0,1 ms; B: 0,3 − 0,3 = 0 ms                                                                                   | No aplica  |
| C3  | `draw` p95 en `clasico` ≥ 4 ms                                            | 0,4 ms en A, 0,3 ms en B                                                                                                      | No aplica  |
| CSS | En D, p95 de frame o frames > 25 ms bajan ≥ 30 % respecto de A            | p95 de frame 6,1 → 6,1 ms y frames > 25 ms 0 → 0 en las tres skins (sin cambio)                                               | No aplica  |

### Rama «no se reproduce»: se cumple

En A y B, a 1×, las tres skins tienen p95 de frame ≤ 20 ms (máximo 6,2 ms) y 0 frames > 50 ms. **El problema no se reproduce en el entorno de medición**, así que esta spec no cambia código de producción. Se salta de los pasos 4–6 al paso 7 (retirar la instrumentación y verificar).

Datos del entorno donde no se reproduce: Chrome 158 con ventana, Windows 11, monitor ≈ 165 Hz, build de producción, `draw` p95 ≤ 0,4 ms (≤ 1,8 ms a CPU 4×).

### Datos que se piden al usuario

Para localizar el tirón hace falta información del equipo donde ocurre:

1. ¿Se juega en `npm run dev` (puerto 3000) o en una build de producción? El modo desarrollo duplica renders por `StrictMode` y es más lento. En el momento de la medición había un `next dev` en el puerto 3000.
2. Navegador y versión, y si tiene aceleración por hardware activada (`chrome://gpu`).
3. Frecuencia y número de monitores; tarjeta gráfica o gráfica integrada.
4. Con qué skin ocurre (`clasico`, `retro`, `neon`) y en qué momento (al empezar, al saltar, al morir, al cambiar de pestaña).
5. Un perfil de rendimiento de Chrome (DevTools → Performance, 5 s de juego) o el resultado de `window.__perf` con la instrumentación puesta.

## Después

_Pendiente (paso 6)._
