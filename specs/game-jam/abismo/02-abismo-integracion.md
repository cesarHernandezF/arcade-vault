# SPEC 10.2 — Juego Abismo en la plataforma: integración

> **Status:** Borrador
> **Depends on:** SPEC 05, SPEC 06, SPEC 07, SPEC 10.1 (`01-abismo-juego.md`)
> **Date:** 2026-11-27
> **Objective:** Registrar el motor de Abismo y sembrarlo en `games` para que tenga ficha, jugar, guardado de puntuaciones, leaderboard y pestaña en el Salón de la Fama.

---

## Por qué existe esta spec

La spec `01-abismo-juego.md` crea el motor aislado en `lib/games/abismo/`, pero un motor sin registro ni fila en `games` no se ve en la plataforma. Esta spec lo conecta: una línea en `GAME_ENGINES`, una migración `seed_game_abismo` y la verificación de que ficha, biblioteca, jugar, guardado de puntuaciones, Salón (incluida la pestaña GLOBAL de SPEC 07) y leaderboard funcionan con el quinto juego sin tocar nada más.

No hay brechas con el contrato: Abismo usa 800×600 y 3 vidas, que son los valores de `DEFAULT_GAME_META`, así que **no entra en `GAME_META`** y no se modifica ningún componente.

Mientras la portada de la spec 03 no esté hecha, la tarjeta del juego usa la clase `cover-abismo` sin estilo (fondo vacío). Es aceptable para esta spec y se corrige en la 03.

---

## Scope

**In:**

- Registro en `GAME_ENGINES` (`lib/games/registry.ts`): una línea.
- Migración `seed_game_abismo`: una fila en `games`, sin filas en `scores`.
- Verificación de ficha, biblioteca, jugar, guardado de puntuaciones, Salón (pestañas ASTEROIDES, TETRIS, ARKANOID, SNAKE, ABISMO y GLOBAL) y filtro de categoría.
- Verificación de regresiones de los demás juegos.

**Out of scope (para specs futuras):**

- El motor (spec 01) y la portada (spec 03).
- Entrada en `GAME_META`: no hace falta.
- Cambios al contrato (`lib/game-engine.ts`), a `GamePlayer`, `GameCanvas`, al Salón, a `saveScore`, al esquema de Supabase y a `references/`.
- Controles táctiles, sonido, anti-trampas y una métrica de ranking normalizada entre juegos.
- Tests automatizados (el proyecto no tiene test runner).

---

## Data model

### Fila de `games`

