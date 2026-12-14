---
name: project-jugar-frogger
description: Auditoría móvil de jugar-frogger (2026-12-14) y spec specs/mobile/01-mobile-jugar-frogger.md; brecha document vs window
metadata:
  type: project
---

jugar-frogger auditado 2026-12-14 → spec `specs/mobile/01-mobile-jugar-frogger.md` (Borrador, En spec). Decisión del usuario: pendiente.

- Sin entrada en `TOUCH_MAPS` → sin mando ni `has-pad`; HUD React 197 px, canvas 280 px a 360.
- Motor Frogger escucha `keydown` en `document`; `TouchControls.emit()` despachaba en `window` → no llega (medido: score 0 vs 10). Propuesta: `document.dispatchEvent` (burbujea a window; los otros 4 motores siguen recibiendo).
- Mapa: 4 flechas, sin repeat (el motor ignora e.repeat), A/B atenuados.

**Why:** juegos nuevos tras SPEC 14 pueden escuchar en `document`; revisar siempre dónde registra el listener cada motor nuevo.
**How to apply:** en cada `jugar-<id>` nuevo, grep `addEventListener("key` en el motor y probar dispatch en window y en document con Playwright. Ver [[movil-criterios-comunes]].
