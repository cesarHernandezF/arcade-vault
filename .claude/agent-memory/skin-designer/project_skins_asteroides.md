---
name: project-skins-asteroides
description: Paletas hex y ratios WCAG propuestas para los skins de Asteroides (spec 01, 2026-12-07), pendiente de decisión del usuario
metadata:
  type: project
---

Asteroides: spec `specs/skins/01-skins-asteroides.md`, Borrador, 2026-12-07. Decisión del usuario: pendiente (actualizar al saberla).

- clasico: bg #000000, todo #ffffff, accent #00ffff, thrust #ff8200 @0.85, hudDim rgba(255,255,255,0.65). Mín. entidades 6.48 (llama), texto 8.63.
- neon: bg #0a0a0f (--bg), asteroides/particle/danger #ff006e, ship #00f5ff, bullet+thrust #f5ff00, accent #00ff88, hud #e6e9ff, hudDim #8a8fb5, glow 12. Mín. 5.15 (magenta). Nave/asteroide 2.83 entre sí → justificado por forma.
- retro: ámbar 4 colores: bg #0f0b05, #ffe3a3 (nave/balas/accent/danger), #ffb000 (fg/hud/particle), #c98a1c (thrust/hudDim), scanlines. Peor caso con scanline: texto 5.00, entidades 3.89.

**Why:** coherencia visual entre juegos; ámbar elegido porque verde = Snake/--green.
**How to apply:** ver [[skins-criterios-comunes]] para reutilizar roles de color en Tetris/Arkanoid/Snake.
