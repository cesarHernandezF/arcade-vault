# SPEC 10.1 — Juego Abismo en la plataforma: motor y reglas

> **Status:** Borrador
> **Depends on:** SPEC 05, SPEC 06, SPEC 07, SPEC 09
> **Date:** 2026-11-27
> **Objective:** Crear el juego Abismo (tema de game jam: «océano») como módulo TypeScript aislado dentro del canvas 800×600, con sus reglas, puntuación, niveles, HUD y overlays propios.

> Esta spec es la 1 de 3 de la game jam `abismo`. Las otras dos son `02-abismo-integracion.md` (registro, fila en `games`, Salón) y `03-abismo-portada-y-assets.md` (portada y pulido visual). El número `10` asume que el siguiente hueco de `specs/` es 10; se renumera al moverlas.

---

## Por qué existe esta spec

Abismo nace del tema «océano». Un buzo nada por una fosa oscura recogiendo perlas antes de quedarse sin oxígeno, esquivando medusas que se vuelven más numerosas y rápidas. Es un juego de movimiento libre en ocho direcciones con gestión de recurso (el oxígeno), que no existe en el catálogo: Asteroides dispara, Tetris encaja, Arkanoid rebota y Snake persigue en una cuadrícula.

No hay código de referencia ni assets: es un juego nuevo, así que esta spec define las reglas, la puntuación, los niveles y la condición de fin (la guía de portado lo exige para juegos desde cero). Se sigue el patrón de `lib/games/snake/` y `lib/games/arkanoid/`: estado en el closure, ciclo de vida explícito y contrato `GameEngine`/`GameEvents`.

Brechas con el contrato actual y su resolución:

| Brecha                               | Resolución                                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Canvas 800×600                       | Ninguna: coincide con el contrato. Franja de HUD de 40 px arriba y zona de juego de 800×560 debajo.          |
| 3 vidas                              | Ninguna: `DEFAULT_GAME_META` ya es `{ initialLives: 3, lines: false }`. Abismo no entra en `GAME_META`.      |
| Oxígeno (recurso que no es una vida) | Se dibuja solo en el canvas, como barra del HUD propio. No se amplía el contrato ni el HUD de la plataforma. |
| Assets                               | Ninguno: todo se dibuja con formas del canvas. Sin carga de imágenes ni sonido.                              |
| Reinicio                             | Tecla `Enter` en game over (como Tetris, Arkanoid y Snake) y "JUGAR DE NUEVO" de React.                      |

---

## Scope

**In:**

- Motor en `lib/games/abismo/` (`constants.ts`, `entities.ts`, `render.ts`, `engine.ts`) que implementa el contrato `GameEngine`/`GameEvents`.
- Buzo con movimiento libre (flechas y WASD), perlas, burbujas de aire y medusas.
- Reglas de la sección "Reglas de juego": 3 vidas, oxígeno de 30 s, perlas con combo, nivel cada 8 perlas.
- Canvas interno 800×600 con HUD y overlays propios (doble HUD, como SPEC 05): franja superior con `Score`, barra de oxígeno y `Nivel`, y overlay de `GAME OVER`.
- Dibujo funcional con círculos y líneas del canvas (el pulido visual va en la spec 03).
- Tecla `Enter` en game over para reiniciar desde el canvas.

**Out of scope (para specs futuras):**

- Registro, fila de `games`, migración y portada: son las specs 02 y 03.
- Controles táctiles y ratón. En móvil el juego se ve pero no se puede jugar.
- Sonido y música.
- Tipos de medusa o enemigos distintos, power-ups, jefes, mapas con obstáculos y corrientes.
- Pausa con una tecla del juego: la pausa es de React (decisión cerrada de SPEC 05).
- Pausa automática al perder el foco, anti-trampas y validación del puntaje.
- Un stat de oxígeno en el HUD de la plataforma (extensión del contrato).
- Cambios a Asteroides, Tetris, Arkanoid, Snake, al contrato (`lib/game-engine.ts`), a `GamePlayer`, `GameCanvas`, al Salón, al esquema de Supabase y a `references/`.
- Tests automatizados (el proyecto no tiene test runner).

---

## Data model

### Contrato

