# Performance de Arkanoid — registro de mediciones

Auditoría del agente `game-performance-booter` con el método de `specs/19-performance-frogger.md` (medir → decidir con umbrales → optimizar solo lo justificado → volver a medir). Formato de `references/performance-frogger.md`.

## Entorno de la medición

| Dato                   | Valor                                                                                                                                                                                                                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha                  | 2026-12-14                                                                                                                                                                                                                                                                             |
| Navegador              | Chrome 158 (Playwright MCP, contexto propio creado con `browser.newContext()`), Windows 11                                                                                                                                                                                             |
| Modo                   | **Con ventana** (el user agent no contiene `HeadlessChrome`)                                                                                                                                                                                                                          |
| Frecuencia del monitor | **≈ 165 Hz** (los deltas de frame salen cuantizados en múltiplos de 6,06 ms: 6,1 / 12,1 / 18,2 / 24,3 / 30,3). `devicePixelRatio` 1                                                                                                                                                  |
| Viewport               | 1280×800                                                                                                                                                                                                                                                                               |
| Servidor               | **Build de producción** (`NEXT_DIST_DIR=.next-perf-arkanoid npm run build` + `next start -p 3103`), verificado: `/_next/static/development/_buildManifest.js` da 404                                                                                                                  |
| **Contención de CPU**  | **Alta.** Se midió a la vez que otras 3 instancias del agente (asteroides, tetris, snake), cada una con su build, su `next start` y su ventana de Chrome con un juego en marcha. Además había un `next dev` ajeno en el puerto 3000. |

**Efecto de la contención.** La mediana del delta de frame es 12,1 ms (la mitad de 165 Hz), no 6,06 ms como en Frogger: el compositor perdía uno de cada dos vsync con cuatro ventanas animando a la vez. No es coste del juego: `draw()` p95 es 0,2–0,3 ms a 1×. Por eso los percentiles de frame de este informe **no son comparables en valor absoluto** con los de Frogger (medido sin contención); sí lo son los tiempos de `draw()`. Las ejecuciones con picos atípicos se repitieron (ver «Repeticiones»).

## Protocolo (repetible)

1. Instrumentación `PERF-TEMP` temporal en `lib/games/arkanoid/engine.ts`, activa solo con `window.__perf`: tiempo de `draw()` en `loop` y contador de eventos del motor (`onScore`, `onLives`, `onLevel`, envueltos al entrar en `createEngine`). `NEXT_DIST_DIR=.next-perf-arkanoid npm run build`; `NEXT_DIST_DIR=.next-perf-arkanoid npx next start -p 3103`; comprobar el 404 de `/_next/static/development/_buildManifest.js`.
2. Playwright (`browser_run_code_unsafe`): contexto nuevo con viewport 1280×800 y `addInitScript` que define `window.__perf = { draws: [], events: 0 }`, un bucle `requestAnimationFrame` propio que guarda los deltas en `window.__frames` (sin tocar el código del juego) y un `PerformanceObserver` de `longtask` que cuenta en `window.__long`.
3. Por combinación: `localStorage.setItem('av-skin:arkanoid', <skin>)`, recarga, esperar `canvas.game-canvas`, `bringToFront()`, `Emulation.setCPUThrottlingRate` (CDP) a 1 o 4.
4. Calentar 3 s, reiniciar contadores, medir 20 s.
5. Escenario **A**: sin teclas. Escenario **B**: cada 600 ms se mantiene `ArrowLeft` o `ArrowRight` (alternando) 300 ms, que es la entrada del motor (`onKeyDown`, `engine.ts:251`); si aparece `.modal-bd` se pulsa **JUGAR DE NUEVO** (equivale a `restart()`). Escenario **D**: A con `*{animation:none!important}` inyectado con `addStyleTag`.
6. Percentiles `sorted[floor(p·n)]`. Frames > 25, > 33 y > 50 ms.

**Particularidad de Arkanoid: no tiene estado `ready`.** El motor arranca en `playing` en cuanto carga el spritesheet (`engine.ts:420`). Por eso A no es «solo `draw()`»: la bola juega con la pala quieta, rompe ladrillos, pierde las 3 vidas y termina en `GAME OVER` con el modal de `GamePlayer` abierto antes de los 20 s (6–8 eventos del motor). B mantiene la partida viva con 29–37 eventos.

