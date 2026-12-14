# SPEC PERF 01 — Performance de Frogger: medir primero, optimizar lo que la medición justifique

> **Status:** Implementado
> **Depends on:** `specs/game-jam/frogger/01-frogger-core.md` (motor de Frogger), `specs/10-skins-sistema.md` (SPEC SKINS 00, `setSkin`, glow y scanlines), `specs/17-skins-frogger.md` (skins de Frogger), `specs/16-mobile-jugar-frogger.md` (mando táctil, no se toca)
> **Date:** 2026-12-14
> **Objective:** Medir con un protocolo reproducible los tirones de Frogger en sus tres skins y aplicar solo las optimizaciones de React (`GamePlayer`, `GameCanvas`) y de dibujo del canvas (`lib/games/frogger/engine.ts`) que la medición justifique, sin cambiar el aspecto ni el comportamiento de ningún juego.

---

## Por qué existe esta spec

En `/juegos/frogger/jugar`, en escritorio, el juego va a tirones (FPS bajos) y el problema no está atribuido: no se sabe con qué skin ocurre ni qué lo causa. Hay dos hipótesis que no se han medido.

**Hipótesis del usuario: React dispara demasiados renders.** Lo que muestra el código:

- El bucle de dibujo corre fuera de React, en `requestAnimationFrame` (`loop`, `lib/games/frogger/engine.ts:529`). React no se entera de los frames.
- Frogger solo llama a `events.onScore`, `onLives` y `onLevel` cuando el valor cambia (`setScore` y `setLevel`, líneas 107–116; `killFrog`, línea 153). Son pocas veces por minuto, no 60 por segundo.
- Cada una de esas llamadas es un `setState` de `GamePlayer` (`components/game-player.tsx:205–207`), que vuelve a renderizar todo el componente: el HUD, el pie táctil, el modal y `GameCanvas`.
- `GameCanvas` no está memoizado y recibe un objeto `events` nuevo en cada render de `GamePlayer` (líneas 204–214). Su primer `useEffect` no tiene lista de dependencias y se ejecuta en cada render (`components/game-canvas.tsx:21`). Es barato, pero ocurre en el mismo frame en que el motor emite el evento.

Conclusión provisional: React puede causar un micro-tirón puntual por evento, pero no tirones sostenidos. Falta medirlo.

**Hipótesis del agente: el dibujo del canvas.** Lo que muestra el código:

- `withGlow` (línea 280) hace `save()`, `shadowBlur` y `restore()` por cada coche, camión, tronco, grupo de tortugas, meta y la rana, en cada frame. Con `skin.effects.glow > 0` (`neon`) hay del orden de 20 sombras por frame.
- `drawScanlines` (`lib/game-skins.ts:42`) hace unos 200 `fillRect` por frame en `retro`.
- `drawZones` redibuja 15 franjas y las marcas de carretera en cada frame, aunque nunca cambian.

**Sospecha secundaria: el CSS global.** `app/globals.css` tiene una animación infinita de rejilla (`gridscroll`), un parpadeo (`flicker`), un `backdrop-filter: blur` y varios `filter: drop-shadow`. Se recomponen encima o alrededor del canvas. Esta spec solo lo mide; no lo modifica (ver Scope).

Como ninguna hipótesis está confirmada, el flujo es **medir → decidir con una tabla de umbrales → optimizar solo lo que pase el umbral → volver a medir**. Si la medición no reproduce el problema, la spec termina sin tocar código y lo deja documentado.

### Cómo se mide

Se mide sobre la **build de producción** (`npm run build && npm start`), no sobre `npm run dev`: el modo desarrollo duplica renders por `StrictMode` y no sirve para contar renders. Se usa Playwright (`browser_run_code_unsafe` y `browser_evaluate`) con el navegador en modo con ventana (`headless: false`) siempre que sea posible, porque el Chromium sin ventana usa renderizado por software y distorsiona el coste de `shadowBlur`. El modo usado queda anotado en el registro de resultados.

Escenarios (20 s cada uno, tras 3 s de calentamiento):

