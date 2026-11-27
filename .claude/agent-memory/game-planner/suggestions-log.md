---
name: suggestions-log
description: Registro de ideas de juego sugeridas por game-planner (id, fecha, puntuación), decisiones del usuario, grupos solapados y huecos de categoría/color
metadata:
  type: project
---

Ideas sugeridas (no repetir). Todas 2026-11-27, decisión del usuario: pendiente salvo que se indique.

- `torreta-orbital` (SHOOTER, yellow) 34/35 — **recomendado actual** (única etiqueta en el To Do).
- `duelo-de-estelas` (VERSUS, magenta) 33/35 — antes recomendado; etiqueta retirada al consolidar.
- `gravedad-inversa` (ARCADE, cyan) 33/35 — runner con inversión de gravedad.
- `guerra-de-pintura` (VERSUS, yellow) 33/35 — pintar cuadrícula contra CPU.
- `carrera-de-neon` (ARCADE, magenta) 32/35 — carrera cenital 5 carriles.
- `secuencia-de-luz` (PUZZLE, cyan) 32/35 — memoria de secuencias 3x3.
- `gancho-orbital` (ARCADE, magenta) 32/35 — una tecla, orbitar nodos.
- `espejo-gemelo` (ARCADE, cyan) 32/35 — dos naves a la vez, una en espejo.
- `penalti-neon` (VERSUS, green) 31/35 — penaltis contra portero CPU.
- `arena-voltaica` (SHOOTER, green) 31/35 — shooter de plataformas una pantalla.
- `tunel-cuantico` (ARCADE, magenta) 31/35 — túnel pseudo-3D.
- `escalada-neon` (ARCADE, green) 31/35 — escalada vertical infinita.
- `colapso-de-color` (PUZZLE, yellow) 31/35 — inundar tablero 14x14.
- `sumo-de-orbes` (VERSUS, cyan) 31/35 — sacar orbes del anillo.
- `salto-infinito` (ARCADE, cyan) 31/35 — runner lateral.
- `slalom-de-neon` (ARCADE, cyan) 30/35 — esquí vertical entre puertas.
- `reflejo-relampago` (ARCADE, yellow) 30/35 — reflejos en 3x3.
- `triple-de-luz` (ARCADE, yellow) 30/35 — tiro a canasta contrarreloj.
- `circuito-vivo` (PUZZLE, green) 30/35 — rotar piezas de circuito.
- `pareja-de-pulsos` (PUZZLE, yellow) 30/35 — parejas de cartas contra reloj.
- `cadena-de-reaccion` (PUZZLE, magenta) 29/35 — una detonación en cadena.
- `alunizaje-neon` (ARCADE, green) 29/35 — aterrizaje vectorial.
- `lluvia-de-neon` (SHOOTER, magenta) 29/35 — shoot'em up vertical.

Grupos solapados (aprobar solo uno por grupo):

- Runners/infinitos: salto-infinito, gravedad-inversa, escalada-neon.
- Scroll vertical: carrera-de-neon, slalom-de-neon.
- VERSUS (categoría faltante): duelo-de-estelas, guerra-de-pintura, penalti-neon, sumo-de-orbes.

**Why:** evitar repetir ideas y conocer qué aprobó/rechazó el usuario. Con 23 pendientes, no generar más ideas del mismo tipo hasta que el usuario decida.
**How to apply:** en cada ejecución, contrastar con `references/game-suggestions-todo.md` y `registry.ts`; actualizar decisiones aquí y mover filas en el To Do cuando se conozcan; si se aprueba uno de un grupo solapado, proponer descartar los demás.

Patrones (a 2026-11-27): implementados asteroides (SHOOTER, cyan), tetris (PUZZLE, magenta), arkanoid (ARCADE, yellow), snake (ARCADE, green). Los 4 colores ya se usan, así que el criterio de color solo puede favorecer el menos repetido. PUZZLE ya tiene a Tetris (magenta); ARCADE está repetida (arkanoid + snake); VERSUS sigue sin juego. `references/started-games/` y `references/source-assets/` no tenían contenido para juegos nuevos: parten de cero (sprites procedurales en canvas). Leaderboard con muy pocos registros (no sirve para inferir popularidad).
