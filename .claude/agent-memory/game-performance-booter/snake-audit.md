---
name: snake-audit
description: Resultado de la auditoría de rendimiento de snake (2026-12-14) y lecciones de protocolo aplicables a otros juegos
metadata:
  type: project
---

Snake auditado el 2026-12-14: estado `Hallazgo compartido`, sin cambios de código (rama «no se reproduce»).

- `draw` p95 ≤ 0,3 ms a 1× en las tres skins (≤ 1,2 ms a 4×). Frame p95 12,2 ms solo por contención (4 instancias en paralelo; reposo 6,1 ms, 165 Hz).
- Motor limpio: B1–B3 ausentes; cuerpo de la serpiente ya agrupado en un solo path (3 sombras/frame en neon). C3 presente (damero 280 fillRect) pero barato.
- R1 cumplido por recuento (B +1–3 frames > 33 ms en clasico/neon, repetido): coste fuera del motor, probable modal de fin de partida + setState del HUD. Pendiente confirmarlo sin contención.

**Why:** evita repetir la auditoría y deja la pista de R1 para una spec compartida.
**How to apply:** en snake, B con una secuencia fija de 4 flechas en ciclo NO genera eventos (gira en un cuadrado); usar flechas pseudoaleatorias con semilla. En juegos donde se muere rápido, R1 se ve más (modal). Ver [[protocolo-medicion]].