| Id  | Escenario                         | Qué aísla                                                                                                                                         |
| --- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| A   | `ready`: sin pulsar ninguna tecla | Coste puro de `draw()` con todas las entidades y sin eventos de React (en `ready`, `update()` no hace nada).                                      |
| B   | `playing`: salto cada 600 ms      | Coste de `draw()` + lógica + los `setState` de React por score, vidas y nivel. Se reinicia con `Enter` en `GAME OVER` para mantener 20 s activos. |
| D   | A con animaciones CSS apagadas    | Aporte del CSS global: se inyecta `*{animation:none!important}` solo durante la medición (no se guarda).                                          |

Cada escenario A y B se mide en las tres skins (`clasico`, `retro`, `neon`) con CPU normal (1×) y con CPU limitada a 4× (`Emulation.setCPUThrottlingRate`, solo como prueba de esfuerzo que amplifica diferencias). D se mide en las tres skins a 1×.

Métricas por ejecución:

- **Delta de frame** (ms entre llamadas consecutivas de `requestAnimationFrame`): media, p95, p99 y número de frames > 25 ms y > 50 ms.
- **Tiempo de `draw()`** (ms): media y p95, medido con `performance.now()` alrededor de la llamada (instrumentación temporal).
- **Long tasks** (> 50 ms) con `PerformanceObserver`.
- **Renders** de `GamePlayer` y de `GameCanvas` durante la ejecución (instrumentación temporal) y número de eventos del motor (`onScore`, `onLives`, `onLevel`).

---

## Scope

**In:**

- Instrumentación **temporal** (no se commitea) en `lib/games/frogger/engine.ts`, `components/game-player.tsx` y `components/game-canvas.tsx`, activada solo si existe `window.__perf`.
- Nuevo archivo `references/performance-frogger.md`: protocolo de medición, tabla «Línea base», tabla de decisiones aplicadas y tabla «Después».
- Optimizaciones **condicionadas** a la medición (ver «Umbrales de decisión»):
  - **R1** — Reducir los `useState` de `GamePlayer` al mínimo. Score, vidas, nivel y lines salen de `useState`: viven en `useRef` y el HUD se actualiza escribiendo directamente en su nodo del DOM (`ref.current.textContent`), sin re-render. `events` y `onEngine` pasan a ser estables y `GameCanvas` se memoiza. Solo se mantiene `useState` para lo que cambia la estructura del JSX o necesita pintarse al renderizar (ver «Estado de `GamePlayer` tras R1»).
  - **C1** — Dibujo con glow sin una sombra por entidad: sprites precalculados en canvas fuera de pantalla (coches, camiones, troncos, tortugas) por skin, o agrupación por color con una sola sombra.
  - **C2** — Scanlines precalculadas una vez por skin y dibujadas con un solo `drawImage`.
  - **C3** — Capa estática (franjas de zona, marcas de carretera y marcos de las metas) precalculada y dibujada con un solo `drawImage`.
- Comparar el canvas antes y después en `ready`, para las tres skins, con un criterio numérico de diferencia visual.
- Verificar que los otros cuatro juegos siguen funcionando tras tocar `GamePlayer` y `GameCanvas`.

**Out of scope (para specs futuras):**

- **Modificar el CSS global** (`gridscroll`, `flicker`, `backdrop-filter`, `drop-shadow`). Solo se mide con el escenario D. Si D muestra que el CSS es el cuello de botella, se abre una spec propia (ver Risks): cambiarlo altera el aspecto de todas las pantallas.
- Optimizar Asteroides, Tetris, Arkanoid y Snake. Los cuatro se benefician de R1 si se aplica, pero sus motores no se tocan.
- Rendimiento en móvil, carga inicial (tamaño del bundle, hidratación) y consumo de batería. El problema reportado es de FPS en escritorio.
- Cambiar la lógica de Frogger, la jugabilidad, las skins, sus paletas o el HUD del canvas.
- Cambiar el contrato `GameEngine` (`lib/game-engine.ts`), `registry.ts` o `lib/game-skins.ts`.
- Pasar el dibujo a `OffscreenCanvas` en un Worker o a WebGL.
- Tests automatizados (el proyecto no tiene test runner).

