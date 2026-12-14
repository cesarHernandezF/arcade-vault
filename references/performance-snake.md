# Performance de Snake — registro de mediciones

Auditoría del agente `game-performance-booter` con el método de `specs/19-performance-frogger.md` (medir → decidir con umbrales → optimizar solo lo justificado → volver a medir). Formato de tablas de `references/performance-frogger.md`.

## Entorno de la medición

| Dato                   | Valor                                                                                                                                                                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha                  | 2026-12-14                                                                                                                                                                                                                                                    |
| Navegador              | Chrome 158.0.8127.109 (Playwright MCP), Windows 11. Contexto de navegador propio (`browser.newContext`), cerrado al terminar cada grupo                                                                                                                       |
| Modo                   | **Con ventana** (el user agent no contiene `HeadlessChrome`)                                                                                                                                                                                                  |
| Frecuencia del monitor | **≈ 165 Hz** (mediana de `requestAnimationFrame` en reposo: 6,1 ms), `devicePixelRatio` 1                                                                                                                                                                     |
| Viewport               | 1280×800                                                                                                                                                                                                                                                      |
| Servidor               | **Build de producción** (`NEXT_DIST_DIR=.next-perf-snake npm run build` + `next start -p 3104`), verificado: `/_next/static/development/_buildManifest.js` da 404                                                                                              |
| **Contención de CPU**  | **Se midió a la vez que otras 3 instancias del agente** (asteroides, tetris, arkanoid) con sus propias builds, servidores y ventanas de Chromium. El frame medio sube de 6,1 ms (reposo) a ≈ 10 ms, y p95/p99 caen en 2 y 3 vblanks (12,2 y 18,2 ms). Los valores de frame son **pesimistas** respecto de una máquina sin carga; los de `draw()` apenas se ven afectados. |

## Protocolo (repetible)

1. Instrumentación temporal `// PERF-TEMP` en `lib/games/snake/engine.ts`, activa solo si existe `window.__perf`: tiempo de `update()+draw()` en `loop` y contador de `onScore`/`onLives`/`onLevel`/`onGameOver` (envolviendo `events` en `createEngine`). Build de producción y `next start -p 3104`.
2. Playwright (`browser_run_code_unsafe`), contexto propio, viewport 1280×800. `page.addInitScript` registra el delta de cada `requestAnimationFrame` en `window.__frames` y las long tasks (`PerformanceObserver`, `longtask`) en `window.__long`, sin tocar código.
3. Por combinación: cargar `/juegos/snake/jugar`, `localStorage.setItem('av-skin:snake', <skin>)`, recargar, `Emulation.setCPUThrottlingRate` (CDP) a 1 o 4.
4. 3 s de calentamiento, reinicio de `__frames`, `__long` y `__perf`, 20 s de medida.
5. **A**: sin teclas (`ready`). **B**: una flecha **pseudoaleatoria con semilla fija** (LCG, semilla 12345) cada 600 ms; si aparece `.modal-bd`, `Enter` (reinicio desde el canvas). **D**: A con `*{animation:none!important}` inyectado.
6. Percentiles `sorted[floor(p·n)]`. `draw` incluye `update()` (en `ready` no hace nada).

**Desviación:** la primera pasada de B usaba la secuencia fija Arriba→Derecha→Abajo→Izquierda; en Snake eso hace girar la serpiente en un cuadrado sin comer ni morir (0 eventos), así que no ejercitaba React. Se rehízo con entrada pseudoaleatoria (≈ 20 eventos y 5 reinicios en 20 s). La pasada descartada no figura en las tablas.

## Antipatrones estáticos

Líneas referidas a `lib/games/snake/engine.ts` en `HEAD` (sin cambios).

| Id  | Antipatrón                                   | Dónde                                                                                       | Veredicto                                                                                                                                       |
| --- | -------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | Sombra por entidad y por frame               | `engine.ts:251-259` (`withGlow`), `:260-286` (`drawSnake`), `:324` (fruta)                  | **Ausente**: el cuerpo ya se agrupa en un solo path y un solo `fill`; con `neon` hay 3 sombras por frame (cuerpo, cabeza, fruta), no una por segmento |
| C2  | Scanlines con cientos de `fillRect`          | `engine.ts:336` → `lib/game-skins.ts:42` (`drawScanlines`, 200 `fillRect` en `retro`)       | Presente (en el helper compartido)                                                                                                              |
| C3  | Capa estática redibujada cada frame          | `engine.ts:243-249` (`drawBoard`: damero de 20×14 = 280 `fillRect` por frame)               | Presente                                                                                                                                        |
| B1  | `destroy()` / bucles duplicados              | `engine.ts:402-408`, `:349-357`                                                             | Ausente: cancela rAF, quita `keydown`, cancela la carga y vacía la caché; `startLoop` no duplica (`rafId !== null`)                             |
| B2  | Eventos emitidos cada frame                  | `engine.ts:88-97` (`setScore`/`setLevel` solo al cambiar), `:131-133` (solo en `initGame`)  | Ausente                                                                                                                                         |
| B3  | `dt` sin acotar / lógica atada al framerate  | `engine.ts:342` (`Math.min(dt, MAX_DT=50)`), `:178-185` (acumulador en ms)                  | Ausente: paso fijo por tiempo, igual a 60 y a 165 Hz                                                                                            |
| B4  | Asignaciones por frame                       | `engine.ts:295` (array `[-1, 1]`), `:220-222` (plantillas del HUD), `:324` (closure de `withGlow`); `spawnFruit` `:106-115` solo al comer; `Image` cargada en `createEngine` (`:363`) | Presente, menor (no justificado por la medición)                                                                                                |

