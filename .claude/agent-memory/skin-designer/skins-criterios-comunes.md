---
name: skins-criterios-comunes
description: Criterios de diseño de skins reutilizables entre juegos (roles de color neon, retro, scanlines, glow, numeración) fijados en el sistema base
metadata:
  type: project
---

Sistema base implementado (`specs/10-skins-sistema.md`). Decisiones: cambio en caliente con `setSkin?` (no reinicia), `GameMeta.skins` boolean, selector `<select>` en el HUD tras NIVEL con blur() (el usuario sustituyó mis chips por su mockup), etiquetas Classic/Retro/Neon, clave `av-skin:<id>`, helpers `rgba()` y `drawScanlines()` (1 px cada 3 px, rgba(0,0,0,0.15), al final de draw).

Numeración: `specs/skins/` se vacía al mover las specs a `specs/`. Numerar por SPEC SKINS ya usados: 00 sistema, 01 asteroides, 02 snake, 03 arkanoid, 04 frogger, 05 tetris (2026-12-14). Siguiente: 06. Todos los juegos registrados tienen ya spec de skins.

Criterios a mantener en cada juego:
- neon: fondo = --bg #0a0a0f; roles cian = jugador, magenta = amenaza/GAME OVER, amarillo = energía, verde = beneficio; excepción: si el juego tiene color de identidad verde (Snake cuerpo, Frogger rana), el jugador va en --green. HUD #e6e9ff, subtítulo #8a8fb5; glow 12, sin glow en texto HUD ni detalles. Magenta sobre #0a0a0f = 5.15:1.
- neon con velo translúcido: título GAME OVER = #e6e9ff con halo magenta (relleno magenta falla sobre píxeles claros bajo el velo); velo --bg al 90 %.
- neon con entidades sobre plataformas (Frogger): relleno apagado + tubo brillante para que el jugador quede ≥3:1 sobre ellas.
- retro: 3–5 colores, sin glow, scanlines; calcular el peor caso con color y fondo ×0.85 (sRGB). Fósforos usados: ámbar (asteroides), blanco-azulado (arkanoid), verde (snake), aguamarina (frogger), dual violeta/rosa (tetris). Con muchos tipos de entidad, usar 2–3 tonos de fósforo y separar parejas que se confunden.
- Guías translúcidas (fantasma de Tetris) y rejillas decorativas: exentas del 3:1 vs fondo; exigir ≥3:1 entre guía y entidad real.
- Velo con texto de tono medio sobre entidad pálida + scanline puede necesitar 0.92 (Tetris retro).
- El selector del player sale tras el último stat (Lines en Tetris) solo con `skins: true` en GAME_META; no tocar GamePlayer.
- Fondos de zona ≤ L 0.0109: un azul "reconocible" no cabe; usar tintes casi negros.
- Pares < 3:1 entre entidades se justifican por forma; clasico nunca cambia (incumplimientos heredados a Risks).
- Juegos con sprites: neon/retro con formas en las mismas cajas + caché offscreen si hay glow (Arkanoid). Si el sprite ES la identidad (frutas de Snake): neon = original + halo, retro = silueta `source-in`.
- Batching: entidades repetidas del mismo color en un solo path (cuerpo de Snake, tortugas de Frogger) para que el glow cueste una sombra.
- Contraste: calculo las ratios con SQL de solo lectura vía mcp__supabase__execute_sql (no hay Bash); CTE con CASE de linealización, sin crear funciones.

**Why:** coherencia visual y de contrato entre las specs de skins.
**How to apply:** leer antes de diseñar el siguiente juego.
