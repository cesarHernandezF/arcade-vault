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

_Pendiente (paso 3)._

## Después

_Pendiente (paso 6)._
