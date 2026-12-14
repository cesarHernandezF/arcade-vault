# Performance de Asteroides — registro de mediciones

Registro del agente `game-performance-booter`, con el método de `specs/19-performance-frogger.md` (medir → decidir con umbrales → optimizar solo lo que pase el umbral → volver a medir) y el formato de `references/performance-frogger.md`.

## Entorno de la medición

| Dato                   | Valor                                                                                                                                                                                                                       |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha                  | 2026-12-14                                                                                                                                                                                                                  |
| Navegador              | Chrome 158.0.8127.109 (Playwright MCP, contexto propio creado con `browser.newContext`), Windows 11                                                                                                                          |
| Modo                   | **Con ventana** (el user agent no contiene `HeadlessChrome`), `document.visibilityState = visible` en todas las ejecuciones                                                                                                  |
| Frecuencia del monitor | **≈ 165 Hz** (mediana de `requestAnimationFrame` en reposo: 6,1 ms), `devicePixelRatio` 1                                                                                                                                  |
| Viewport               | 1280×800                                                                                                                                                                                                                    |
| Servidor               | **Build de producción** (`NEXT_DIST_DIR=.next-perf-asteroides next build` + `next start -p 3101`), verificado: `/_next/static/development/_buildManifest.js` da 404                                                          |
| Contención             | **Durante la línea base corrían en paralelo otras 3 mediciones** (tetris, arkanoid y snake, con sus servidores de producción y sus ventanas en el mismo Chromium). Ver «Efecto de la contención».                           |

### Efecto de la contención

Con cuatro ventanas que animan a la vez en el mismo navegador, el compositor no entrega todos los vsync: el delta de frame salta en múltiplos del vsync (6,1 / 12,2 / 18,2 / 24,3 / 30,3 ms). En la línea base, el frame medio fue de 8,2–12,1 ms, frente a los 6,1 ms de Frogger en una máquina sin carga. La tabla «Después» se midió cuando las otras instancias ya habían terminado y da 6,07–6,45 ms con el mismo código de dibujo. **Por eso las métricas de frame de la línea base están infladas por la contención y no son atribuibles al juego.** El `draw()`, que se mide dentro del propio hilo y no depende del compositor, apenas cambia entre ambas condiciones (p95 de 0,2 ms en las dos).

- La primera ejecución de **B retro 1×** (p99 de 30,3 ms, 11 frames > 33 ms, 1 > 50 ms) es **dudosa por contención**. Se repitió dos veces y dio 0 frames > 33 ms en ambas. Se muestra tachada como referencia y no se usa para decidir.
- La fila **A clasico 4×** tiene 1 frame > 50 ms (109 ms, aislado, sin long task): también se atribuye a la contención y a la carga de la propia ejecución a 4×.

## Protocolo (repetible)

1. Instrumentación temporal `// PERF-TEMP` en `lib/games/asteroides/engine.ts`, activa solo si existe `window.__perf`: `performance.now()` alrededor de `draw()` en `loop` y un contador `events` en `setScore`, `setLives` y `setLevel`, que solo emiten cuando el valor cambia. `NEXT_DIST_DIR=.next-perf-asteroides npm run build` y `NEXT_DIST_DIR=.next-perf-asteroides npx next start -p 3101`. Se comprueba que no es desarrollo: `curl -I http://localhost:3101/_next/static/development/_buildManifest.js` da 404.
2. En Playwright (`browser_run_code_unsafe`) se crea un contexto propio (viewport 1280×800) con `addInitScript`. El script define `window.__perf = { draws: [], events: 0 }`, un bucle `requestAnimationFrame` propio que guarda los deltas en `window.__frames` (sin tocar el código del juego) y un `PerformanceObserver({ entryTypes: ['longtask'] })` que cuenta en `window.__long`.
3. Por cada combinación se carga `/juegos/asteroides/jugar`, se fija la skin con `localStorage.setItem('av-skin:asteroides', <skin>)` y se recarga. Se comprueba que el `<select>` de skin muestra la elegida, se trae la ventana al frente y se fija `Emulation.setCPUThrottlingRate` (CDP) a 1 o 4.
4. Se calientan 3 s, se reinician `__perf`, `__frames` y `__long`, se miden 20 s y se leen los datos.
5. Escenario **A**: sin pulsar teclas. Asteroides no tiene estado `ready`: la partida arranca en `playing` y los asteroides se mueven. A mide `draw()` con 4 asteroides grandes y la nave quieta (más `update()`, que es trivial). Escenario **B**: cada 600 ms, en ciclo, `Space` (disparo), `ArrowLeft` mantenida 150 ms, `Space` y `ArrowUp` mantenida 150 ms (son las teclas que lee `onKeyDown`). Si aparece `.modal-bd` se pulsa `Enter` (no apareció en ninguna ejecución). Escenario **D**: A con `page.addStyleTag({ content: '*{animation:none!important}' })`, que se quita al terminar.
6. Métricas: delta de frame, tiempo de `draw()`, long tasks y eventos del motor. Percentiles `sorted[floor(p·n)]`. No se contaron renders de `GamePlayer` ni de `GameCanvas`: el hallazgo compartido ya está medido en `references/performance-frogger.md` (49 renders por 74 eventos, sin efecto en el frame), y Asteroides emite todavía menos eventos (≤ 13 en 20 s).