---

## Data model

No hay datos persistentes nuevos: ni Supabase, ni `localStorage`, ni cambios en `lib/supabase/database.types.ts`.

Estructuras en memoria, solo si se aplican C1, C2 o C3:

```ts
// lib/games/frogger/render-cache.ts (nuevo; solo si C1, C2 o C3 se aplican)
export interface FroggerRenderCache {
  skin: SkinId; // skin para la que se calculó; si cambia en setSkin(), se descarta y se recalcula
  sprites: Map<string, HTMLCanvasElement>; // C1. Clave: tipo + ancho + color + dirección + sumergida
  scanlines: HTMLCanvasElement | null; // C2. 800×600, transparente salvo las filas oscuras
  staticLayer: HTMLCanvasElement | null; // C3. Zonas, marcas de carretera y marcos de metas
}
```

Reglas de la caché:

- Cada lienzo fuera de pantalla se crea con `document.createElement("canvas")` y se dibuja a escala 1:1 con el canvas del juego (800×600). El CSS escala el canvas visible; la caché no cambia de resolución.
- Los sprites con glow llevan un margen igual a `2 × skin.effects.glow` por lado, para que el halo no se recorte.
- La caché se invalida en `setSkin(id)` y en `destroy()`. `restart()` no la invalida: las skins no cambian al reiniciar.
- Los frames de la rana, la rana de las metas, el HUD y los overlays no se cachean: cambian cada frame o son pocos elementos.

### Estado de `GamePlayer` tras R1

| Dato                                     | Antes      | Después (R1)                                                | Motivo                                                                      |
| ---------------------------------------- | ---------- | ----------------------------------------------------------- | --------------------------------------------------------------------------- |
| `score`, `lives`, `engineLevel`, `lines` | `useState` | `useRef` (valor) + `useRef` al nodo del HUD (`textContent`) | Cambian durante la partida y no alteran la estructura del JSX.              |
| `paused`                                 | `useState` | `useState`                                                  | Muestra u oculta el overlay `EN PAUSA` y cambia el texto del botón.         |
| `over`                                   | `useState` | `useState`                                                  | Abre el modal de fin de partida.                                            |
| `saved`, `saving`, `saveError`           | `useState` | `useState`                                                  | Cambian el contenido del modal.                                             |
| `editedName`, `storedName`               | `useState` | `useState`                                                  | Controlan el `<input>` y el nombre del HUD; cambian poco.                   |
| `skin`                                   | `useState` | `useState`                                                  | Controlan los `<select>` y se pasan a `GameCanvas`; cambian solo al elegir. |

Registro de resultados (`references/performance-frogger.md`), una fila por combinación:

```text
| Escenario | Skin | CPU | frame media | p95 | p99 | >25 ms | >50 ms | draw media | draw p95 | long tasks | renders GamePlayer | renders GameCanvas | eventos motor |
```

---

## Umbrales de decisión

Se evalúan con la **línea base a CPU 1×**. Cada fila decide si la optimización se aplica. Si el umbral no se cumple, la optimización **no se implementa** y el registro lo anota como «No aplica».

| Id  | Se aplica si… (línea base, 1×)                                                                                                                      | Justificación del umbral                                                                                          |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| R1  | En alguna skin, p99 de B − p99 de A ≥ 4 ms, **o** B tiene más frames > 33 ms que A.                                                                 | A y B solo difieren en los eventos de React y la lógica. Una diferencia ≥ 4 ms es un cuarto del frame.            |
| C1  | `draw` p95 en `neon` ≥ 4 ms.                                                                                                                        | 4 ms es un cuarto del presupuesto de 16,7 ms a 60 Hz.                                                             |
| C2  | `draw` p95 en `retro` − `draw` p95 en `clasico` ≥ 1 ms.                                                                                             | `retro` solo añade las scanlines sobre `clasico`; 1 ms es coste atribuible a ellas.                               |
| C3  | `draw` p95 en `clasico` ≥ 4 ms.                                                                                                                     | Sin glow ni scanlines, `clasico` es el coste base de `draw()`: si ya pesa, la capa estática es el siguiente paso. |
| CSS | En D, p95 de frame o frames > 25 ms bajan ≥ 30 % respecto de A en la misma skin. **No se optimiza aquí:** se registra como hallazgo para otra spec. | Aísla el CSS global del resto.                                                                                    |

