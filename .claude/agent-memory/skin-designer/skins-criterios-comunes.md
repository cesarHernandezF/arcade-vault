---
name: skins-criterios-comunes
description: Criterios de diseño de skins reutilizables entre juegos (roles de color neon, retro, scanlines, glow) fijados en el sistema base 00
metadata:
  type: project
---

Sistema base `specs/skins/00-skins-sistema.md` escrito 2026-12-07 (Borrador). Decisiones que fijé allí: cambio de skin en caliente con `setSkin?` opcional (no reinicia), `GameMeta.skins` boolean, selector de chips bajo el CRT con blur(), clave `av-skin:<id>`, helpers `rgba()` y `drawScanlines()` (1 px cada 3 px, rgba(0,0,0,0.15), al final de draw, encima del HUD).

Criterios a mantener en cada juego:
- neon: fondo = --bg #0a0a0f; roles cian = jugador, magenta = amenaza/GAME OVER, amarillo = energía/proyectiles, verde = beneficio; HUD #e6e9ff, subtítulo #8a8fb5; glow 12 sin glow en partículas ni texto HUD. Magenta sobre #0a0a0f = 5.15:1 (límite justo para texto).
- retro: monocromo de fósforo 3–5 colores, sin glow, scanlines; calcular contraste en el peor caso (color y fondo ×0.85). Ámbar ya usado en Asteroides; para otro juego valorar otro fósforo (no verde si choca con Snake).
- Pares < 3:1 entre entidades se justifican por forma; clasico nunca cambia.

**Why:** coherencia visual y de contrato entre las specs de skins.
**How to apply:** leer antes de diseñar el siguiente juego; ver [[project-skins-asteroides]].