## Línea base

Todos los tiempos en ms. `draw` = `update()` + `draw()`.

| Escenario | Skin    | CPU | frame media | p95  | p99  | >25 ms | >33 ms | >50 ms | draw media | draw p95 | long tasks | eventos motor |
| --------- | ------- | --- | ----------- | ---- | ---- | ------ | ------ | ------ | ---------- | -------- | ---------- | ------------- |
| A         | clasico | 1×  | 9,83        | 12,2 | 18,3 | 3      | 1      | 0      | 0,15       | 0,2      | 0          | 0             |
| B         | clasico | 1×  | 9,75        | 12,2 | 18,3 | 5      | 2      | 0      | 0,13       | 0,2      | 0          | 20            |
| A         | clasico | 4×  | 10,20       | 12,2 | 18,2 | 0      | 0      | 0      | 0,70       | 1,0      | 0          | 0             |
| B         | clasico | 4×  | 11,17       | 18,2 | 24,3 | 9      | 1      | 0      | 0,72       | 1,0      | 0          | 20            |
| A         | retro   | 1×  | 9,87        | 12,2 | 18,2 | 1      | 0      | 0      | 0,18       | 0,3      | 0          | 0             |
| B         | retro   | 1×  | 10,64       | 12,2 | 18,2 | 2      | 0      | 0      | 0,17       | 0,3      | 0          | 20            |
| A         | retro   | 4×  | 9,82        | 12,2 | 18,2 | 3      | 0      | 0      | 0,84       | 1,1      | 0          | 0             |
| B         | retro   | 4×  | 11,46       | 18,2 | 24,3 | 13     | 6      | 1      | 0,87       | 1,2      | 0          | 20            |
| A         | neon    | 1×  | 10,00       | 12,2 | 18,2 | 0      | 0      | 0      | 0,15       | 0,2      | 0          | 0             |
| B         | neon    | 1×  | 10,83       | 12,3 | 18,3 | 5      | 2      | 1 ¹    | 0,15       | 0,2      | 0          | 21            |
| A         | neon    | 4×  | 10,30       | 12,2 | 18,2 | 2      | 0      | 0      | 0,77       | 1,1      | 0          | 0             |
| B         | neon    | 4×  | 11,38       | 18,1 | 24,2 | 5      | 1      | 0      | 0,74       | 1,0      | 0          | 20            |
| D         | clasico | 1×  | 9,70        | 12,2 | 18,2 | 2      | 1      | 0      | 0,14       | 0,2      | 0          | 0             |
| D         | retro   | 1×  | 10,29       | 12,2 | 18,2 | 0      | 0      | 0      | 0,18       | 0,3      | 0          | 0             |
| D         | neon    | 1×  | 10,49       | 12,2 | 18,2 | 2      | 0      | 0      | 0,16       | 0,3      | 0          | 0             |

**Repeticiones** (por resultados dudosos bajo contención):

| Escenario | Skin    | CPU | frame media | p95  | p99  | >25 ms | >33 ms | >50 ms | draw media | draw p95 | long tasks | eventos motor |
| --------- | ------- | --- | ----------- | ---- | ---- | ------ | ------ | ------ | ---------- | -------- | ---------- | ------------- |
| A         | neon    | 1×  | 10,11       | 12,2 | 18,2 | 0      | 0      | 0      | 0,14       | 0,2      | 0          | 0             |
| B         | neon    | 1×  | 10,30       | 12,2 | 18,2 | 1      | 1      | 0      | 0,16       | 0,3      | 0          | 21            |
| A         | clasico | 1×  | 10,12       | 12,2 | 18,2 | 0      | 0      | 0      | 0,14       | 0,2      | 0          | 0             |
| B         | clasico | 1×  | 11,16       | 18,2 | 18,3 | 3      | 3      | 0      | 0,14       | 0,2      | 0          | 21            |

¹ Un único frame de 109 ms sin long task asociada. No se reprodujo en la repetición (máximo 36 ms) ni en ninguna otra ejecución a 1×; se atribuye a la contención de CPU con las otras tres mediciones.

