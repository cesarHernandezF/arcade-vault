---
name: feedback-medicion-paralela
description: Cómo medir cuando varias instancias del agente corren en paralelo (puertos, dist dir, Playwright, contención, lint)
metadata:
  type: feedback
---

Cuando el agente principal lanza varias instancias en paralelo: puerto propio (3101+), `NEXT_DIST_DIR=.next-perf-<id>` para build y start, contexto Playwright propio y edición puntual (Edit) de la propia fila de performance-status.md.

**Why:** se pidió explícitamente para no chocar; además la contención infla el frame (saltos en múltiplos de vsync, frame medio 8–12 ms vs 6,1) aunque draw() no cambie.

**How to apply:**
- `browser_run_code_unsafe` no conserva globalThis entre llamadas y no puede cargar scripts fuera del repo: localizar la página propia por URL (`localhost:310X`) en cada llamada y crear la sesión CDP cada vez.
- Decidir C1–C3 con draw p95 (no se ve afectado por la contención); repetir las filas de frame sospechosas y marcarlas como dudosas.
- Detener el servidor propio por PID del puerto (`netstat -ano | grep :310X`, `taskkill //PID`).
- `npm run lint` falla mientras existan dirs `.next-perf-*` (eslint no los ignora): usar `--ignore-pattern ".next-perf-*/**"`. `next build` con NEXT_DIST_DIR añade esos dirs a `tsconfig.json` include: avisar al principal para revertir (archivo compartido).
