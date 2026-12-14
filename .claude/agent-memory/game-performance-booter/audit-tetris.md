---
name: audit-tetris
description: Resultado de la auditoría de rendimiento de Tetris (2026-12-14): OK, no se reproduce, sin cambios de código
metadata:
  type: project
---

Tetris auditado el 2026-12-14: estado `OK`, rama «no se reproduce», sin cambios en `lib/games/tetris/`.

- Frame p95 ≤ 6,2 ms a 165 Hz (Chrome 158 con ventana), incluso con otras 3 instancias midiendo en paralelo.
- `draw` p95 a 1×: clasico 0,2–0,3 · retro 0,3 · neon 0,2–0,3 ms; a 4× ≤ 1,4 ms.
- `drawBlocks` ya agrupa por color (una sombra por tipo de pieza): C1 ya resuelto de origen.
- B1–B3 ausentes. Observación no corregida: `dropAccum = 0` descarta el sobrante (≈1,7 % más lento a 60 Hz que a 165 Hz); cambiarlo altera la jugabilidad.

**Why:** evita repetir la auditoría; sirve de línea base junto a frogger ([[measurement-setup]]).
**How to apply:** si piden re-medir tetris, compara con estas cifras; informe en `references/performance-tetris.md`.