## Antipatrones estáticos

| Id  | Antipatrón                                    | Ubicación                                                                                                                                                                                                                                                                                                  | Veredicto                                                     |
| --- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| C1  | Sombra por entidad con `save()`/`restore()`   | `applyGlow` en `entities.ts:11`, usado por entidad y por frame: bala `entities.ts:42`, asteroide `:97`, power-up `:138` y `:145` (dos `save/restore`), nave `:227` y `:245`, iconos de vida `engine.ts:219` y título de GAME OVER `engine.ts:249`. Con `neon` (`glow: 12`) son ≈ 4–30 sombras por frame. | **Presente**; no pasa el umbral (ver Decisiones)              |
| C2  | Scanlines con cientos de `fillRect`           | `engine.ts:269` llama a `drawScanlines` (`lib/game-skins.ts:42`): 200 `fillRect` por frame en `retro`.                                                                                                                                                                                                      | **Presente** (helper compartido); no pasa el umbral           |
| C3  | Capa estática redibujada                      | `engine.ts:260`: el fondo es un solo `fillRect`. No hay zonas ni marcas estáticas.                                                                                                                                                                                                                         | Ausente                                                       |
| B1  | `destroy()` incompleto o bucles duplicados    | `destroy()` (`engine.ts:331–336`) marca `destroyed`, cancela el rAF (`stopLoop`, `:288`) y quita `keydown` y `keyup` (`:334–335`). `startLoop` no arranca un segundo bucle si `rafId !== null`; `restart()` y `setSkin()` no arrancan bucles.                                                              | Ausente                                                       |
| B2  | Eventos emitidos en cada frame                | `setScore`, `setLives` y `setLevel` (`engine.ts:70–84`) salen si el valor no cambia. Las emisiones iniciales (`:295–297`) son una sola vez.                                                                                                                                                               | Ausente                                                       |
| B3  | `dt` sin acotar o lógica atada al framerate   | `dt` acotado a 50 ms (`engine.ts:275`). **Pero** el arrastre de la nave (`DRAG = 0.987`, antes `entities.ts:197–198`) se aplicaba **por frame**, sin `dt`. Detalle cosmético sin corregir: el parpadeo de la llama (`Math.random() > 0.35`, `entities.ts:240`) se sortea por frame.                       | **Presente → corregido** (bug de jugabilidad, ver Decisiones) |
| B4  | Asignaciones por frame                        | `filter` y `concat` crean arrays nuevos en cada `update` (`engine.ts:144–200`). `rgba()` con `toFixed` crea un string por partícula y frame (`entities.ts:278`) y otro para la llama (`:244`). Hay plantillas de texto en el HUD (`engine.ts:235–242`) y `font` se asigna cada frame (`:233`, `entities.ts:146`). | Presente; no se corrige (el `draw` p95 es ≤ 1,1 ms a 4×)      |