| Columna    | Valor                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`       | `abismo`                                                                                                                                                                                                                                                                                                                                                                                         |
| `title`    | `ABISMO`                                                                                                                                                                                                                                                                                                                                                                                         |
| `short`    | `Recoge perlas, respira y esquiva las medusas del fondo del mar.`                                                                                                                                                                                                                                                                                                                                |
| `long`     | `Un buzo se adentra en la fosa con un tanque de oxígeno que se agota. Nada con las flechas o con WASD, recoge perlas para sumar puntos y encadena recogidas rápidas para multiplicar el puntaje hasta por cinco. Las burbujas de aire alargan tu inmersión, pero las medusas cada vez son más numerosas y veloces. Tienes tres vidas: si te quedas sin ellas o sin oxígeno, la partida termina.` |
| `category` | `ARCADE`                                                                                                                                                                                                                                                                                                                                                                                         |
| `cover`    | `cover-abismo`                                                                                                                                                                                                                                                                                                                                                                                   |
| `color`    | `cyan`                                                                                                                                                                                                                                                                                                                                                                                           |

### Contrato y registro

El contrato no cambia. Se añade una línea a `GAME_ENGINES` en `lib/games/registry.ts` (`GAME_META` no se toca):

```ts
export const GAME_ENGINES: Record<string, () => Promise<{ createEngine: CreateEngine }>> = {
  // ...asteroides, tetris, arkanoid, snake
  abismo: () => import("@/lib/games/abismo/engine"),
};
```

### Migración `seed_game_abismo`

Se aplica con `mcp__supabase__apply_migration` (sin crear archivos `.sql` ni el directorio `supabase/`):

```sql
insert into public.games (id, title, short, long, category, cover, color)
values (
  'abismo',
  'ABISMO',
  'Recoge perlas, respira y esquiva las medusas del fondo del mar.',
  'Un buzo se adentra en la fosa con un tanque de oxígeno que se agota. Nada con las flechas o con WASD, recoge perlas para sumar puntos y encadena recogidas rápidas para multiplicar el puntaje hasta por cinco. Las burbujas de aire alargan tu inmersión, pero las medusas cada vez son más numerosas y veloces. Tienes tres vidas: si te quedas sin ellas o sin oxígeno, la partida termina.',
  'ARCADE',
  'cover-abismo',
  'cyan'
);
```

Convenciones:

- El `id` de `games`, la clave de `GAME_ENGINES` y la ruta `/juegos/abismo` son el mismo valor. Todo juego de `games` tiene su motor y viceversa; la página de jugar devuelve 404 si falta el motor.
- `games` sigue siendo solo lectura desde la app; el juego se siembra solo por migración (SPEC 06).
- Sin filas en `scores`: ni datos falsos ni respaldo local. Las puntuaciones de prueba de la verificación se borran al final.
- Registro y migración se aplican en el mismo paso para que la invariante nunca deje un juego en `games` sin motor.

---

## Implementation plan

0. Antes de escribir código, leer en `node_modules/next/dist/docs/01-app` las guías de Client Components y de carga diferida (`import()` dinámico), y revisar `lib/games/registry.ts`, `components/game-player.tsx`, `components/hall-of-fame.tsx` y `app/salon/page.tsx`. Confirmar con `mcp__supabase__list_tables` que `games` y `scores` existen, con `select id from games` que están `asteroides`, `tetris`, `arkanoid` y `snake` y no `abismo`, y anotar `select count(*) from scores`. Confirmar que `lib/games/abismo/engine.ts` existe (spec 01).
1. Registrar `abismo` en `GAME_ENGINES` y aplicar la migración `seed_game_abismo` con `mcp__supabase__apply_migration` en el mismo paso. Prueba manual: `select id from games` incluye `abismo`; `/biblioteca` muestra su tarjeta con `—` como mejor puntuación; `/juegos/abismo` carga la ficha; `/juegos/abismo/jugar` es jugable y `/salon` muestra la pestaña ABISMO.
2. Verificar en el navegador con Playwright (capturas en `.playwright-screenshots/`) `/biblioteca`, `/juegos/abismo`, `/juegos/abismo/jugar` y `/salon` a 1280 px y 375 px, y una partida completa con pausa, FIN, las dos vías de reinicio y guardado de puntuación. Prueba manual: sin errores ni advertencias de hidratación en consola.
3. Insertar con `mcp__supabase__execute_sql` puntuaciones de prueba de `abismo` y de otro juego (p. ej. `snake`) para comprobar GLOBAL y el orden, y borrarlas al terminar (el conteo de `scores` vuelve al valor anotado en el paso 0). Ejecutar `npm run lint` y `npm run build`.

---

## Acceptance criteria

### Base de datos

- [ ] `select id from games` incluye `abismo` con `cover = 'cover-abismo'`, `category = 'ARCADE'` y `color = 'cyan'`.
- [ ] `select count(*) from scores where game_id = 'abismo'` devuelve 0 tras aplicar la migración.
- [ ] No existe el directorio `supabase/` ni archivos `.sql` nuevos en el repo.

### Registro y rutas

- [ ] `GAME_ENGINES` contiene la clave `abismo` y `GAME_META` no cambia.
- [ ] `/juegos/abismo` carga la ficha con título `ABISMO`, categoría `ARCADE` y el texto `long` de la tabla.
- [ ] `/juegos/abismo/jugar` carga el motor (no devuelve 404) y muestra el canvas dentro de `.crt-screen`.
- [ ] `/juegos/inexistente/jugar` sigue devolviendo 404.

### Juego en la plataforma

- [ ] El HUD de la plataforma muestra `PUNTUACIÓN`, `VIDAS` (3 `♥` desde el primer render) y `NIVEL`, y no muestra el stat `LINES`.
- [ ] El flujo de PAUSA, FIN, "JUGAR DE NUEVO" y `Enter` descrito en la spec 01 funciona dentro de `GamePlayer` sin cambios en el componente.

### Leaderboard y Salón

- [ ] "GUARDAR PUNTUACIÓN" inserta en `scores` una fila con `game_id = 'abismo'`, `user_id` nulo y el puntaje del modal.
- [ ] La puntuación aparece en `/juegos/abismo`, en la pestaña ABISMO de `/salon` y en la tarjeta de `/biblioteca` sin reiniciar el servidor.
- [ ] Sin puntuaciones, la ficha de Abismo y su pestaña del Salón muestran `SÉ EL PRIMERO EN ENTRAR AL SALÓN DE LA FAMA`.
- [ ] `/salon` muestra las pestañas GLOBAL (primera y activa por defecto), ASTEROIDES, TETRIS, ARKANOID, SNAKE y ABISMO.
- [ ] Con una puntuación de `abismo` (700) y otra de `snake` (400) guardadas, GLOBAL lista #01 `700` con JUEGO `ABISMO` y #02 `400` con JUEGO `SNAKE`.
- [ ] Un guardado con nombre vacío o de más de 10 caracteres sigue siendo rechazado por `saveScore`.

### Regresiones

- [ ] `/juegos/asteroides/jugar`, `/juegos/tetris/jugar`, `/juegos/arkanoid/jugar` y `/juegos/snake/jugar` siguen igual: canvas 800×600, vidas iniciales de cada uno (3, 1, 3 y 1), HUD sincronizado y `LINES` solo en Tetris.
- [ ] `git diff` solo toca `lib/games/registry.ts` (una línea en `GAME_ENGINES`), `lib/games/abismo/` y `specs/`; no toca `lib/game-engine.ts`, `components/`, otros juegos ni `references/`.
- [ ] `/biblioteca` y el Home muestran las tarjetas de ASTEROIDES, TETRIS, ARKANOID, SNAKE y ABISMO, y el filtro `ARCADE` muestra ARKANOID, SNAKE y ABISMO.

### Calidad

- [ ] A 375 px de ancho `/juegos/abismo`, `/juegos/abismo/jugar` y `/salon` no tienen scroll horizontal.
- [ ] Sin errores ni advertencias de hidratación en la consola en `/biblioteca`, `/juegos/abismo`, `/juegos/abismo/jugar` y `/salon`.
- [ ] Tras la verificación, `select count(*) from scores` vuelve al valor anotado en el paso 0 (filas de prueba borradas).
- [ ] `npm run lint` termina sin errores ni advertencias.
- [ ] `npm run build` termina sin errores.

---

## Decisions

- **Sí:** id `abismo`, título `ABISMO`, categoría `ARCADE`, color `cyan`. El id sigue la regla de ids en español y es único; `ARCADE` agrupa los juegos de reflejos sin disparos; `cyan` por el tema marino. Los cuatro colores ya están en uso (cyan en Asteroides), así que se repite uno: el tema pesa más que la diversidad cromática y la portada se distingue por la composición.
- **No:** `VERSUS` o `SHOOTER`. Abismo es de un jugador y no dispara; las categorías deben describir el juego.
- **Sí:** sin entrada en `GAME_META`. Los valores por defecto (3 vidas, sin LINES) ya cubren a Abismo y así no se toca `registry.ts` más allá de una línea.
- **Sí:** textos `short` y `long` redactados a partir de las reglas de la spec 01 (hasta ×5, tres vidas, oxígeno). Si las reglas cambian, se actualizan en la misma migración antes de aplicarla.
- **Sí:** la pestaña GLOBAL no se toca. SPEC 07 la dejó implementada y solo necesita que la fila exista.
- **Sí:** registro y migración en el mismo paso. Evita la ventana en que `games` tiene una fila sin motor.
- **No:** crear archivos `.sql` ni el directorio `supabase/` en el repo. La migración se aplica solo con el MCP, como en las specs 06–09.
- **Sí:** puntuaciones de prueba solo para verificar y borradas al final. No se siembran datos falsos.
- **Sí:** el juego solo se añade como fila de `games` sembrada por migración; `games` sigue siendo solo lectura. Cerrado en SPEC 06.
- **Sí:** doble HUD y pausa y FIN controlados por React. Cerrados en SPEC 05.

---

## Risks

| Riesgo                                                                            | Mitigación                                                                                                                    |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Fila en `games` sin motor en `GAME_ENGINES` (o al revés)                          | Registro y migración en el mismo paso 1; la página de jugar devuelve 404 si falta el motor.                                   |
| La migración falla a medias o se aplica dos veces (`id` duplicado)                | El paso 0 comprueba que `abismo` no existe; una segunda aplicación fallaría por la clave primaria sin dejar datos duplicados. |
| El motor de la spec 01 no está terminado cuando se ejecuta esta spec              | El paso 0 comprueba que `lib/games/abismo/engine.ts` existe; si no, se detiene y se ejecuta primero la spec 01.               |
| La tarjeta sale sin portada hasta la spec 03                                      | Se acepta y se anota; la spec 03 define `.cover-abismo`. La verificación visual final se hace con ambas aplicadas.            |
| Las puntuaciones de prueba contaminan el ranking real si se olvida borrarlas      | El paso 3 y un criterio de calidad exigen que el conteo de `scores` vuelva al valor del paso 0.                               |
| Añadir un sexto chip activo en `/salon` rompe la maquetación de pestañas a 375 px | `.hall-tabs` ya usa `flex-wrap`; un criterio verifica que no hay scroll horizontal.                                           |
| GLOBAL lo domina el juego de mayor puntaje bruto                                  | Se acepta, como en SPEC 07, 08 y 09; la columna JUEGO deja claro el origen.                                                   |

---

## What is **not** in this spec

- El motor y las reglas del juego (spec 01) y la portada y el arte (spec 03).
- Una entrada en `GAME_META` o cualquier extensión del contrato.
- Cambios a `GamePlayer`, `GameCanvas`, el Salón, `saveScore`, el esquema de Supabase y `references/`.
- Controles táctiles, sonido, anti-trampas, rate limiting y una métrica de ranking normalizada.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
