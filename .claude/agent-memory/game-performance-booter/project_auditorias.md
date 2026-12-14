---
name: project-auditorias
description: Resultados de auditorías de rendimiento por juego (cifras clave, bugs corregidos, hallazgos compartidos) para coherencia entre juegos
metadata:
  type: project
---

Equipo de medición habitual: Chrome 158 con ventana, Windows 11, monitor ≈165 Hz (frame ideal 6,06 ms), dpr 1.

## asteroides — 2026-12-14 — Optimizado (solo bug B3)
- No se reproduce: draw p95 0,2 ms a 1× en las 3 skins, ≤1,1 ms a 4×. Frame p95 12,2 ms con contención (4 instancias en paralelo), 6,1–6,2 ms sin ella.
- C1 (applyGlow por entidad) y C2 (drawScanlines) presentes pero muy lejos del umbral.
- B3 corregido: `Ship.update` aplicaba `DRAG=0.987` por frame → a 165 Hz vel. máx ≈120 px/s vs 329 a 60 Hz. Fix: `DRAG ** (dt*60)` en entities.ts.
- Pendiente cosmético: parpadeo de llama `Math.random()>0.35` por frame (no corregido).

**Why:** buscar el mismo patrón "constante por frame sin dt" (drag, fricción, lerp) en otros motores: es el bug B3 típico de ports de código 60 Hz.
**How to apply:** en cada auditoría grep de multiplicaciones `*= 0.9x` o lerps sin dt en update(); corregir con `k ** (dt*60)` (idéntico a 60 Hz).

## Hallazgos compartidos (no corregibles por el agente)
- R1 (GameCanvas sin memo, events nuevo por render) y CSS global: medidos sin efecto en frogger y asteroides.
- drawScanlines (lib/game-skins.ts) 200 fillRect: retro−clasico ≈0 ms en frogger y asteroides; si algún juego pasa C2, proponer fix en el helper compartido.
