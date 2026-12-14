# Estado móvil por área

Lo mantiene el agente `mobile-porter` (un área por ejecución). No lo reordenes a mano sin avisar al agente.
Referencia: `specs/14-controles-tactiles-moviles.md`.

| Área             | Ruta                       | Estado       | Problemas | Spec                                     | Fecha      |
| ---------------- | -------------------------- | ------------ | --------- | ---------------------------------------- | ---------- |
| layout           | nav + footer               | Sin revisar  | —         | —                                        | —          |
| home             | `/`                        | Sin revisar  | —         | —                                        | —          |
| biblioteca       | `/biblioteca`              | Sin revisar  | —         | —                                        | —          |
| ficha            | `/juegos/[id]`             | Sin revisar  | —         | —                                        | —          |
| salon            | `/salon`                   | Sin revisar  | —         | —                                        | —          |
| acceso           | `/acceso`                  | Sin revisar  | —         | —                                        | —          |
| acerca           | `/acerca`                  | Sin revisar  | —         | —                                        | —          |
| jugar-asteroides | `/juegos/asteroides/jugar` | Implementado | —         | `specs/14-controles-tactiles-moviles.md` | 2026-12-07 |
| jugar-tetris     | `/juegos/tetris/jugar`     | Implementado | —         | `specs/14-controles-tactiles-moviles.md` | 2026-12-07 |
| jugar-arkanoid   | `/juegos/arkanoid/jugar`   | Implementado | —         | `specs/14-controles-tactiles-moviles.md` | 2026-12-07 |
| jugar-snake      | `/juegos/snake/jugar`      | Implementado | —         | `specs/14-controles-tactiles-moviles.md` | 2026-12-07 |
| jugar-frogger    | `/juegos/frogger/jugar`    | Implementado | Pendiente: `input` del modal de fin de partida a 14 px (< 16 px), heredado de los cinco juegos | `specs/16-mobile-jugar-frogger.md` | 2026-12-14 |
