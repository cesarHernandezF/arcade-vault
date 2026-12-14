---
name: project-skins-snake
description: Paletas hex, ratios WCAG y tratamiento del sprite de frutas de los skins de Snake (specs/12-skins-snake.md, SPEC SKINS 02), implementado
metadata:
  type: project
---

Snake: `specs/12-skins-snake.md` (SPEC SKINS 02), Implementado (aprobada por el usuario; fecha original 2026-12-07).

- clasico: bg #000000, damero #0a1a14/#0d2119, cuerpo #00ff88, cabeza #b6ffd8, ojos #04120d, textos blancos (80 %/65 %), velo rgba(0,0,0,0.6). Heredados: casilla L=0.0124 y textos de overlay hasta 3.47:1.
- neon: damero #0a0a0f/#0f0f18, cuerpo #00ff88, cabeza #00f5ff, fruta original con halo #f5ff00, títulos #e6e9ff con halo, velo 0.9, glow 12. Mín. entidades 14.13, texto 4.99.
- retro: fósforo verde #050c07, #0a160d, #3dcc66, #33ff66, #b4ffc8; frutas silueta teñida; velo 0.88. Mín. entidades 10.06, texto 5.63.

**Why:** coherencia entre juegos; verde reservado a Snake.
**How to apply:** ver [[skins-criterios-comunes]].