El contrato no cambia y `GAME_META` no se toca (los valores por defecto, 800×600 y 3 vidas, ya cubren a Abismo). El motor emite `onScore`, `onLives`, `onLevel`, `onGameOver` y `onRestart`; nunca `onLines`.

### Constantes del juego (`constants.ts`)

Valores nuevos definidos por esta spec (no hay original):

```ts
export const CANVAS_W = 800;
export const CANVAS_H = 600;
export const HUD_H = 40; // franja superior; la zona de juego empieza en y = 40

// Buzo
export const DIVER_R = 14; // radio de colisión
export const DIVER_SPEED = 240; // px/s en cada eje; en diagonal se normaliza
export const DIVER_START_X = 400;
export const DIVER_START_Y = 320;
export const INITIAL_LIVES = 3;
export const INVULN_MS = 1500; // invulnerabilidad tras un golpe

// Oxígeno
export const OXYGEN_MAX = 30; // segundos
export const OXYGEN_DRAIN_PER_S = 1;
export const PEARL_OXYGEN = 2; // segundos que devuelve una perla
export const BUBBLE_OXYGEN = 8; // segundos que devuelve una burbuja de aire

// Perlas
export const PEARL_R = 10;
export const PEARLS_ON_SCREEN = 3;
export const PEARL_LIFE_MS = 8000;
export const PEARL_POINTS = 10;
export const PEARLS_PER_LEVEL = 8; // level = floor(pearls / 8) + 1
export const COMBO_WINDOW_MS = 3000;
export const COMBO_MAX = 5;

// Burbujas de aire
export const BUBBLE_R = 12;
export const BUBBLE_INTERVAL_MS = 15000; // espera entre burbujas
export const BUBBLE_LIFE_MS = 7000;

// Medusas
export const JELLY_R = 18;
export const JELLY_COUNT_BASE = 2; // medusas = min(JELLY_COUNT_MAX, 2 + level)
export const JELLY_COUNT_MAX = 8;
export const JELLY_SPEED_BASE = 70; // px/s en el nivel 1
export const JELLY_SPEED_STEP = 8; // px/s más por nivel
export const JELLY_SPEED_MAX = 150;

// Aparición
export const SPAWN_MIN_DIST = 80; // perlas y burbujas respecto al buzo
export const JELLY_SAFE_DIST = 200; // medusas respecto al buzo
export const EDGE_MARGIN = 24; // margen de las perlas y burbujas respecto a los bordes
```

`render.ts` usa una paleta local mínima (`#4dd0e1` buzo, `#e8f6ff` perla, `#80deea` burbuja, `#e040fb` medusa, fondo `#031b2e`); la spec 03 la sustituye por la definitiva.

### Reglas de juego

