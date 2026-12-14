---
name: project-skins-frogger
description: Paletas hex y ratios WCAG propuestas para los skins de Frogger (specs/skins/04-skins-frogger.md, 2026-12-14), decisión del usuario pendiente
metadata:
  type: project
---

Frogger: spec `specs/skins/04-skins-frogger.md` (SPEC SKINS 04), Borrador, 2026-12-14. Decisión del usuario: pendiente (actualizar al saberla).

- Sin sprites (todo formas): solo colores + efectos. 26 colores a mano (constants.ts:58–75 + 8 literales en engine.ts). GAME_META.frogger no existía: añadir `{ skins: true }`.
- clasico: road #0b0b10, river #0a2a5e, safe #0d3b1e, goalBg #14532d, borde #ffd700, rana #39ff14, bg #05050a, hud #e6f1ff, hudDim #8a9bb5, danger/título #ff3366. Heredados < mínimo: zonas L>0.0109, tronco/río 1.88, sumergida 1.86, carriles 2.16, GAME OVER 2.60 sobre ojo blanco.
- neon: bg #0a0a0f, road #0f0f18, river #031a33, safe #0a1a12, rana #00ff88 (no cian: identidad del juego), coches #ff006e/#f5ff00/#00f5ff, camión #8a8fb5 + cabina #e6e9ff, tronco #b8621a + vetas #ff9d3b, tortuga #00868e + caparazón #00f5ff (relleno apagado + tubo brillante para que la rana quede ≥3:1), carriles #5f6490, bocas #f5ff00, título #e6e9ff halo magenta, velo 0.9, glow 12. Mín: rana/plataforma 3.26, carriles 3.37, texto 5.11.
- retro: fósforo aguamarina 5 colores: #030d0d (fondo/carretera/seguras), #051a1c (agua/bocas), #1c9384 (vehículos/plataformas/carriles), #3dffd8 (HUD/cabina), #d4fff6 (rana/bocas/título). Velo 0.88, scanlines. Peor caso scanline: rana/plataforma 3.27, plataforma/río 3.71, texto 8.95.
- Tortugas de un grupo en un solo path (glow barato). Sin caché offscreen.

**Why:** coherencia entre juegos; aguamarina elegido porque ámbar/blanco-azulado/verde ya están usados.
**How to apply:** ver [[skins-criterios-comunes]].