Renders de `GamePlayer`/`GameCanvas`: no se instrumentaron (el hallazgo de React ya está medido en `references/performance-frogger.md` y no se tocan componentes compartidos).

## Antipatrones estáticos

Líneas de `lib/games/arkanoid/engine.ts` (estado de `main`, sin cambios).

| Id  | Veredicto                 | Dónde                                                                                       | Detalle                                                                                                                                                                                                                                                                                                       |
| --- | ------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | Presente (ya mitigado)    | `engine.ts:266-270` (`applyGlow`), `283-298` (`buildBrickCache`), `308-316`, `355-363`, `378` | Los ladrillos (hasta 60) **ya se dibujan desde sprites precalculados** por color con margen de glow (`brickCache`, invalidada en `setSkin`, `engine.ts:452`). Solo quedan con `shadowBlur` por frame en `neon` la paleta, la bola y las 3 bolas de vidas del HUD: ≈ 5 sombras por frame (+1 en el overlay de fin). |
| C2  | Presente                  | `engine.ts:384` → `lib/game-skins.ts:42-45`                                                  | En `retro`, `drawScanlines` hace 200 `fillRect` por frame. El coste está en el helper compartido.                                                                                                                                                                                                             |
| C3  | Ausente                   | `engine.ts:336-338`, `341-346`                                                              | El fondo es un único `fillRect`. Los ladrillos no son estáticos (desaparecen al romperse) y ya son un `drawImage` cada uno en `neon`/`retro` o un recorte del spritesheet en `clasico`.                                                                                                                       |
| B1  | Ausente                   | `engine.ts:397-405`, `425-464`                                                              | `destroy()` cancela el rAF, la carga del spritesheet y los tres listeners, y pausa los clones de audio. `startLoop` no arranca si `rafId !== null`; `restart()` y `setSkin()` no crean bucles. Verificado en navegador: 1 `draw()` por frame (90/90) tras 3 ciclos PAUSA/REANUDAR y tras FIN + JUGAR DE NUEVO.     |
| B2  | Ausente                   | `engine.ts:110-119`, `147-158`, `224-227`                                                   | `setScore`/`setLives` solo emiten si el valor cambia; `onLevel` solo al pasar de nivel. `initGame` emite una vez de forma incondicional (diseño documentado: React pudo reiniciar su estado).                                                                                                                  |
| B3  | Ausente                   | `engine.ts:390`, `constants.ts:100`                                                         | `dt` acotado a `MAX_DT = 50 ms`; movimiento en px/s, independiente del refresco. Con la bola más rápida (nivel 5, `vy` = 438 px/s) avanza como mucho 21,9 px por frame acotado, menos que la ventana de rebote de la pala (14 + 8 = 22 px): no atraviesa la pala ni tras una pestaña oculta.               |
| B4  | Presente (leve)           | `engine.ts:237`, `369-375`                                                                  | Por frame: `explosions.filter` crea un array nuevo, dos plantillas de texto del HUD y se reasignan `font`/`textAlign`. El `Image` se carga dentro de `createEngine` (`engine.ts:414`). Coste no medible (`draw` p95 0,2–0,3 ms): no se toca.                                                                  |

## Línea base

Todos los tiempos en ms. Cada ejecución: ≈ 1650–2460 frames en 20 s.