## Línea base

Todos los tiempos en ms. Línea base con contención (ver arriba).

| Escenario | Skin    | CPU | frame media | p95  | p99  | >25 ms | >33 ms | >50 ms | draw media | draw p95 | long tasks | eventos motor |
| --------- | ------- | --- | ----------- | ---- | ---- | ------ | ------ | ------ | ---------- | -------- | ---------- | ------------- |
| A         | clasico | 1×  | 9,43        | 12,2 | 18,2 | 2      | 0      | 0      | 0,07       | 0,2      | 0          | 1             |
| B         | clasico | 1×  | 9,80        | 12,2 | 18,2 | 2      | 1      | 0      | 0,11       | 0,2      | 0          | 9             |
| A         | clasico | 4×  | 10,17       | 12,2 | 24,2 | 8      | 1      | 1 ¹    | 0,32       | 0,5      | 0          | 0             |
| B         | clasico | 4×  | 9,83        | 12,2 | 12,3 | 2      | 0      | 0      | 0,52       | 0,8      | 0          | 9             |
| A         | retro   | 1×  | 8,15        | 12,2 | 12,2 | 0      | 0      | 0      | 0,08       | 0,2      | 0          | 0             |
| A         | retro   | 1× ² | 8,80       | 12,2 | 18,2 | 1      | 0      | 0      | 0,10       | 0,2      | 0          | 0             |
| ~~B~~     | ~~retro~~ | ~~1×~~ ³ | ~~9,67~~ | ~~18,2~~ | ~~30,3~~ | ~~22~~ | ~~11~~ | ~~1~~ | ~~0,12~~ | ~~0,2~~ | ~~0~~ | ~~4~~ |
| B         | retro   | 1× ² | 9,90       | 12,2 | 18,2 | 3      | 0      | 0      | 0,13       | 0,2      | 0          | 8             |
| B         | retro   | 1× ² | 10,13      | 12,2 | 18,2 | 0      | 0      | 0      | 0,13       | 0,2      | 0          | 10            |
| A         | retro   | 4×  | 10,29       | 12,2 | 18,2 | 1      | 1      | 0      | 0,50       | 0,8      | 0          | 0             |
| B         | retro   | 4×  | 10,78       | 18,2 | 24,2 | 7      | 1      | 0      | 0,73       | 1,1      | 0          | 12            |
| A         | neon    | 1×  | 9,57        | 12,2 | 18,2 | 0      | 0      | 0      | 0,08       | 0,2      | 0          | 2             |
| B         | neon    | 1×  | 10,92       | 12,2 | 18,2 | 1      | 0      | 0      | 0,11       | 0,2      | 0          | 8             |
| A         | neon    | 4×  | 10,86       | 18,1 | 18,3 | 1      | 0      | 0      | 0,42       | 0,7      | 0          | 1             |
| B         | neon    | 4×  | 12,14       | 18,2 | 30,3 | 25     | 5      | 0      | 0,60       | 1,0      | 0          | 13            |
| D         | clasico | 1×  | 9,63        | 12,2 | 12,3 | 2      | 0      | 0      | 0,06       | 0,1      | 0          | 0             |
| D         | retro   | 1×  | 10,41       | 12,2 | 18,2 | 0      | 0      | 0      | 0,10       | 0,2      | 0          | 0             |
| D         | neon    | 1×  | 10,62       | 12,2 | 18,2 | 0      | 0      | 0      | 0,08       | 0,2      | 0          | 1             |

¹ Un frame aislado de 109 ms sin long task: contención y throttling. ² Repeticiones. ³ Primera ejecución, dudosa por contención: las dos repeticiones dan 0 frames > 33 ms. No se usa para decidir.

Los eventos en A (1–2) son la puntuación o una vida perdida cuando un asteroide choca con la nave quieta al terminar su invencibilidad. En B hubo 8–13 eventos en 20 s y ningún fin de partida.

## Decisiones aplicadas

Se evalúan con la línea base a CPU 1× y, para retro, con las repeticiones.

