---
name: audit-results
description: Resultados de auditorías de rendimiento por juego (cifras clave, antipatrones, decisiones) para coherencia entre juegos
metadata:
  type: project
---

Resultados por juego (detalle en `references/performance-<id>.md`).

- **frogger** (2026-12-14, spec 19, sin contención): OK. Frame p95 6,1–6,2 ms a 165 Hz; draw p95 ≤ 0,4 ms (≤ 1,8 a 4×). Ninguna optimización.
- **arkanoid** (2026-12-14, con 3 instancias en paralelo): OK, sin cambios de código. draw p95 clasico 0,2 / retro 0,3 / neon 0,3 ms a 1× (≤ 1,4 a 4×). Frame p95 12,2–18,2 ms por contención (vsync perdidos), 0 > 50 ms. Ya tenía `brickCache` (C1 de ladrillos hecho en spec de skins); quedan ≈ 5 `shadowBlur`/frame en neon (pala, bola, 3 vidas). Sin estado `ready`: A juega solo y acaba en GAME OVER. R1 dudoso (2 frames > 33 ms en B·neon).
- **snake**: otra instancia la marcó «Hallazgo compartido» (R1 débil). Ver su informe.

Patrones repetidos:
- `drawScanlines` (`lib/game-skins.ts`) cuesta ≈ 0,1 ms a 1× en retro: nunca ha pasado el umbral C2.
- Ningún motor auditado ha superado 0,4 ms de draw p95 a 1×: el problema de tirones nunca ha estado en el motor.

**Why:** coherencia entre juegos y no repetir trabajo.
**How to apply:** compara cifras nuevas con estas; si un juego supera umbrales, revisa si el mismo patrón existe en los ya auditados.