**Rama «no se reproduce»:** si en A y B, a 1×, las tres skins tienen p95 de frame ≤ 20 ms y 0 frames > 50 ms, el problema no se reproduce en el entorno de medición. La spec no cambia código; deja anotados el navegador, el modo (con o sin ventana) y la frecuencia del monitor, y pide al usuario los datos de su equipo.

---

## Implementation plan

0. Antes de escribir código, confirmar que `git status` está limpio y que `specs/17-skins-frogger.md` y `specs/16-mobile-jugar-frogger.md` están `Implementado`. Leer `lib/games/frogger/engine.ts`, `components/game-player.tsx`, `components/game-canvas.tsx` y `lib/game-skins.ts`. Prueba manual: ninguna (lectura).
1. Añadir la instrumentación temporal, activa solo con `window.__perf` definido: en `loop` y `draw` de `engine.ts` (tiempo de `draw`, contador de eventos del motor), en `GamePlayer` y en `GameCanvas` (contador de renders). Marcar cada línea con `// PERF-TEMP` para poder quitarla. Prueba manual: `npm run build` sin errores; sin `window.__perf` el juego se comporta igual; con él, `window.__perf` acumula datos.
2. Medir la línea base con `npm run build && npm start`: escenarios A, B y D, tres skins, CPU 1× y 4×, según «Cómo se mide». Crear `references/performance-frogger.md` con el protocolo exacto (para poder repetirlo) y la tabla «Línea base», anotando navegador, modo con o sin ventana y frecuencia del monitor. Guardar capturas del canvas en `ready` de las tres skins (`.playwright-screenshots/perf-frogger-clasico-antes.png`, `-retro-antes.png`, `-neon-antes.png`) y los píxeles del canvas de cada una (`getImageData`) para la comparación del paso 6. Prueba manual: la tabla tiene 12 filas (A y B × 3 skins × 2 CPU) más 3 de D.
3. Aplicar «Umbrales de decisión» sobre la línea base y escribir en el registro qué optimizaciones se aplican y cuáles «No aplica», con el valor medido que decide cada una. Si ninguna aplica (rama «no se reproduce»), saltar al paso 7. Prueba manual: cada fila de umbrales tiene el valor medido y la decisión.
4. **R1** (si aplica). En `GamePlayer`: (a) quitar `score`, `lives`, `engineLevel` y `lines` de `useState`; guardar el último valor en un `useRef` por cada uno (para `handleSave` y el modal) y una ref al nodo `.v` de cada stat del HUD. (b) Los eventos `onScore`, `onLives`, `onLevel` y `onLines` actualizan la ref de valor y el `textContent` del nodo, con el mismo formato de hoy (`toLocaleString("es-ES")`, `padStart(2, "0")`, corazones o `—`); `resetState` hace lo mismo con los valores iniciales. (c) `events` y `onEngine` se crean con `useMemo` y `useCallback` de identidad estable. (d) Envolver `GameCanvas` en `React.memo`. (e) `onGameOver` escribe la puntuación final en la ref y llama a `setOver(true)`; el modal lee la ref en ese render. Prueba manual: la partida actualiza Puntuación, Vidas y Nivel en el HUD (también Lines en Tetris); PAUSA, FIN, JUGAR DE NUEVO y el selector de skin funcionan; con la instrumentación, `renders GamePlayer` y `renders GameCanvas` no crecen con los eventos de score, vidas, nivel ni lines.
5. **C1, C2 y C3** (los que apliquen, en este orden y de uno en uno). Crear `lib/games/frogger/render-cache.ts` con la parte de `FroggerRenderCache` que necesite cada paso; el motor la crea en `createEngine`, la invalida en `setSkin` y `destroy`, y dibuja con `drawImage`. Prueba manual tras cada optimización: `npm run build` sin errores; en `ready` las tres skins se ven iguales que las capturas del paso 2; las entidades entran y salen por los bordes del mapa sin recortes ni saltos; cambiar de skin en caliente y en pausa redibuja bien.
6. Volver a medir con el mismo protocolo (misma máquina, mismo modo, misma build de producción reconstruida) y rellenar la tabla «Después» en `references/performance-frogger.md`. Comparar el canvas de `ready` con los píxeles guardados en el paso 2. Prueba manual: cada optimización aplicada baja la métrica que activó su umbral; el criterio de diferencia visual se cumple en las tres skins.
7. Quitar toda la instrumentación (`grep -rn "PERF-TEMP" .` vacío). Verificar la regresión en los cinco juegos (ver «Regresiones»). Ejecutar `npm run lint` y `npm run build`.

