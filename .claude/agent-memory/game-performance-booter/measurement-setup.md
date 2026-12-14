---
name: measurement-setup
description: Cómo montar la medición con Playwright en este equipo (Chrome propio, flags anti-estrangulamiento, límites del MCP)
metadata:
  type: reference
---

Lecciones de la medición en paralelo del 2026-12-14 (4 instancias a la vez):

- El Chromium de Playwright no está instalado: lanzar con `page.context().browser().browserType().launch({ channel: 'chrome', headless: false })` (Chrome 158). Monitor ≈ 165 Hz, DPR 1.
- `globalThis` NO persiste entre llamadas a `browser_run_code_unsafe`: cada llamada debe lanzar y cerrar su navegador (`finally browser.close()`).
- `filename` de `browser_run_code_unsafe` solo acepta rutas dentro del repo (p. ej. `.playwright-mcp/`, que está gitignorado); el scratchpad está fuera de las raíces permitidas. Borrar los scripts al terminar.
- Si otra ventana tapa la de Chrome, rAF cae a ≈ 1 fps (deltas de 1000 ms): usar `--disable-backgrounding-occluded-windows --disable-renderer-backgrounding --disable-background-timer-throttling` y anotarlo.
- Clave de skin: `localStorage['av-skin:<id>']`. Modal de fin: `.modal-bd`.
- Restaurar el motor con `git checkout -- lib/games/<id>/engine.ts` retira `PERF-TEMP` limpio si el archivo estaba limpio antes.
- `npm run lint` completo recoge builds temporales `.next-perf-*` de otras instancias: lintar `lib/games/<id>` aparte.
- Matar el servidor propio: `netstat -ano | grep :<puerto>` + `taskkill //PID <pid> //T //F`.

**Why:** ahorró tiempo y evitó mediciones falsas por contención.
**How to apply:** en cada auditoría, antes de medir.