**Comparación con Frogger** (misma máquina, sin contención): Frogger dio frame p95 6,1–6,2 ms y `draw` p95 ≤ 0,4 ms (≤ 1,8 ms a 4×). Snake tiene un `draw` aún más barato (p95 ≤ 0,3 ms a 1×, ≤ 1,2 ms a 4×); la diferencia en el frame (p95 12,2 frente a 6,1) se debe a la contención, no al juego: `draw` ocupa < 3 % del frame.

## Decisiones aplicadas

Con la línea base a CPU 1×.

| Id  | Umbral                                                         | Valor medido                                                                                                                                                                                                                       | Decisión                                       |
| --- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| C1  | `draw` p95 en `neon` ≥ 4 ms                                    | 0,2 ms en A y en B                                                                                                                                                                                                                 | No aplica                                      |
| C2  | `draw` p95 `retro` − `clasico` ≥ 1 ms                          | A: 0,3 − 0,2 = 0,1 ms; B: 0,3 − 0,2 = 0,1 ms                                                                                                                                                                                       | No aplica                                      |
| C3  | `draw` p95 en `clasico` ≥ 4 ms                                 | 0,2 ms en A y en B                                                                                                                                                                                                                 | No aplica                                      |
| R1  | p99 B − p99 A ≥ 4 ms, o B con más frames > 33 ms que A         | p99: clasico 0 / 0,1 (rep.), retro 0, neon 0,1 / 0 (rep.) ms. Frames > 33 ms (A → B): clasico 1 → 2 y 0 → 3 (rep.); retro 0 → 0; neon 0 → 2 y 0 → 1 (rep.)                                                                         | **Se cumple (señal débil)**: solo registrar    |
| CSS | En D, p95 o frames > 25 ms bajan ≥ 30 % respecto de A          | p95 12,2 → 12,2 en las tres skins. Frames > 25 ms: clasico 3 → 2 (A repetida: 0), retro 1 → 0, neon 0 → 2. Recuentos de 0–3 en ≈ 2000 frames, sin dirección consistente: ruido de contención                                     | No aplica (no concluyente)                     |

### Rama «no se reproduce»: se cumple

En A y B a 1×, las tres skins tienen p95 de frame ≤ 20 ms (máximo 18,1 ms, y eso bajo contención) y 0 frames > 50 ms (el único caso, `neon` B, no se reprodujo al repetir). No se optimiza nada de C1–C3. La checklist no encontró bugs B1–B3, así que **no hay cambios de código** en `lib/games/snake/`. La instrumentación `PERF-TEMP` se puso, se usó y se retiró (`engine.ts` idéntico a `HEAD`).

Sin cambios de dibujo no se guardaron capturas «antes» ni píxeles (solo sirven para la comparación del paso 6), igual que en Frogger.

## Hallazgos compartidos

Para una spec propia; fuera del alcance de este agente.

- **R1 (`components/game-player.tsx`, `components/game-canvas.tsx`)**: el umbral se cumple por recuento, no por p99. B acumula de forma repetida 1–3 frames > 33 ms más que A en `clasico` y `neon`, mientras el motor tarda ≤ 0,3 ms por frame (p95) también en B. El coste extra está fuera del motor: los `setState` del HUD (`game-player.tsx:28-31`, `:204-214`), el objeto `events` nuevo en cada render, `GameCanvas` sin `React.memo` con `useEffect` sin dependencias (`game-canvas.tsx:21-25`) y, sobre todo en Snake (muere cada ≈ 4 s con entrada aleatoria), el montaje y desmontaje del modal `.modal-bd` de fin de partida. Es la misma hipótesis de la SPEC 19 (R1); en Snake aparece con más claridad que en Frogger porque B provoca 5 fines de partida en 20 s. Señal débil y medida bajo contención: conviene confirmarla sin las otras mediciones antes de abrir la spec.
- **CSS global (`app/globals.css`)**: `gridscroll` (`:94`, `:1514`), `flicker` (`:171`), `backdrop-filter: blur(8px)` (`:199`) y varios `drop-shadow`. El escenario D no muestra efecto medible en Snake.
- **`lib/game-skins.ts:42` (`drawScanlines`)**: 200 `fillRect` por frame en `retro`; medido, solo +0,1 ms de `draw` p95 frente a `clasico`. Si algún día se cachea, debe hacerse en el helper, para los cinco juegos.

## Después

No aplica: no hubo cambios de código.

## Datos que se piden al usuario

Para localizar un tirón en Snake, si lo hay, hace falta información del equipo donde ocurre:

1. ¿Se juega en `npm run dev` (puerto 3000) o en una build de producción? El modo desarrollo duplica renders por `StrictMode`.
2. Navegador y versión, y si la aceleración por hardware está activada (`chrome://gpu`).
3. Frecuencia y número de monitores; gráfica dedicada o integrada.
4. Con qué skin ocurre y en qué momento (al empezar, al comer, al morir y salir el modal, al cambiar de pestaña).
5. Un perfil de rendimiento de Chrome (DevTools → Performance, 5 s de juego).
6. Si el tirón coincide con el fin de partida (modal), apunta a R1 (`GamePlayer`), no al motor de Snake.