---

## Acceptance criteria

### Medición

- [x] `references/performance-frogger.md` existe y contiene el protocolo, el navegador, el modo (con o sin ventana) y la frecuencia del monitor usados.
- [x] La tabla «Línea base» tiene las 12 combinaciones A y B × `clasico`, `retro`, `neon` × CPU 1× y 4×, más las 3 filas del escenario D, con todas las columnas del registro.
- [x] La medición se hizo sobre la build de producción (`npm start`), no sobre `npm run dev`.
- [x] Cada fila de «Umbrales de decisión» tiene en el registro el valor medido y la decisión «se aplica» o «No aplica».
- [x] El resultado de D (con y sin animaciones CSS) está registrado, y si cumple el umbral CSS queda anotado como hallazgo para una spec propia, sin modificar `app/globals.css`.

### Optimizaciones (solo las que se aplicaron)

- [ ] **R1:** `GameCanvas` está memoizado y `events` y `onEngine` mantienen su identidad entre renders de `GamePlayer`. _(No aplica: rama «no se reproduce»)_
- [ ] **R1:** `components/game-player.tsx` ya no tiene `useState` para score, vidas, nivel ni lines (`grep -n "useState" components/game-player.tsx` solo devuelve los estados de la tabla «Estado de `GamePlayer` tras R1»). _(No aplica: rama «no se reproduce»)_
- [ ] **R1:** con la instrumentación, en el escenario B el número de renders de `GamePlayer` y de `GameCanvas` no crece con los eventos de score, vidas y nivel: solo aumenta con pausa, fin de partida, guardado y cambio de skin. _(No aplica: rama «no se reproduce»)_
- [ ] **R1:** el HUD sigue mostrando Puntuación, Vidas y Nivel correctos durante una partida de 20 s (mismo formato que antes), `Lines` en Tetris, y al terminar el modal muestra la puntuación final y `GUARDAR PUNTUACIÓN` envía esa misma puntuación. _(No aplica: rama «no se reproduce»)_
- [ ] **R1:** tras un re-render por otro estado (p. ej. pausar y reanudar), el HUD conserva los valores actuales y no vuelve a los iniciales. _(No aplica: rama «no se reproduce»)_
- [ ] **C1:** `draw` p95 en `neon` en la tabla «Después» es < 4 ms a CPU 1×. _(No aplica: rama «no se reproduce»)_
- [ ] **C2:** la diferencia `draw` p95 `retro` − `clasico` en «Después» es < 1 ms a CPU 1×. _(No aplica: rama «no se reproduce»)_
- [ ] **C3:** `draw` p95 en `clasico` en «Después» es < 4 ms a CPU 1×. _(No aplica: rama «no se reproduce»)_
- [ ] Ninguna optimización aplicada empeora un frame p99 de su escenario respecto de la línea base. _(No aplica: rama «no se reproduce»)_
- [ ] Una optimización con umbral no cumplido no está implementada: `git diff` no contiene `render-cache.ts` si C1, C2 y C3 figuran como «No aplica». _(No aplica: rama «no se reproduce»)_

### Resultado global