| Escenario | Skin    | CPU | frame media | p95  | p99  | >25 ms | >33 ms | >50 ms | draw media | draw p95 | long tasks | eventos motor |
| --------- | ------- | --- | ----------- | ---- | ---- | ------ | ------ | ------ | ---------- | -------- | ---------- | ------------- |
| A         | clasico | 1×  | 10,33       | 12,2 | 18,2 | 1      | 0      | 0      | 0,12       | 0,2      | 0          | 8             |
| B         | clasico | 1×  | 9,38        | 12,2 | 18,2 | 2      | 0      | 0      | 0,11       | 0,2      | 0          | 37            |
| A         | clasico | 4×  | 10,54       | 12,2 | 18,2 | 1      | 0      | 0      | 0,64       | 0,9      | 0          | 8             |
| B         | clasico | 4×  | 10,61       | 12,2 | 18,2 | 1      | 0      | 0      | 0,58       | 0,8      | 0          | 36            |
| A         | retro   | 1×  | 9,73        | 12,2 | 18,2 | 2      | 0      | 0      | 0,19       | 0,3      | 0          | 8             |
| B         | retro   | 1×  | 8,14        | 12,2 | 12,2 | 0      | 0      | 0      | 0,15       | 0,3      | 0          | 33            |
| A         | retro   | 4×  | 10,09       | 12,2 | 18,2 | 1      | 0      | 0      | 1,07       | 1,4      | 0          | 6             |
| B         | retro   | 4×  | 9,81        | 12,2 | 18,2 | 0      | 0      | 0      | 1,01       | 1,4      | 0          | 34            |
| A         | neon    | 1×  | 9,61        | 18,2 | 24,3 | 19     | 8      | 0      | 0,18       | 0,3      | 0          | 6             |
| B         | neon    | 1×  | 9,77        | 12,2 | 18,2 | 5      | 2      | 0      | 0,15       | 0,3      | 0          | 30            |
| A         | neon    | 4×  | 10,35       | 12,2 | 18,2 | 3      | 0      | 0      | 0,90       | 1,2      | 0          | 8             |
| B         | neon    | 4×  | 10,79       | 18,2 | 24,3 | 5      | 1      | 0      | 0,90       | 1,2      | 0          | 29            |
| D         | clasico | 1×  | 10,86       | 18,1 | 18,3 | 2      | 0      | 0      | 0,13       | 0,2      | 0          | 6             |
| D         | retro   | 1×  | 12,13       | 18,2 | 30,3 | 25     | 9      | 0      | 0,20       | 0,3      | 0          | 6             |
| D         | neon    | 1×  | 10,14       | 12,2 | 18,2 | 2      | 0      | 0      | 0,18       | 0,3      | 0          | 8             |

### Repeticiones (casos dudosos por contención)

A·neon 1× y D·retro 1× tuvieron picos de frame sin aumento de `draw()` (0,3 ms), señal de contención externa. Se repitieron, en pares consecutivos A/D, para decidir el umbral CSS con mediciones tomadas en condiciones parecidas:

| Escenario | Skin  | CPU | frame media | p95  | p99  | >25 ms | >33 ms | >50 ms | draw media | draw p95 | long tasks | eventos motor |
| --------- | ----- | --- | ----------- | ---- | ---- | ------ | ------ | ------ | ---------- | -------- | ---------- | ------------- |
| A (rep.)  | neon  | 1×  | 10,50       | 12,2 | 18,2 | 0      | 0      | 0      | 0,17       | 0,3      | 0          | 8             |
| D (rep.)  | neon  | 1×  | 10,69       | 12,2 | 18,2 | 0      | 0      | 0      | 0,17       | 0,3      | 0          | 8             |
| A (rep.)  | retro | 1×  | 9,82        | 12,2 | 18,2 | 2      | 0      | 0      | 0,19       | 0,3      | 0          | 8             |
| D (rep.)  | retro | 1×  | 10,26       | 12,2 | 18,2 | 1      | 1      | 0      | 0,19       | 0,3      | 0          | 8             |

Los picos de la primera A·neon (8 frames > 33 ms) y D·retro (9 frames > 33 ms) no se repiten: eran contención.

### Comparación con Frogger

| Métrica (1×)        | Frogger (sin contención) | Arkanoid (con contención) |
| ------------------- | ------------------------ | ------------------------- |
| `draw` p95 clasico  | 0,3–0,4 ms               | 0,2 ms                    |
| `draw` p95 retro    | 0,3 ms                   | 0,3 ms                    |
| `draw` p95 neon     | 0,3–0,4 ms               | 0,3 ms                    |
| `draw` p95 a 4×     | ≤ 1,8 ms                 | ≤ 1,4 ms                  |
| frame p95 (A y B)   | 6,1–6,2 ms               | 12,2–18,2 ms (vsync perdidos por contención) |
| frames > 50 ms      | 0                        | 0                         |
| long tasks          | 0                        | 0                         |

El coste de dibujo de Arkanoid es igual o menor que el de Frogger. La diferencia de frame p95 viene del entorno (cuatro ventanas animando y cuatro servidores), no del motor.

## Decisiones aplicadas

Se evalúan con la línea base a CPU 1×.