| Id  | Umbral                                                          | Valor medido                                                                                                                                                                                                                  | Decisión                     |
| --- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| R1  | p99 de B − p99 de A ≥ 4 ms, o B tiene más frames > 33 ms que A  | clasico 18,2 − 18,2 = 0; retro 18,2 − 18,2 = 0 (repetición emparejada); neon 18,2 − 18,2 = 0 ms. Frames > 33 ms: clasico A 0 / B 1 (1 frame, con contención); retro 0 / 0; neon 0 / 0                                           | No aplica (solo registrar)   |
| C1  | `draw` p95 en `neon` ≥ 4 ms                                     | 0,2 ms en A y en B (0,7–1,0 ms a 4×)                                                                                                                                                                                           | No aplica                    |
| C2  | `draw` p95 `retro` − `clasico` ≥ 1 ms                           | A: 0,2 − 0,2 = 0 ms; B: 0,2 − 0,2 = 0 ms (a 4×: 0,3 ms)                                                                                                                                                                       | No aplica                    |
| C3  | `draw` p95 en `clasico` ≥ 4 ms                                  | 0,2 ms en A y en B                                                                                                                                                                                                             | No aplica                    |
| CSS | En D, p95 de frame o frames > 25 ms bajan ≥ 30 % respecto de A  | p95 de frame 12,2 → 12,2 ms en las tres skins. Frames > 25 ms: clasico 2 → 2, retro 0 → 0, neon 0 → 0                                                                                                                         | No aplica (solo registrar)   |
| B3  | Bug de lógica atada al framerate                                | `DRAG = 0.987` por frame: velocidad máxima con empuje sostenido `THRUST·dt·DRAG/(1−DRAG)` ≈ **329 px/s a 60 Hz** y ≈ **120 px/s a 165 Hz**. Tras 1 s sin empuje conserva el 45,6 % de la velocidad a 60 Hz y el 11,6 % a 165 Hz. | **Se aplica (bug)**          |

**Corrección B3** (`lib/games/asteroides/entities.ts`, `Ship.update`): el arrastre se escala con el tiempo, `const drag = DRAG ** (dt * 60)`. A 60 Hz (`dt = 1/60`) el factor es exactamente `DRAG`, así que la jugabilidad de referencia no cambia. A 165 Hz la nave recupera la inercia y la velocidad máxima de 60 Hz. No toca el dibujo. El orden de las operaciones (empuje → arrastre → posición) se mantiene.

### Rama «no se reproduce»: se cumple

En A y B, a 1×, las tres skins tienen p95 de frame ≤ 20 ms (máximo 12,2 ms con contención; 6,1–6,2 ms sin ella) y 0 frames > 50 ms (descartada la ejecución dudosa ³). **No hay tirón reproducible atribuible a Asteroides**, así que no se aplica ninguna optimización C1–C3 ni se crea `render-cache.ts`. Solo se corrige el bug B3.

Comparación con Frogger (`references/performance-frogger.md`), misma máquina y mismo navegador: Frogger tenía `draw` p95 ≤ 0,4 ms a 1× y ≤ 1,8 ms a 4×; Asteroides tiene 0,2 ms a 1× y ≤ 1,1 ms a 4×. Sin contención, el frame es el mismo (6,1–6,2 ms de p95 a 165 Hz).

## Hallazgos compartidos

Fuera del alcance del agente. Se registran para una spec propia y ninguno pasa su umbral en este juego.