- [x] En «Después» (o en la línea base, si se aplica la rama «no se reproduce»), en los escenarios A y B a CPU 1× y en las tres skins, el p95 de frame es ≤ 20 ms y hay 0 frames > 50 ms.
- [x] En la rama «no se reproduce» no hay cambios de código y el registro pide al usuario los datos de su equipo.

### Regresiones

- [ ] En `ready`, para cada skin, la comparación de píxeles entre el canvas anterior y el posterior da ≤ 1 % de píxeles con alguna diferencia de canal > 16 (de 480 000), y en las capturas no hay diferencias visibles. _(No aplica: no hubo cambios de dibujo)_
- [ ] En `/juegos/asteroides/jugar`, `tetris`, `arkanoid`, `snake` y `frogger`, durante 10 s de juego: la Puntuación cambia en el HUD, PAUSA y REANUDAR funcionan, FIN abre el modal con la puntuación, y JUGAR DE NUEVO reinicia a 0. _(No verificado en navegador: el código de los juegos es idéntico al de `main`)_
- [ ] En los cinco juegos con selector de skin, cambiar de skin en caliente cambia el canvas sin reiniciar la partida, y recargar conserva la elección. _(No verificado en navegador: el código de los juegos es idéntico al de `main`)_
- [ ] El mando táctil de Frogger sigue moviendo la rana (SPEC 16): `document.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowUp" }))` sube la puntuación a 10. _(No verificado en navegador: el código de los juegos es idéntico al de `main`)_
- [ ] La consola del navegador no muestra errores ni advertencias, ni de hidratación, en los cinco juegos. _(No verificado en navegador: el código de los juegos es idéntico al de `main`)_

### Calidad

- [x] `grep -rn "PERF-TEMP" .` (sin `node_modules`, `.next` ni `references`) no devuelve resultados, y no queda ninguna referencia a `window.__perf` en el código.
- [x] `git diff` solo toca `components/game-player.tsx`, `components/game-canvas.tsx`, `lib/games/frogger/engine.ts`, `lib/games/frogger/render-cache.ts` (si aplica) y `references/performance-frogger.md`. No toca `app/globals.css`, `lib/game-engine.ts`, `lib/game-skins.ts`, `lib/games/registry.ts` ni otros motores.
- [x] `npm run lint` y `npm run build` terminan sin errores.

---

## Resultado de la implementación

> Fecha: 2026-12-14. Registro completo de cifras y protocolo en `references/performance-frogger.md`.

### Qué se encontró

- **El tirón no se reproduce.** En Chrome 158 con ventana, Windows 11, monitor de ≈ 165 Hz y build de producción, las tres skins en A y B a CPU 1× dan p95 de frame de 6,1–6,2 ms (el frame ideal a 165 Hz es 6,06 ms), 0 frames > 50 ms y 0 long tasks. A CPU 4× el p95 sigue en 6,1–6,2 ms y solo hay un frame > 25 ms (`neon`, B).
- **El dibujo del canvas no es el cuello de botella.** `draw()` p95 ≤ 0,4 ms a 1× en las tres skins y ≤ 1,8 ms a 4×. `neon` (≈ 20 sombras por frame) cuesta lo mismo que `clasico`, y `retro` − `clasico` es −0,1 ms.
- **Los renders de React no afectan al frame.** En B hubo 74 eventos del motor en 20 s y 49 renders de `GamePlayer` y de `GameCanvas` (React agrupa los eventos del mismo frame). No cambió ni el p99 ni el recuento de frames > 33 ms respecto de A.
- **El CSS global no influye.** En D (animaciones CSS apagadas) los resultados son idénticos a A.

### Qué se aplicó

**Ninguna optimización.** R1, C1, C2, C3 y CSS quedaron «No aplica» porque ningún umbral se cumplió, y se activó la rama «no se reproduce». No se creó `render-cache.ts` ni se refactorizó `GamePlayer`. El único cambio permanente es `references/performance-frogger.md`. La instrumentación `PERF-TEMP` se añadió, se usó para medir y se retiró.

### Hallazgo pendiente (causa probable no verificada)