- **Zona de juego:** rectángulo `x = 0..800`, `y = 40..600`. El buzo no sale de ella (su centro se limita a `DIVER_R` del borde). Las medusas rebotan en sus bordes.
- **Inicio:** estado `playing` desde el primer frame, sin espera. Buzo en `(400, 320)`, 3 vidas, 30 s de oxígeno, puntaje 0, nivel 1, 3 medusas (2 + nivel) y 3 perlas.
- **Movimiento del buzo:** `DIVER_SPEED` px/s según las teclas pulsadas (`ArrowUp`/`KeyW`, `ArrowDown`/`KeyS`, `ArrowLeft`/`KeyA`, `ArrowRight`/`KeyD`). Con dos ejes a la vez el vector se normaliza (la velocidad total no pasa de 240 px/s). Direcciones opuestas pulsadas a la vez se anulan.
- **Perlas:** siempre hay `PEARLS_ON_SCREEN` (3) en pantalla. Aparecen en un punto al azar de la zona de juego a más de `SPAWN_MIN_DIST` del buzo y de otras perlas, con margen `EDGE_MARGIN`. Si una no se recoge en `PEARL_LIFE_MS` desaparece y otra la reemplaza. Recoger una perla es tocarla (distancia entre centros `< DIVER_R + PEARL_R`).
- **Combo:** al recoger una perla, si quedan milisegundos en el temporizador de combo el multiplicador sube en 1 (máximo `COMBO_MAX = 5`); si no, vuelve a 1. A continuación el temporizador se pone en `COMBO_WINDOW_MS`. El temporizador solo corre mientras se juega.
- **Puntuación:** cada perla suma `PEARL_POINTS × multiplicador` (10, 20, 30, 40 o 50). Las burbujas de aire no suman puntos.
- **Oxígeno:** baja `OXYGEN_DRAIN_PER_S` por segundo. Cada perla suma `PEARL_OXYGEN` (2 s) y cada burbuja `BUBBLE_OXYGEN` (8 s), sin pasar de `OXYGEN_MAX`.
- **Burbujas de aire:** si no hay ninguna en pantalla, una cuenta atrás de `BUBBLE_INTERVAL_MS` hace aparecer una con las mismas reglas de posición que las perlas. Dura `BUBBLE_LIFE_MS`; al recogerse o expirar, la cuenta atrás se reinicia.
- **Nivel:** `level = floor(perlasRecogidas / 8) + 1`. Medusas en pantalla `min(8, 2 + level)`; las nuevas aparecen en un borde de la zona de juego a más de `JELLY_SAFE_DIST` del buzo. Velocidad de cada medusa `min(150, 70 + (level - 1) × 8)` px/s; al subir de nivel todas adoptan la nueva velocidad conservando su dirección.
- **Medusas:** se mueven en línea recta y rebotan en los bordes de la zona de juego (invierten la componente de velocidad del eje). Al aparecer toman una dirección aleatoria, con un ángulo que no sea casi horizontal ni casi vertical (entre 20° y 70° respecto a un eje) para que no se queden en un carril.
- **Golpe:** si el buzo toca una medusa (distancia `< DIVER_R + JELLY_R`) y no es invulnerable, pierde una vida, se pone `INVULN_MS` de invulnerabilidad (el buzo parpadea) y esa medusa reaparece en un borde a más de `JELLY_SAFE_DIST`. Con 0 vidas, fin de partida. Durante la invulnerabilidad los golpes se ignoran.
- **Fin de partida:** `lives = 0` o `oxygen <= 0`. Al terminar: estado `gameover`, `onLives(0)` y `onGameOver(score)` una sola vez. No hay victoria: el juego es infinito y el reto es sobrevivir.
- **Sin ranking especial:** el puntaje es el entero acumulado; no hay bonus por tiempo ni por vidas.

Textos y estilo del canvas (doble HUD, mismo estilo que Tetris, Arkanoid y Snake):

- Franja superior de 40 px con fondo `rgba(0, 0, 0, 0.5)`: `Score: <n>` a la izquierda, barra de oxígeno centrada (`x = 300..560`, `y = 12..28`) con el texto `O₂` a su izquierda, y `Nivel: <n>` a la derecha, en `bold 18px monospace`. La barra se rellena en proporción a `oxygen / OXYGEN_MAX`.
- Multiplicador `×<n>` junto al puntaje cuando el combo es mayor que 1.
- Overlay de game over con fondo `rgba(0, 0, 0, 0.6)`: `GAME OVER` (`bold 64px monospace`), `PUNTAJE: <n>` y `ENTER PARA REINICIAR` (`bold 18px monospace`), más una línea con la causa: `SIN OXÍGENO` o `ATRAPADO POR LAS MEDUSAS`.

Convenciones:

