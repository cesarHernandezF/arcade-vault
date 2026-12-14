---
name: project-skins-asteroides
description: Paletas hex y ratios WCAG de los skins de Asteroides (specs/11-skins-asteroides.md, SPEC SKINS 01), implementado
metadata:
  type: project
---

Asteroides: `specs/11-skins-asteroides.md` (SPEC SKINS 01), Implementado (aprobada por el usuario; fecha original 2026-12-07).

- clasico: bg #000000, todo #ffffff, accent #00ffff, thrust #ff8200 @0.85, hudDim rgba(255,255,255,0.65).
- neon: asteroides/danger #ff006e, nave #00f5ff, bala+thrust #f5ff00, accent #00ff88, hud #e6e9ff, hudDim #8a8fb5, glow 12. Mín. 5.15. Nave/asteroide 2.83 → por forma.
- retro: ámbar #0f0b05, #ffe3a3, #ffb000, #c98a1c. Peor caso scanline: texto 5.00, entidades 3.89.

**Why:** coherencia visual entre juegos; ámbar porque verde = Snake.
**How to apply:** ver [[skins-criterios-comunes]].
