---
name: skins-criterios-comunes
description: Criterios de diseño de skins reutilizables entre juegos (roles de color neon, retro, scanlines, glow) fijados en el sistema base 00
metadata:
  type: project
---

Sistema base implementado y movido a `specs/10-skins-sistema.md` (Asteroides a `specs/11-...`, Implementado). Decisiones: cambio en caliente con `setSkin?` (no reinicia), `GameMeta.skins` boolean, selector `<select>` en el HUD tras NIVEL con blur() (el usuario sustituyó mis chips por su mockup), etiquetas Classic/Retro/Neon, clave `av-skin:<id>`, helpers `rgba()` y `drawScanlines()` (1 px cada 3 px, rgba(0,0,0,0.15), al final de draw). `specs/skins/` se vacía al mover las specs: numerar por número SPEC SKINS ya usado (00 sistema, 01 asteroides, 02 arkanoid).

Criterios a mantener en cada juego:
- neon: fondo = --bg #0a0a0f; roles cian = jugador, magenta = amenaza/GAME OVER, amarillo = energía/proyectiles, verde = beneficio; HUD #e6e9ff, subtítulo #8a8fb5; glow 12 sin glow en partículas ni texto HUD. Magenta sobre #0a0a0f = 5.15:1 (límite justo para texto).
- retro: monocromo de fósforo 3–5 colores, sin glow, scanlines; calcular contraste en el peor caso (color y fondo ×0.85). Ámbar ya usado en Asteroides; para otro juego valorar otro fósforo (no verde si choca con Snake).
- Pares < 3:1 entre entidades se justifican por forma; clasico nunca cambia (si un sprite clasico < 3:1, excepción documentada).
- Juegos con sprites: neon/retro con formas del canvas en las mismas cajas + caché offscreen si hay glow (precedente Arkanoid). Si el sprite ES la identidad (22 frutas de Snake): neon = sprite original + halo, retro = silueta teñida `source-in` cacheada por color.
- Overlays translúcidos: peor caso = píxel más claro bajo el velo; en Snake neon el título pasó a #e6e9ff con halo magenta porque el relleno magenta bajaba a 2.91:1.
- Snake se escribió como `specs/skins/01-skins-snake.md` (carpeta vacía, en paralelo con Arkanoid); su número choca con SPEC SKINS 01 de Asteroides: siguiente libre real = 04.
- Fósforos retro ya usados: ámbar (asteroides), blanco-azulado (arkanoid). Verde reservado a Snake.

**Why:** coherencia visual y de contrato entre las specs de skins.
**How to apply:** leer antes de diseñar el siguiente juego; ver [[project-skins-asteroides]].
