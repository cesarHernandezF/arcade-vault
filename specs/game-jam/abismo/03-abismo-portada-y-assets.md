# SPEC 10.3 — Juego Abismo en la plataforma: portada y arte

> **Status:** Borrador
> **Depends on:** SPEC 05, SPEC 10.1 (`01-abismo-juego.md`), SPEC 10.2 (`02-abismo-integracion.md`)
> **Date:** 2026-11-27
> **Objective:** Diseñar la portada `.cover-abismo` y el arte del canvas de Abismo (buzo, perlas, burbujas, medusas y fondo marino) con formas del canvas, sin assets externos y sin cambiar la jugabilidad.

---

## Por qué existe esta spec

La spec 01 deja el motor funcional con círculos y la paleta mínima de `render.ts`; la spec 02 lo registra y su tarjeta usa `cover-abismo` sin estilo. Esta spec cierra la parte visual con el estilo neon arcade de la plataforma: una portada con SVG inline como `.cover-tetris` y `.cover-arkanoid`, y un pulido de `render.ts` que da forma al buzo, las medusas y el fondo.

Abismo no tiene assets de terceros: `references/source-assets/` solo contiene `snake-assets`, que no se reutiliza. Todo el arte se dibuja con trazados del canvas y un SVG inline, así que no hay carpeta `public/games/abismo/` ni carga de imágenes, y el motor sigue sin esperar a ningún recurso para arrancar.

La regla central: **el arte no cambia la jugabilidad**. Los radios de colisión de la spec 01 (`DIVER_R = 14`, `PEARL_R = 10`, `BUBBLE_R = 12`, `JELLY_R = 18`) siguen siendo los de las colisiones; el dibujo se ajusta a ellos.

---

## Scope

**In:**

- Clase `.cover-abismo` en `app/globals.css` (fondo marino oscuro y SVG inline con buzo, perlas y medusa), diseñada con `/frontend-design`.
- Paleta definitiva `COLORS` en `lib/games/abismo/constants.ts` y pulido de las funciones de `lib/games/abismo/render.ts`: fondo con degradado y burbujas decorativas, buzo, perla, burbuja de aire, medusa, barra de oxígeno y overlay.
- Verificación visual con Playwright a 1280 px y 375 px (capturas en `.playwright-screenshots/`).

**Out of scope (para specs futuras):**

- Sprites, imágenes y spritesheets; sonido y música.
- Animaciones por fotogramas más allá de las funciones del tiempo descritas aquí.
- Cambios a las reglas, constantes de juego y radios de colisión de la spec 01.
- Cambios a las portadas de los demás juegos, a los componentes de la plataforma y a `references/`.
- Tests automatizados (el proyecto no tiene test runner).

---

## Data model

### Portada `.cover-abismo`

Mismo patrón que `.cover-tetris` y `.cover-arkanoid`: una clase con el fondo y un pseudo-elemento `::after` con el SVG inline (`viewBox='0 0 200 150'`, `center / contain no-repeat`) y un `drop-shadow` de color.

- Fondo: `linear-gradient(180deg, #02263a, #03060d)` (superficie turquesa oscura que se hunde en negro).
- Composición del SVG, de arriba abajo: tres burbujas de contorno cian de distintos radios subiendo en diagonal; una medusa magenta (cúpula y 4 tentáculos ondulados) en la mitad derecha; el buzo (casco circular con visor y tanque) a la izquierda y una perla crema brillante cerca de su mano; una franja de fondo marino con dos algas en la parte inferior.
- Trazos de `1.5` con relleno translúcido (`fill-opacity` de `0.28`), como las demás portadas.
- Colores: cian `#00f5ff` (buzo y burbujas), magenta `#ff006e` (medusa), crema `#fff6c8` (perla) y verde `#00ff9c` solo en las algas.
- `filter: drop-shadow(0 0 5px rgba(0, 245, 255, 0.45))` en el `::after`.
- No se declara ninguna clase auxiliar: se reutilizan `.cover-bg` y la estructura de tarjeta existentes.

### Paleta del canvas (`COLORS` en `constants.ts`)

Sustituye la paleta local mínima de `render.ts`:

