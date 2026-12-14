---
name: project-skins-arkanoid
description: Paletas hex, modo de dibujo (formas vs sprites) y ratios WCAG de los skins de Arkanoid (specs/13-skins-arkanoid.md, SPEC SKINS 03), implementado
metadata:
  type: project
---

Arkanoid: `specs/13-skins-arkanoid.md` (SPEC SKINS 03), Implementado (aprobada por el usuario; fecha original 2026-12-07).

- Modo: clasico = spritesheet; neon/retro = formas del canvas en las mismas cajas + caché offscreen por color para el glow. Tinte y sheets alternativos descartados.
- neon: bg #0a0a0f, paleta #00f5ff, pelota #f5ff00, GAME OVER #ff006e, victoria #00ff88, extras #ff5a36, #ff4fd8, #8a8fb5. Mín. 5.15.
- retro: blanco-azulado #070a12, #e6f0ff, #8fb4ff, #4a74c8. Peor caso scanline: entidades 3.39, texto 7.02.
- Ojo: nombres de BlockColor no casan con el sprite (cyan=turquesa, green=azul, magenta=violeta, hotpink=naranja).

**Why:** coherencia entre juegos.
**How to apply:** ver [[skins-criterios-comunes]].
