---
name: movil-criterios-comunes
description: Reglas de diseño móvil heredadas de SPEC 14 que mobile-porter reutiliza en cada área
metadata:
  type: project
---

Criterios cerrados en `specs/14-controles-tactiles-moviles.md` (Implementado, 2026-12-07):

- Activación por `@media (pointer: coarse)` (tipo de puntero, no ancho); escritorio no cambia.
- Emulación Playwright con `hasTouch` + `isMobile`; viewports 375×667, 412×915 y 667×375.
- Objetivos táctiles ≥ 48 px; mando: cruceta 56 px, A/B 64 px (48/56 px en horizontal).
- Mostrar/ocultar con CSS, nunca por JS (el servidor no conoce el puntero → hidratación).
- Solo tokens existentes (`--cyan`, `--magenta`, `--yellow`, `--bg-2`, `--line`, `--pixel`).
- El player: canvas 4:3 a ancho completo, HUD de React oculto, pie `.touch-footer`.
- Fuera de alcance de SPEC 14 y pendiente de auditar: nav, biblioteca, ficha, Salón, acceso, acerca.

**Why:** evitar reabrir decisiones y mantener coherencia entre áreas.
**How to apply:** empezar cada auditoría desde estas reglas; añadir aquí patrones repetidos (p. ej. tablas que desbordan) conforme aparezcan.
