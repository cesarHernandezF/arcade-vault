---
name: project-skins-snake
description: Paletas hex, ratios WCAG y tratamiento del sprite de frutas propuestos para los skins de Snake (specs/skins/01, 2026-12-07), decisión del usuario pendiente
metadata:
  type: project
---

Snake: spec `specs/skins/01-skins-snake.md`, Borrador, 2026-12-07. Decisión del usuario: pendiente (actualizar al saberla).

- clasico: bg #000000, damero #0a1a14/#0d2119, cuerpo #00ff88, cabeza #b6ffd8, ojos #04120d, textos blancos (80 %/65 %), velo rgba(0,0,0,0.6). Mín. entidades 12.54. Incumplimientos heredados documentados: casilla #0d2119 L=0.0124 y textos del overlay hasta 3.47:1 en peor caso.
- neon: bg/damero #0a0a0f/#0f0f18, cuerpo #00ff88, cabeza #00f5ff, fruta sprite original con halo #f5ff00, títulos #e6e9ff con halo magenta (GAME OVER) o amarillo (win), hint #8a8fb5, velo rgba(10,10,15,0.9), glow 12. Mín. entidades 14.13, texto 4.99 (peor caso).
- retro: fósforo verde 5 colores: #050c07, #0a160d, #3dcc66 (hint), #33ff66 (cuerpo/HUD), #b4ffc8 (cabeza/frutas/títulos); frutas como silueta teñida (source-in, caché por color); velo rgba(5,12,7,0.88); scanlines. Mín. entidades 10.06, texto 5.63 (scanline).

Lección: con velo translúcido, calcular el peor caso con el píxel más claro debajo (fruta blanca); por eso el título neon pasó de relleno magenta a ink + halo magenta.

**Why:** coherencia entre juegos; verde reservado a Snake (Asteroides ámbar).
**How to apply:** ver [[skins-criterios-comunes]] y [[project-skins-asteroides]].