Durante la medición había un servidor `next dev` en el puerto 3000. Si el tirón se vive ahí, la causa más probable es el modo desarrollo (`StrictMode` duplica renders y el código no está optimizado), no el código del juego. No se midió contra `:3000`. Si el problema persiste en producción, hay que abrir una spec nueva con los datos que pide la sección «Datos que se piden al usuario» del registro (navegador, aceleración por hardware, monitor y gráfica, skin y momento, perfil de Chrome).

### Desviaciones respecto de la spec

- **Servidor en el puerto 3100.** El puerto 3000 estaba ocupado por un `next dev` ajeno, así que la build de producción se sirvió con `next start -p 3100` y se verificó que no era desarrollo (`/_next/static/development/` devuelve 404).
- **Contador de eventos del motor en `GameCanvas`.** Se contó en los wrappers de `createEngine` dentro de `game-canvas.tsx`, no en `engine.ts`. Cuenta lo mismo con un único punto de instrumentación.
- **Acceso a `window` protegido.** La instrumentación comprobaba `typeof window` porque los componentes de cliente se renderizan también en el servidor. La regla `react-hooks/immutability` obligó a usar funciones auxiliares en lugar de mutar `__perf` dentro del render.
- **Columna añadida `>33 ms`** en la tabla de resultados, porque el umbral de R1 la usa.
- **Capturas «antes» no guardadas.** No se guardaron `perf-frogger-<skin>-antes.png` ni los píxeles del canvas: solo sirven para la comparación del paso 6, que la rama «no se reproduce» omite.
- **Instrumentación commiteada y retirada.** El commit `3660718` incluyó los `PERF-TEMP` (la spec pedía no commitearlos) y el commit `787279e` los retiró.
- **Regresiones sin ejecutar en navegador.** Los cinco juegos no se probaron a mano, porque su código es idéntico al de `main`. `npm run lint` y `npm run build` terminaron sin errores.

---

## Decisions

- **Medir antes de optimizar.** El usuario sospecha de los renders de React; el análisis del código sugiere el canvas. Ninguna hipótesis está confirmada, así que un paso de medición decide con datos. Descartado: aplicar a la vez React y canvas sin medir (riesgo de optimizar lo que no era el cuello de botella y no saber qué ayudó).
- **Alcance: solo Frogger.** Decisión del usuario. Los otros cuatro motores no se tocan, aunque R1 sea común a todos.
- **Se pueden tocar `game-player.tsx` y `game-canvas.tsx`** si el cambio no altera el comportamiento. Decisión del usuario. Se compensa con la verificación de los cinco juegos.
- **Todas las skins, solo escritorio.** El usuario no sabe con qué skin ocurre, y el problema es de escritorio. El CPU 4× se usa como lupa para ver diferencias, no como objetivo móvil.
- **CSS global solo se mide.** Cambiar `gridscroll`, `flicker` o los `drop-shadow` altera el aspecto de todas las pantallas, lo que choca con «si el cambio no altera el comportamiento». Por eso el escenario D es solo diagnóstico.
- **Umbrales propuestos, no confirmados por el usuario.** El usuario no fijó una meta numérica («siento que el problema está más orientado a los renders»). Los umbrales (4 ms de `draw`, p95 ≤ 20 ms, 0 frames > 50 ms) los propone el agente a partir del presupuesto de 16,7 ms por frame a 60 Hz. Se pueden ajustar al revisar la spec, antes de pasarla a `Aprobado`.
- **Producción, no desarrollo.** `StrictMode` duplica renders y el modo desarrollo es más lento, lo que invalida tanto el recuento de renders como los tiempos.
- **`useRef` y escritura directa al DOM para el HUD que cambia en partida.** Petición del usuario: mantener los `useState` al mínimo y evitar re-renders. Con R1, un evento del motor ya no renderiza `GamePlayer` ni `GameCanvas`. Se mantienen en `useState` solo los datos que cambian el JSX (pausa, modal, guardado, nombre, skin). Descartado: `useReducer`, un contexto o `useSyncExternalStore` para el score (siguen re-renderizando el árbol o añaden más código que una ref). R1 sigue condicionada al umbral de medición: si «No aplica», no se refactoriza.
- **Instrumentación temporal con marca `PERF-TEMP`.** Evita dejar código de diagnóstico en producción y hace verificable su eliminación con un `grep`. Descartado: dejarla permanentemente detrás de un flag (añade código y una API global).
- **Sprites en canvas fuera de pantalla, no `OffscreenCanvas` en Worker.** Es la forma más simple de convertir N sombras por frame en N `drawImage`, y no cambia el contrato del motor.
- **Registro en `references/performance-frogger.md`**, no dentro de la spec: la spec es el contrato y el registro se rellena durante la implementación.