- **R1 (`GamePlayer` y `GameCanvas`)**: `GameCanvas` no está memoizado, el objeto `events` es nuevo en cada render de `GamePlayer` (`components/game-player.tsx:204`) y el primer `useEffect` de `GameCanvas` no tiene dependencias (`components/game-canvas.tsx:21`). Medido aquí: B − A de p99 = 0 ms en las tres skins. Asteroides emite pocos eventos (8–13 en 20 s), así que el coste no es medible.
- **CSS global** (`app/globals.css`: `gridscroll` en las líneas 94 y 1514, `flicker` en la 171, `backdrop-filter: blur` en la 199 y numerosos `drop-shadow`): D frente a A, sin cambio en el p95 ni en los frames > 25 ms.
- **`lib/game-skins.ts`**: `drawScanlines` hace 200 `fillRect` por frame en `retro`. Medido aquí: `retro` − `clasico` = 0 ms de `draw` p95 a 1× y 0,3 ms a 4×. Si algún juego llega al umbral C2, conviene precalcularlas en el helper compartido (una spec propia) en vez de en cada motor.
- **Lint con builds paralelas**: `eslint.config.mjs` ignora `.next/` pero no los directorios `.next-perf-*` que crea `NEXT_DIST_DIR`. Mientras existen, `npm run lint` da cientos de errores en código generado. Con `--ignore-pattern ".next-perf-*/**"` el proyecto pasa con 0 errores. Afecta solo a la medición en paralelo (`next.config.ts`, marcado `TEMP-PARALLEL-PERF`).

## Después

Build reconstruida con la corrección B3 (y la instrumentación todavía puesta), misma máquina, mismo modo y mismo protocolo, **ya sin las otras tres mediciones en paralelo**. Por eso el frame baja y la mejora no es atribuible a B3, que no toca el dibujo. El `draw` se mantiene igual.

| Escenario | Skin    | CPU | frame media | p95 | p99 | >25 ms | >33 ms | >50 ms | draw media | draw p95 | long tasks | eventos motor |
| --------- | ------- | --- | ----------- | --- | --- | ------ | ------ | ------ | ---------- | -------- | ---------- | ------------- |
| A         | clasico | 1×  | 6,45        | 12,1 | 12,2 | 0     | 0      | 0      | 0,08       | 0,2      | 0          | 1             |
| B         | clasico | 1×  | 6,07        | 6,1 | 6,2 | 0      | 0      | 0      | 0,09       | 0,2      | 0          | 2             |
| A         | retro   | 1×  | 6,12        | 6,2 | 6,2 | 0      | 0      | 0      | 0,11       | 0,2      | 0          | 0             |
| B         | retro   | 1×  | 6,12        | 6,2 | 6,2 | 0      | 0      | 0      | 0,13       | 0,2      | 0          | 7             |
| A         | neon    | 1×  | 6,07        | 6,1 | 6,2 | 0      | 0      | 0      | 0,08       | 0,2      | 0          | 0             |
| B         | neon    | 1×  | 6,08        | 6,2 | 6,2 | 0      | 0      | 0      | 0,11       | 0,2      | 0          | 5             |

Ningún p99 empeora respecto de la línea base. Comprobaciones funcionales tras la corrección, con la skin `clasico`:

- La puntuación sube en el HUD (0 → 90).
- PAUSA detiene el bucle y REANUDAR lo reactiva.
- Cambiar a `neon` en pausa redibuja el canvas (`.playwright-screenshots/perf-asteroides-neon-pausa-despues.png`) y cambiar a `retro` en caliente también (`perf-asteroides-retro-caliente-despues.png`).
- FIN abre el modal con la puntuación final (90) y JUGAR DE NUEVO lo cierra y reinicia el HUD a 0, 3 vidas y nivel 01.
- La consola no muestra errores ni advertencias.

Comparación de píxeles: no aplica. B3 no toca el código de dibujo, y la escena de Asteroides es aleatoria en cada carga (posición y forma de los asteroides), así que `getImageData` no es comparable entre cargas. Las capturas `perf-asteroides-<skin>-antes.png` quedan como referencia visual.

## Datos que se piden al usuario

1. ¿En qué monitor se juega y a qué frecuencia (60, 144, 165 Hz)? Antes de la corrección B3, en un monitor de más de 60 Hz la nave frenaba antes y era más lenta. Conviene probar que ahora se siente como a 60 Hz.
2. Si hay tirones en Asteroides: ¿se juega en `npm run dev` o en producción? Además: navegador y versión, aceleración por hardware (`chrome://gpu`), gráfica, skin y momento en que ocurre (al disparar, en explosiones grandes, al pasar de nivel).
3. Un perfil de Chrome (DevTools → Performance, 5 s de juego) si el tirón persiste en producción.
