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
- Viewports de auditoría: 360×640, 375×667, 412×915, 667×375; `hasTouch`+`isMobile` da `pointer: coarse` sin `emulateMedia`.
- Layout `has-pad` medido en Snake (2026-12-14): canvas 344/359/396 px a 360/375/412; 305 px a 667×375; todo cabe sin scroll. Úsalo como referencia para juegos nuevos.
- Patrón repetido (no resuelto, común a todos los juegos): `.touch-footer` con botones de 44 px de alto y texto de 9 px (< 48 px / 12 px). Candidato a spec propia.
- Nav (área `layout`, sin auditar): `Iniciar Sesión` 45 px de alto, hamburguesa 57×41, textos 9–11 px.

**Why:** evitar reabrir decisiones y mantener coherencia entre áreas.
**How to apply:** empezar cada auditoría desde estas reglas; añadir aquí patrones repetidos (p. ej. tablas que desbordan) conforme aparezcan.