---

## Risks

- **La hipótesis de React puede ser falsa.** El análisis del código indica pocos renders. Si R1 «No aplica», se documenta y no se implementa; no es un fallo de la spec.
- **El entorno de medición puede no reproducir el problema.** Si el equipo del usuario es más lento que el de medición, los umbrales no se cumplen. La rama «no se reproduce» lo recoge y pide datos del equipo. El CPU 4× reduce el riesgo, pero no lo elimina.
- **Chromium sin ventana distorsiona `shadowBlur`.** El renderizado por software no representa una GPU real. Mitigación: medir con ventana (`headless: false`) y anotar el modo. Si solo es posible sin ventana, los valores de `neon` se interpretan con cautela y se anota.
- **Frecuencia del monitor.** A 144 Hz, el delta de frame ideal es 6,9 ms, no 16,7. Los criterios (p95 ≤ 20 ms, 0 frames > 50 ms) valen para cualquier frecuencia, pero «frames > 25 ms» es más estricto en monitores rápidos. Se anota la frecuencia.
- **Los sprites cacheados se ven ligeramente distintos.** Un `drawImage` en una posición fraccionaria interpola, y un trazo vectorial no. Los glows que se solapan también se combinan distinto. El criterio de ≤ 1 % de píxeles distintos y la revisión visual lo acotan. Si la diferencia es visible, redondear la `x` del sprite o agrupar por color en lugar de cachear.
- **Escribir `textContent` a mano convive con React.** Si React vuelve a renderizar y el JSX del nodo no cambió, no lo toca y el valor imperativo se conserva; pero si el nodo se desmonta y se vuelve a montar (p. ej. por una `key` o un renderizado condicional), pierde el valor. Los nodos del HUD no tienen renderizado condicional, y un criterio lo comprueba (pausar y reanudar). El valor inicial del HTML del servidor debe seguir coincidiendo con el del primer render del cliente, para no provocar un error de hidratación.
- **Formato duplicado.** El formato del HUD (`toLocaleString`, `padStart`, corazones) pasa del JSX a una función compartida por el render inicial y las actualizaciones por ref. Si no se comparte, el HUD puede mostrar formatos distintos antes y después del primer evento.
- **Memoizar puede dejar callbacks obsoletos.** `onRestart` usa `meta.initialLives` y `onGameOver` usa varios setters. Los setters son estables y `meta.initialLives` es constante por juego, pero el criterio de regresión (JUGAR DE NUEVO reinicia a 0 vidas iniciales correctas) lo comprueba.
- **Tocar `GamePlayer` afecta a los cinco juegos.** Por eso hay un criterio de regresión explícito en los cinco, y R1 solo se hace si el umbral lo justifica.
- **Hallazgo posible fuera de alcance: CSS global.** Si el escenario D lo señala, hay que abrir una spec propia que pause las animaciones mientras `.av-player` está montado o las sustituya por una capa estática. Quedaría pendiente en este registro.

---

## What is **not** in this spec

- Optimizar el CSS global del sitio (animaciones, blur y `drop-shadow`): solo se mide.
- Optimizar los motores de Asteroides, Tetris, Arkanoid y Snake: se benefician de R1 como efecto secundario, pero no se auditan.
- Rendimiento en móvil, carga inicial y batería.
- Cambiar el contrato `GameEngine`, `registry.ts` o `lib/game-skins.ts`.
- Mover el dibujo a un Worker, `OffscreenCanvas` o WebGL.
- Cambiar el aspecto de las skins o la jugabilidad de Frogger.
