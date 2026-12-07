---
name: project-skins-arkanoid
description: Paletas hex, modo de dibujo (formas vs sprites) y ratios WCAG propuestas para los skins de Arkanoid (spec skins 02, 2026-12-07), decisión del usuario pendiente
metadata:
  type: project
---

Arkanoid: spec `specs/skins/02-skins-arkanoid.md`, Borrador, 2026-12-07. Decisión del usuario: pendiente (actualizar al saberla).

- Modo: clasico = spritesheet (`bricks: null`); neon/retro = formas del canvas en las mismas cajas (ladrillo 64×24 con inset 2 px, paleta roundRect 81×14, pelota círculo 16). Caché offscreen por BlockColor para el glow. Tinte y sheets alternativos descartados.
- clasico: bg #000, texto #fff, overlayScore blanco 0.8, hint 0.65. Sprites estimados a ojo (paso 0 los mide); gray ≈2.70:1 = excepción aceptada.
- neon: bg #0a0a0f, paleta #00f5ff, pelota/vidas #f5ff00, GAME OVER #ff006e, victoria #00ff88, hud #e6e9ff, hint #8a8fb5, glow 12. Ladrillos: red #ff5a36, hotpink #ff4fd8, gray #8a8fb5 + tokens. Mín. 5.15.
- retro: fósforo blanco-azulado 4 colores: bg #070a12, #e6f0ff, #8fb4ff, #4a74c8 (gray). magenta/hotpink huecos, resto macizos. Peor caso scanline: entidades 3.39, texto 7.02.
- Ojo: nombres de BlockColor no casan con el sprite (cyan=turquesa, green=azul, magenta=violeta, hotpink=naranja).

**Why:** coherencia entre juegos; fósforos retro usados: ámbar (asteroides), blanco-azulado (arkanoid).
**How to apply:** ver [[skins-criterios-comunes]]; para Tetris elegir otro fósforo o paleta limitada.