- Estado en el closure de `createEngine`, sin `window` ni `document` al cargar el módulo, sin React (checklist de integración).
- Listeners de teclado (`keydown`, `keyup`) en `window`, con handlers con nombre quitados en `destroy()`. `preventDefault()` en `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, `Space` y `Enter`; el `keydown` ignora eventos cuyo `target` sea `INPUT`, `TEXTAREA`, `BUTTON` o `SELECT`. `keyup` siempre se procesa.
- `Enter` reinicia solo en `gameover` y si `!e.repeat`; `Space` no reinicia.
- El bucle usa `requestAnimationFrame` con `dt` limitado a 50 ms (como los demás motores). A 150 px/s una medusa avanza como mucho 7,5 px por paso, menos que el radio de colisión de 32 px, por lo que no atraviesa al buzo.
- Eventos solo cuando el valor cambia: `onScore`, `onLives`, `onLevel`. `onGameOver(score)` una sola vez. No se emite `onLines`.
- Al crearse y en cada reinicio (`restart()` y `Enter`) el motor emite el estado inicial de forma incondicional: `onScore(0)`, `onLives(3)`, `onLevel(1)`. En `Enter`, `onRestart()` se emite antes que ese estado.
- `restart()` deja puntaje 0, 3 vidas, nivel 1, oxígeno 30, combo 1, buzo en el centro sin invulnerabilidad, 3 medusas, 3 perlas, sin burbuja, teclas limpias y estado `playing`.
- `endGame()` pasa a `gameover` y emite `onGameOver(score)` una sola vez, sin tocar las vidas; si el estado ya es `gameover` no hace nada. La causa que muestra el overlay en ese caso es `PARTIDA TERMINADA`.
- `pause()` congela `update` y `draw` y limpia las teclas; `resume()` reinicia `lastTime` para que no haya un salto de `dt` y no consuma oxígeno el tiempo en pausa.
- `destroy()` cancela `requestAnimationFrame` y quita todos los listeners.
- Se dibuja un último frame con el overlay al terminar.
- La aleatoriedad usa `Math.random`; las funciones puras de `entities.ts` reciben el generador por parámetro para poder razonar sobre ellas.

---

## Implementation plan

0. Antes de escribir código, leer en `node_modules/next/dist/docs/01-app` las guías de Client Components y de carga diferida (`import()` dinámico), y revisar `lib/games/snake/engine.ts`, `lib/games/arkanoid/engine.ts`, `lib/games/registry.ts`, `components/game-canvas.tsx` y `components/game-player.tsx`. Confirmar con `mcp__supabase__list_tables` que `games` y `scores` existen y con `select id from games` que no existe `abismo`.
1. Crear `lib/games/abismo/constants.ts` con el bloque de constantes de la sección "Data model". Prueba manual: `npm run lint` sin errores.
2. Crear `lib/games/abismo/entities.ts` con los tipos (`Diver`, `Pearl`, `Bubble`, `Jelly`) y las funciones puras: `circlesOverlap`, `randomSpawnPoint` (zona de juego, margen y distancia mínima), `createJelly` (borde y ángulo válidos), `jellyCount(level)`, `jellySpeed(level)` y `comboNext`. Prueba manual: `npm run lint` sin errores.
3. Crear `lib/games/abismo/render.ts` con funciones `drawBackground`, `drawDiver`, `drawPearl`, `drawBubble`, `drawJelly`, `drawHud` y `drawOverlay` que reciben `ctx` y datos por parámetro, con formas simples. Prueba manual: `npm run lint` sin errores.
4. Crear `lib/games/abismo/engine.ts` con `createEngine(canvas, events)`: estado en el closure, bucle con `dt` limitado, teclado, movimiento, aparición, colisiones, oxígeno, combo, nivel y los métodos `pause`, `resume`, `restart`, `endGame` y `destroy`. Prueba manual: `npm run lint` y `npm run build` sin errores. El motor aún no está registrado: la jugabilidad se verifica tras la spec 02.

---

## Acceptance criteria

Los criterios que necesitan el juego en pantalla se comprueban cuando la spec 02 ha registrado el motor.

### Motor

- [ ] `lib/games/abismo/` contiene `constants.ts`, `entities.ts`, `render.ts` y `engine.ts`, y `engine.ts` exporta `createEngine: CreateEngine`.
- [ ] Ningún archivo de `lib/games/abismo/` accede a `window` ni `document` fuera de `createEngine`, ni importa React ni a otro juego.
- [ ] No hay llamadas a `Audio` ni carga de `Image`.

### Juego

- [ ] `/juegos/abismo/jugar` muestra el canvas dentro de `.crt-screen`, con resolución interna 800×600 y a ancho completo del marco CRT.
- [ ] Al entrar, el canvas muestra la franja de HUD (`Score: 0`, barra de oxígeno llena, `Nivel: 1`), el buzo en el centro, 3 perlas y 3 medusas, a la vez que el HUD de la plataforma.
- [ ] Flechas y WASD mueven al buzo a 240 px/s sin desplazar la página; en diagonal la velocidad no supera 240 px/s.
- [ ] El buzo no sale de la zona de juego ni se mete bajo la franja de HUD.
- [ ] Recoger una perla suma 10 puntos con combo 1, y 20, 30, 40 y 50 al recoger perlas dentro de 3 s unas de otras; pasados 3 s sin recoger, el multiplicador vuelve a 1.
- [ ] Siempre hay 3 perlas en pantalla; una perla no recogida desaparece a los 8 s y otra la reemplaza.
- [ ] El oxígeno baja 1 por segundo, sube 2 s por perla y 8 s por burbuja, y no pasa de 30 s.
- [ ] Una burbuja de aire aparece 15 s después de empezar (o de recoger o perder la anterior), dura 7 s y no suma puntos.
- [ ] Al recoger 8 perlas el nivel pasa a 2 (HUD de la plataforma y del canvas), hay 4 medusas y su velocidad sube de 70 a 78 px/s.
- [ ] Nunca hay más de 8 medusas ni van a más de 150 px/s.
- [ ] Las medusas rebotan en los cuatro bordes de la zona de juego y las nuevas no aparecen a menos de 200 px del buzo.
- [ ] Tocar una medusa quita una vida, hace parpadear al buzo 1,5 s y durante ese tiempo no quita más vidas.
- [ ] El HUD de la plataforma muestra `PUNTUACIÓN`, `VIDAS` y `NIVEL` y coincide con el del canvas; no muestra el stat `LINES`.
- [ ] La partida arranca con 3 `♥` en el HUD de la plataforma desde el primer render y baja a 2 al primer golpe.
- [ ] Al perder la tercera vida el canvas muestra `GAME OVER`, `PUNTAJE: <n>`, `ATRAPADO POR LAS MEDUSAS` y `ENTER PARA REINICIAR`, el HUD pasa a `—` en vidas y se abre el modal "FIN DEL JUEGO" con el puntaje final del canvas.
- [ ] Al agotarse el oxígeno con vidas restantes el canvas muestra `GAME OVER` con `SIN OXÍGENO`, el HUD pasa a `—` en vidas y se abre el modal una sola vez.
- [ ] PAUSA congela buzo, medusas, oxígeno, temporizadores y puntaje; REANUDAR continúa sin saltos ni pérdida de oxígeno por el tiempo en pausa.
- [ ] Con el juego en pausa, las teclas de movimiento no mueven al buzo y al reanudar no queda ninguna tecla atascada.
- [ ] El botón FIN lleva el canvas a `GAME OVER` y abre el modal con el puntaje actual sin tocar las vidas; pulsarlo dos veces no emite un segundo game over.
- [ ] "JUGAR DE NUEVO" deja puntaje 0, 3 vidas y nivel 01 en el HUD y en el canvas, con oxígeno lleno, 3 medusas y 3 perlas.
- [ ] `Enter` en el game over del canvas reinicia el juego y React cierra el modal y resetea el estado; `Space` no reinicia y mantener `Enter` pulsado no reinicia dos veces.
- [ ] Escribir las iniciales en el campo del modal, incluido un espacio y las letras W, A, S y D, no mueve al buzo ni reinicia el juego.
- [ ] Salir y volver a entrar crea una partida nueva, sin listeners duplicados ni `requestAnimationFrame` activos (el buzo se mueve a una sola velocidad tras el doble montaje de Strict Mode).
- [ ] Tras desmontar la pantalla no queda ningún listener del motor activo.

### Regresiones

- [ ] `git diff` solo toca `lib/games/abismo/` y `specs/`; no toca `lib/game-engine.ts`, `lib/games/registry.ts`, `components/`, otros juegos ni `references/`.

### Calidad

- [ ] `npm run lint` termina sin errores ni advertencias.
- [ ] `npm run build` termina sin errores.

---

## Decisions

- **Sí:** juego de movimiento libre con recurso de oxígeno, a partir del tema «océano». Es una mecánica que el catálogo no tiene y expresa el tema sin necesitar sprites.
- **No:** un clon de pesca o de acuario pasivo. No tiene tensión ni puntuación competitiva.
- **Sí:** 3 vidas y oxígeno como segundo límite. Las vidas castigan los errores de esquiva y el oxígeno obliga a moverse y a asumir riesgos; ambos terminan la partida por el mismo camino (`onGameOver`).
- **No:** una sola vida. Con medusas en movimiento continuo una sola vida haría partidas demasiado cortas.
- **Sí:** oxígeno solo en el HUD del canvas. Evita ampliar `GameEvents` y `GamePlayer` para un único juego; mismo criterio que SPEC 07 con "no convertir `GameEvents` en un diccionario de stats".
- **No:** un evento opcional `onOxygen` en el contrato, al estilo de `onLines`. Sobredimensiona el contrato para un único juego.
- **Sí:** combo de ×1 a ×5 con ventana de 3 s. Da profundidad al puntaje sin reglas nuevas y premia el riesgo; el máximo por perla es 50.
- **Sí:** nivel cada 8 perlas, con más medusas (hasta 8) y velocidad creciente (hasta 150 px/s). Los topes evitan que el juego se vuelva imposible y mantienen `dt` seguro frente a las colisiones.
- **Sí:** estado `playing` desde el primer frame, sin pantalla de espera. A diferencia de Snake, aquí nada mata en el primer segundo: las medusas aparecen a más de 200 px del buzo.
- **Sí:** direcciones de medusa entre 20° y 70° respecto a un eje. Evita medusas que patrullan un solo carril horizontal o vertical.
- **Sí:** colisiones circulares. Son baratas, simétricas y encajan con el dibujo.
- **Sí:** `Enter` reinicia desde el canvas y `Space` no. Misma regla que Tetris, Arkanoid y Snake.
- **Sí:** `dt` limitado a 50 ms, como los demás motores.
- **Sí:** dibujo funcional en esta spec y pulido visual en la spec 03. Así el motor se puede verificar sin esperar al arte.
- **Sí:** teclado con flechas y WASD, sin táctil ni sonido. No hay assets de audio y el táctil va en otra spec.
- **Sí:** doble HUD (el canvas conserva el suyo y la plataforma muestra el suyo). Cerrado en SPEC 05.
- **Sí:** React controla la pausa y el FIN; el motor solo expone `pause()`, `resume()` y `endGame()`. Cerrado en SPEC 05.

---

## Risks

| Riesgo                                                                                        | Mitigación                                                                                                                                 |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Doble montaje de Strict Mode duplica bucles o listeners                                       | `destroy()` cancela `requestAnimationFrame` y quita los listeners; un criterio verifica una única velocidad de movimiento.                 |
| El balance (30 s de oxígeno, +2 s por perla, 3 medusas) puede resultar demasiado fácil o duro | Todos los valores viven en `constants.ts`; se ajustan tras jugar una partida en el paso de verificación de la spec 02, sin tocar el motor. |
| El oxígeno solo existe en el canvas y en móvil o con la pantalla pequeña es poco legible      | Texto de 18 px y barra de 260 px en el canvas escalado; se revisa en las capturas de la spec 03 a 375 px.                                  |
| Una medusa que aparece justo sobre una perla o el buzo da un golpe injusto                    | Las medusas aparecen en un borde a más de 200 px del buzo; la invulnerabilidad de 1,5 s cubre el golpe de reaparición.                     |
| Perlas imposibles de ubicar si la zona se llena                                               | Máximo 3 perlas y 1 burbuja; `randomSpawnPoint` reintenta hasta 30 veces y, si falla, usa el centro de la zona.                            |
| El texto de overlay (`GAME OVER` en 64 px) se desborda del canvas                             | Cabe en 800 px; se verifica con captura de Playwright y, si no, se fija un tamaño menor en `constants.ts`.                                 |
| GLOBAL lo domina el juego de mayor puntaje bruto                                              | Se acepta, como en SPEC 07, 08 y 09; la columna JUEGO deja claro el origen. Una métrica normalizada va en otra spec.                       |

---

## What is **not** in this spec

- Registro, fila de `games`, migración, Salón y portada (specs 02 y 03).
- Controles táctiles, ratón o vista jugable en móvil.
- Sonido y música.
- Tipos de enemigos, power-ups, jefes, obstáculos y corrientes.
- Un stat de oxígeno en el HUD de la plataforma.
- Pausa con una tecla del juego, pausa automática al perder el foco, anti-trampas y rate limiting.
- Cambios a los demás juegos, el contrato, `GamePlayer`, `GameCanvas`, el Salón, el esquema de Supabase y `references/`.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