| Id  | Umbral                                                         | Valor medido                                                                                                                                                                                                                                                                         | Decisión                         |
| --- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| C1  | `draw` p95 en `neon` ≥ 4 ms                                    | 0,3 ms en A y en B (1,2 ms a 4×)                                                                                                                                                                                                                                                     | No aplica                        |
| C2  | `draw` p95 `retro` − `clasico` ≥ 1 ms                          | A: 0,3 − 0,2 = 0,1 ms; B: 0,3 − 0,2 = 0,1 ms (0,5–0,6 ms a 4×)                                                                                                                                                                                                                       | No aplica                        |
| C3  | `draw` p95 en `clasico` ≥ 4 ms                                 | 0,2 ms en A y en B                                                                                                                                                                                                                                                                   | No aplica                        |
| R1  | p99 B − p99 A ≥ 4 ms, o B con más frames > 33 ms que A         | p99: clasico 18,2 − 18,2 = 0; retro 12,2 − 18,2 = −6,0; neon 18,2 − 24,3 = −6,1 (con la repetición de A: 0). Frames > 33 ms (B/A): clasico 0/0, retro 0/0, neon 2/8 (2/0 contra la repetición). Solo contra la repetición de neon se cumpliría la segunda condición, por 2 frames, con `draw` p95 de 0,3 ms en ambos | No aplica (ruido de contención; ver hallazgos) |
| CSS | En D, p95 de frame o frames > 25 ms bajan ≥ 30 % respecto de A | Pares consecutivos: neon p95 12,2 → 12,2, > 25 ms 0 → 0; retro p95 12,2 → 12,2, > 25 ms 2 → 1 (1 frame); clasico p95 12,2 → 18,1 (sube). La primera pasada (neon 18,2 → 12,2) se debía a una A contaminada por contención                                                         | No aplica                        |

### Rama «no se reproduce»: se cumple

En A y B a 1× las tres skins tienen p95 de frame ≤ 20 ms (máximo 18,2 ms, aun con contención) y 0 frames > 50 ms, con 0 long tasks. No se aplica ninguna optimización C1–C3. La checklist no encontró bugs B1–B3, así que **no hay cambios de código**.

## Hallazgos compartidos

Para una spec propia (no se corrigen aquí):

- **R1 (`GamePlayer`/`GameCanvas`):** sin señal medible en Arkanoid. B tuvo 2 frames > 33 ms en `neon` frente a 0 de la repetición de A; con `draw()` en 0,3 ms y picos parecidos en escenarios sin eventos (A·neon primera pasada, D·retro), se atribuye a la contención. **Dudoso:** conviene repetir B vs A en `neon` sin otras mediciones en paralelo. Ya registrado en `references/performance-frogger.md` (sin `React.memo`, `events` nuevo por render, `setState` por evento).
- **CSS global:** sin efecto medible en D.
- **`lib/game-skins.ts` (`drawScanlines`):** 200 `fillRect` por frame en `retro`; aquí cuesta ≈ 0,1 ms (0,5 ms a 4×). Por debajo del umbral, pero es el mismo helper en todos los juegos con `retro`; si otro juego lo dispara, la solución natural (scanlines precalculadas en un canvas y un `drawImage`) iría en el helper compartido.
- **Entorno (no es del juego):** `next build` con `NEXT_DIST_DIR` añadió `.next-perf-*/types/**/*.ts` al `include` de `tsconfig.json` y lo reformateó. Hay que revertirlo (`git checkout -- tsconfig.json`) cuando terminen todas las instancias.

## Después

No aplica: no hubo cambios de código (rama «no se reproduce» y sin bugs B1–B3). La instrumentación `PERF-TEMP` se retiró restaurando `lib/games/arkanoid/engine.ts` desde git; `grep -rn "PERF-TEMP\|__perf" lib/games/arkanoid` no devuelve nada. Lint sin errores y build de producción correcta.

## Datos que se piden al usuario

Si notas tirones en Arkanoid, hace falta:

1. ¿Juegas en `npm run dev` (puerto 3000) o en una build de producción? El modo desarrollo duplica renders por `StrictMode` y es más lento.
2. Navegador y versión, y si la aceleración por hardware está activa (`chrome://gpu`).
3. Frecuencia y número de monitores; gráfica dedicada o integrada.
4. Skin (`clasico`, `retro`, `neon`) y momento (al romper ladrillos, al perder vida, al pasar de nivel, al cambiar de pestaña).
5. Un perfil de Chrome (DevTools → Performance, 5 s de juego).
6. Para confirmar R1 sin dudas: una medición de este protocolo **sin otras mediciones en paralelo** (A y B en `neon` a 1×).
