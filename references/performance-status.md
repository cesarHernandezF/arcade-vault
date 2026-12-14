# Estado de rendimiento por juego

Lo mantiene el agente `game-performance-booter` (un juego por ejecución). No lo reordenes a mano sin avisar al agente.
Referencia: `specs/19-performance-frogger.md`.

| Juego      | Estado      | Hallazgos                                                         | Informe                             | Fecha      |
| ---------- | ----------- | ----------------------------------------------------------------- | ----------------------------------- | ---------- |
| asteroides | Optimizado  | No se reproduce (draw p95 0,2 ms a 1×, ≤ 1,1 ms a 4×); corregido B3: arrastre de la nave por frame (a 165 Hz frenaba 2,7× más) | `references/performance-asteroides.md` | 2026-12-14 |
| tetris     | OK          | No se reproduce (frame p95 ≤ 6,2 ms a 165 Hz bajo contención; draw p95 ≤ 0,3 ms a 1×, ≤ 1,4 ms a 4×). Sin bugs B1–B3; glow ya agrupado por color | `references/performance-tetris.md` | 2026-12-14 |
| arkanoid   | OK          | No se reproduce (draw p95 ≤ 0,3 ms a 1×, ≤ 1,4 ms a 4×; frame p95 ≤ 18,2 ms bajo contención, 165 Hz). Sin bugs B1–B3. R1 dudoso (2 frames > 33 ms en B·neon), re-medir sin contención | `references/performance-arkanoid.md` | 2026-12-14 |
| snake      | Hallazgo compartido | No se reproduce en el motor (draw p95 ≤ 0,3 ms; frame p95 12,2 ms bajo contención, 165 Hz). R1 débil en `GamePlayer` (B +1–3 frames > 33 ms) | `references/performance-snake.md` | 2026-12-14 |
| frogger    | OK          | No se reproduce (p95 de frame 6,2 ms a 165 Hz, draw p95 ≤ 0,4 ms) | `references/performance-frogger.md` | 2026-12-14 |