```ts
export const COLORS = {
  bgTop: "#02263a",
  bgBottom: "#03060d",
  hudBg: "rgba(0, 0, 0, 0.5)",
  hudText: "#e8f6ff",
  diver: "#00f5ff",
  diverVisor: "#03060d",
  pearl: "#fff6c8",
  pearlGlow: "rgba(255, 246, 200, 0.55)",
  bubble: "#80deea",
  jelly: "#ff006e",
  jellyGlow: "rgba(255, 0, 110, 0.45)",
  oxygenOk: "#00f5ff",
  oxygenWarn: "#f5ff00", // oxígeno <= 10 s
  oxygenLow: "#ff5252", // oxígeno <= 5 s
  overlayBg: "rgba(0, 0, 0, 0.6)",
} as const;
```

### Reglas de dibujo

Todas las funciones de `render.ts` reciben `ctx` y datos por parámetro, no leen el DOM y no cambian el estado del juego. El tiempo para las animaciones se pasa como `t` (segundos desde el inicio de la partida, acumulado con `dt` limitado; no `Date.now()`), de modo que en pausa el dibujo queda congelado.

- **Fondo (`drawBackground`):** degradado vertical `bgTop → bgBottom` sobre toda la zona de juego y 14 burbujas decorativas de radio 2–6 px que suben a 20–40 px/s, con posición `x` fija por índice y `y` calculada a partir de `t` (sin estado nuevo). No interactúan con el juego y se dibujan con opacidad 0,15.
- **Buzo (`drawDiver`):** casco circular de radio `DIVER_R` (14 px) con contorno `diver` de 2 px y relleno translúcido, visor ovalado oscuro en la mitad superior que se desplaza 3 px hacia el lado en que nada y un tanque de 6×10 px en la espalda. Mientras es invulnerable parpadea: visible cuando `floor(t × 10)` es par. Se dibuja un halo `shadowBlur = 8` con `diver`.
- **Perla (`drawPearl`):** círculo de radio `PEARL_R` (10 px) con relleno `pearl`, brillo blanco de 3 px en el cuadrante superior izquierdo y halo `pearlGlow` con `shadowBlur = 10`. En su último segundo de vida (`PEARL_LIFE_MS − 1000`) parpadea a 5 Hz.
- **Burbuja de aire (`drawBubble`):** círculo de radio `BUBBLE_R` (12 px) con contorno `bubble` de 2 px, relleno translúcido y un arco de brillo interior. Oscila 2 px en vertical con `sin(t × 3)`. En su último segundo parpadea a 5 Hz.
- **Medusa (`drawJelly`):** cúpula semicircular de radio `JELLY_R` (18 px) en `jelly` con relleno translúcido y halo `jellyGlow`, y 4 tentáculos de 14 px de largo en curvas cuadráticas que ondulan con `sin(t × 4 + índice)`. La cúpula "late": su radio visual varía ±1 px, nunca el de colisión.
- **HUD (`drawHud`):** la barra de oxígeno cambia de `oxygenOk` a `oxygenWarn` con 10 s o menos y a `oxygenLow` con 5 s o menos; con 5 s o menos parpadea a 4 Hz. El `×N` del combo se dibuja en `oxygenWarn`.
- **Overlay (`drawOverlay`):** sin cambios de texto respecto a la spec 01; solo adopta `overlayBg` y `hudText`.

Convenciones:

- El pulido no añade estado al motor: `t` es el único dato nuevo que `engine.ts` pasa a las funciones de dibujo.
- Se mantiene el mínimo de llamadas a `shadowBlur` (solo buzo, perla y medusa) y se restablece a 0 al terminar cada elemento para no filtrar el halo a lo siguiente.
- Sin imágenes, sin `Audio` y sin carga asíncrona.

---

## Implementation plan

