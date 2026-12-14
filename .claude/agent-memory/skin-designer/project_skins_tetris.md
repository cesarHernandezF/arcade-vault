---
name: project-skins-tetris
description: Paletas hex y ratios WCAG propuestas para los skins de Tetris (specs/skins/05-skins-tetris.md, 2026-12-14), decisión del usuario pendiente
metadata:
  type: project
---

Tetris: spec `specs/skins/05-skins-tetris.md` (SPEC SKINS 05), Borrador, 2026-12-14. Decisión del usuario: pendiente (actualizar al saberla).

- Petición: el selector no salía en la barra del HUD de /juegos/tetris/jugar. Causa: `GAME_META.tetris` sin `skins: true`. El JSX de GamePlayer ya pone Skin tras Lines y antes de .hud-actions: basta el flag, sin tocar componentes. Tetris tiene TOUCH_MAPS (sale también skin-select-touch).
- Sin sprites. 20 usos a mano (COLORS constants.ts:16–23, GHOST_ALPHA :68, GRID :70, BOARD_BG :71 + 9 literales en engine.ts). Tokens propios: pieces[8], boardBg, grid, highlight, ghostAlpha, controls, restartHint, title, overlay.
- clasico: canvas #000, tablero #0f0f17, piezas pastel originales. Heredado < mínimo: borde NEXT #22222e 1.34:1. Pares J/L 1.01.
- neon: canvas #0a0a0f, tablero #0f0f18, rejilla #1c1a2b; I #00f5ff, O #f5ff00, T #b14dff, S #00ff88, Z #ff006e, J #4d7cff, L #ff8a1f, N #8a8fb5; NEXT magenta con halo; valores cian, etiquetas ink-dim; título #e6e9ff halo magenta; velo 0.9; ghostAlpha 0.3; glow 12. Mín: piezas 4.88 (T), texto 5.11.
- retro: fósforo dual violeta/rosa 5 colores: #0b0710 canvas, #140c1c tablero, #8a5cff (T,Z,J,borde NEXT), #ff5c9d (I,S,L, etiquetas, controles, PUNTAJE, ENTER), #ffe0ef (O,N, valores, título). Velo 0.92 (0.88 y 0.90 fallaban). Mín scanline: piezas 3.57, texto 4.61.
- Criterio nuevo: rejilla y fantasma exentos del 3:1 vs tablero; se exige pieza/fantasma ≥3:1 (mín 3.19 retro). Tipos por forma; parejas espejo S/Z, J/L nunca mismo color.
- Bloques agrupados en un path por color (≤10 sombras/frame).

**Why:** coherencia entre juegos; violeta/rosa elegido porque ámbar/verde/blanco-azulado/aguamarina ya usados y conserva el magenta de Tetris.
**How to apply:** ver [[skins-criterios-comunes]].
