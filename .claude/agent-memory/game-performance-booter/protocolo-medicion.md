---
name: protocolo-medicion
description: Detalles prácticos del entorno de medición con Playwright MCP en este repo (rutas permitidas, estado entre llamadas, contención en paralelo)
metadata:
  type: reference
---

- `browser_run_code_unsafe` con `filename` solo admite rutas bajo el repo o `.playwright-mcp/` (el scratchpad está fuera). Dejar scripts en `.playwright-mcp/<id>-perf/` (gitignored) y borrarlos al terminar.
- `globalThis` no persiste entre llamadas de `run_code_unsafe`: cada llamada crea su `browser.newContext()`, mide y lo cierra.
- Con varias instancias en paralelo, el frame medio sube de 6,1 a ≈ 10 ms (p95 = 2 vblanks); `draw` casi no cambia. Repetir ejecuciones con frames > 50 ms aislados antes de concluir.
- Clave de skin: `av-skin:<id>`. Al reiniciar desde el modal basta `Enter` (el motor lo captura).
- Si no hay cambios de código, retirar `PERF-TEMP` con `git checkout -- lib/games/<id>/engine.ts` (si el árbol estaba limpio).

Relacionado: [[snake-audit]].