0. Antes de escribir código, revisar `app/globals.css` (los bloques `.cover-tetris` y `.cover-arkanoid` como patrón), `lib/games/abismo/render.ts` y `lib/games/abismo/engine.ts`. Confirmar que existe la fila `abismo` en `games` (`select id from games`) y anotar `select count(*) from scores`.
1. Diseñar `.cover-abismo` con `/frontend-design` y añadirla a `app/globals.css` junto a las demás portadas. Prueba manual: `/biblioteca` y el Home muestran la portada de Abismo y las demás portadas no cambian.
2. Añadir `COLORS` a `lib/games/abismo/constants.ts` y reemplazar con ella la paleta local de `render.ts`. Prueba manual: `npm run lint` sin errores y el juego se ve igual que antes.
3. Pulir `render.ts` (fondo, buzo, perla, burbuja, medusa, HUD y overlay) y pasar `t` desde `engine.ts` a las funciones de dibujo. Prueba manual: `npm run lint` y `npm run build` sin errores; una partida de 30 s sin cambios de comportamiento.
4. Verificar en el navegador con Playwright (capturas en `.playwright-screenshots/`) `/biblioteca`, `/juegos/abismo`, `/juegos/abismo/jugar` y `/salon` a 1280 px y 375 px, con el HUD, el buzo parpadeando tras un golpe, el oxígeno en estado de alerta y el overlay de game over. Ejecutar `npm run lint` y `npm run build`. Esta spec no escribe en `scores`; si la verificación guarda una puntuación, se borra y el conteo vuelve al valor del paso 0.

---

## Acceptance criteria

### Portada

- [ ] `app/globals.css` define `.cover-abismo` y su `::after` con un SVG inline de `viewBox='0 0 200 150'`, sin imágenes externas.
- [ ] La tarjeta de Abismo en `/biblioteca` y en el Home muestra el buzo, la medusa magenta, la perla y las burbujas sobre un fondo marino oscuro, con el mismo tamaño y recorte que las demás tarjetas.
- [ ] Las portadas de Asteroides, Tetris, Arkanoid y Snake se ven igual que antes de la spec.
- [ ] La portada se ve bien a 1280 px y a 375 px, sin desbordes.

### Arte del canvas

- [ ] `constants.ts` exporta `COLORS` con los valores de la sección "Data model" y `render.ts` no define colores propios.
- [ ] El fondo del juego es un degradado marino y las burbujas decorativas suben sin afectar a la jugabilidad.
- [ ] El buzo se dibuja con casco, visor y tanque, mira hacia el lado en que nada, y parpadea 1,5 s tras un golpe.
- [ ] Las perlas y las burbujas de aire parpadean a 5 Hz en su último segundo de vida.
- [ ] Las medusas tienen cúpula y 4 tentáculos que ondulan, y su radio de colisión sigue siendo 18 px.
- [ ] La barra de oxígeno es cian por encima de 10 s, amarilla con 10 s o menos y roja y parpadeante con 5 s o menos.
- [ ] En pausa, el dibujo (fondo, medusas, burbujas y parpadeos) queda congelado y al reanudar continúa sin saltos.
- [ ] Ningún radio de colisión ni constante de juego de la spec 01 ha cambiado (`git diff` de `constants.ts` solo añade `COLORS`).
- [ ] No existe `public/games/abismo/` ni se carga ninguna imagen o sonido.

### Regresiones

- [ ] `/juegos/asteroides/jugar`, `/juegos/tetris/jugar`, `/juegos/arkanoid/jugar` y `/juegos/snake/jugar` siguen igual.
- [ ] `git diff` solo toca `app/globals.css` (`.cover-abismo`), `lib/games/abismo/` y `specs/`; no toca `lib/game-engine.ts`, `lib/games/registry.ts`, `components/`, otros juegos ni `references/`.
- [ ] El comportamiento del juego (puntuación, combo, oxígeno, niveles, vidas, pausa, FIN y reinicio) sigue cumpliendo los criterios de la spec 01.

### Calidad

- [ ] A 375 px de ancho `/biblioteca`, `/juegos/abismo` y `/juegos/abismo/jugar` no tienen scroll horizontal.
- [ ] Sin errores ni advertencias de hidratación en la consola en `/biblioteca`, `/juegos/abismo` y `/juegos/abismo/jugar`.
- [ ] La partida mantiene 60 fps estables en un portátil medio con 8 medusas en pantalla (sin caídas visibles en la captura de rendimiento de las herramientas del navegador).
- [ ] Tras la verificación, `select count(*) from scores` vuelve al valor anotado en el paso 0.
- [ ] `npm run lint` termina sin errores ni advertencias.
- [ ] `npm run build` termina sin errores.

---

## Decisions

- **Sí:** arte dibujado con formas del canvas, sin sprites. No hay assets disponibles para el tema y evita depender de recursos de terceros, como en Tetris y en la serpiente de Snake.
- **No:** importar o copiar assets de `references/source-assets/snake-assets`. Son frutas de otro juego y de un tercero con posibles restricciones de uso.
- **Sí:** cian para el buzo y magenta para las medusas. Cian es el color de la tarjeta y el magenta da el contraste de "peligro" frente al fondo marino; los dos están en la paleta neon de la plataforma.
- **Sí:** animaciones como funciones de `t` (sin estado nuevo en el motor). Mantienen el motor de la spec 01 intacto y respetan la pausa de forma natural.
- **No:** `Date.now()` o `performance.now()` en el dibujo. Seguirían corriendo durante la pausa y provocarían saltos al reanudar.
- **Sí:** radios de colisión intactos; el dibujo se ajusta a ellos. Cambiar el arte no puede alterar la dificultad ni invalidar la verificación de la spec 01.
- **Sí:** `shadowBlur` solo en buzo, perla y medusa. Es el efecto neon más barato que da un halo; aplicarlo a todo costaría fotogramas con 8 medusas.
- **Sí:** barra de oxígeno con tres estados de color. Comunica urgencia sin añadir texto ni sonido.
- **Sí:** la portada se diseña con `/frontend-design` y reutiliza el patrón de `.cover-tetris` y `.cover-arkanoid` (fondo + `::after` con SVG inline).
- **Sí:** el pulido va en una spec propia y separada del motor. La spec 01 puede verificarse con círculos, y la spec 03 puede revisarse como diseño sin reabrir las reglas.

---

## Risks

| Riesgo                                                                                      | Mitigación                                                                                                                                        |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| El pulido cambia, sin querer, la jugabilidad (hitbox visual distinta de la lógica)          | Los radios de colisión no se tocan; un criterio comprueba que el `git diff` de `constants.ts` solo añade `COLORS`.                                |
| `shadowBlur` y los tentáculos de 8 medusas bajan los fotogramas en equipos modestos         | Halo solo en buzo, perla y medusa y reset a 0 tras cada uno; un criterio de rendimiento con 8 medusas. Si falla, se quita el halo de las medusas. |
| El SVG de la portada queda recargado a tamaño de tarjeta y a 375 px                         | Pocas formas y trazos de 1,5; se revisa en las capturas a 1280 px y 375 px antes de darla por buena.                                              |
| Los colores de aviso del oxígeno (amarillo/rojo) no se distinguen para daltónicos           | Además del color, la barra parpadea a 4 Hz con 5 s o menos y baja en longitud; el color no es el único canal.                                     |
| Las animaciones por `t` se descuadran tras la pausa                                         | `t` solo avanza con el `dt` limitado de las actualizaciones; en pausa no se acumula y no hay salto al reanudar.                                   |
| El degradado y las burbujas decorativas compiten con las perlas por la atención del jugador | Opacidad de las burbujas decorativas 0,15 y colores de fondo oscuros; las perlas llevan halo. Se revisa en la captura de juego.                   |
| Se repite el color `cyan` ya usado por Asteroides y las dos tarjetas se parecen             | La composición (buzo y medusa sobre fondo marino con algas) y el fondo turquesa difieren de la nave sobre negro de Asteroides.                    |

---

## What is **not** in this spec

- Sprites, imágenes, spritesheets, sonido y música.
- Cambios a las reglas, la puntuación, los niveles y los radios de colisión.
- Cambios a las portadas de los demás juegos, a `GamePlayer`, `GameCanvas`, el Salón y `references/`.
- Animaciones por fotogramas, partículas más allá del fondo decorativo y efectos de pantalla (sacudidas, flashes).
- Modo de alto contraste o ajustes de accesibilidad más allá de los indicados.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
