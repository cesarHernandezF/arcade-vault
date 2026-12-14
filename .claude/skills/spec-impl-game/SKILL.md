---
name: spec-impl-game
description: Implementa la spec aprobada de un juego siguiendo exactamente /spec-impl y, cuando los criterios de aceptación pasan, lanza en secuencia (nunca en paralelo) el subagente skin-designer y después mobile-porter (jugar-<id>).
disable-model-invocation: true
argument-hint: <NN-spec-name | ruta de la spec del juego>
allowed-tools: Read, Glob, Grep, Edit, Write, Agent, AskUserQuestion, Bash(git status:*), Bash(git branch:*), Bash(git checkout:*), Bash(git log:*), Bash(git diff:*), Bash(git stash:*), Bash(cat:*), Bash(ls:*), Bash(date:*), Bash(curl:*), Bash(npm run dev:*), Bash(npm run lint:*), Bash(npm run build:*)
---

# /spec-impl-game — Implementa un juego y encadena skins + móvil

## Contexto de sesión

Estado del repositorio:
!`git status --short`

Rama actual:
!`git branch --show-current`

Specs disponibles (incluye subcarpetas):
!`ls -R specs/ 2>/dev/null || echo "La carpeta specs/ no existe"`

Configuración de creación de rama:
!`cat specs/.spec-config.yml 2>/dev/null || echo "AutoCreateBranch: true (default, sin archivo de configuración)"`

Fecha de hoy (úsala en los prompts a los subagentes, nunca la adivines):
!`date +%F`

Motores registrados hoy:
!`cat lib/games/registry.ts`

---

## Instrucciones

Este comando = `/spec-impl` + dos subagentes en cadena. Sigue las fases **en orden estricto**; no avances si la anterior no terminó bien. Responde siempre en español.

`/spec-impl` tiene `disable-model-invocation`, así que **no se puede invocar con la herramienta Skill**. En su lugar, lee el archivo y síguelo: así este comando hereda cualquier cambio futuro de `/spec-impl`.

### Fases 1–4 — Idéntico a `/spec-impl`

1. Lee `.claude/skills/spec-impl/SKILL.md` con Read.
2. Ejecuta sus **Fases 1–4 exactamente como están escritas** (identificar la spec, validar que el estado signifique "Aprobado", rama `spec-NN-slug` con comprobación del working tree y `AutoCreateBranch`, resumen de la spec, implementación paso a paso con pausas, nunca commit automático, ambigüedades al usuario). El `$ARGUMENTS` de este comando es el argumento de `/spec-impl`. El contexto de sesión de arriba sustituye al de ese archivo (sus líneas `!` no se inyectan al leerlo).
3. Diferencias respecto a `/spec-impl`:
   - En la Fase 1, busca la spec también en **subcarpetas** de `specs/` (p. ej. `specs/frogger/01-frogger-core.md`), no solo en la raíz.
   - Cuando termines el último paso del plan, **no uses** el mensaje de cierre de `/spec-impl` ("verify the acceptance criteria…"): continúa con la Fase 5.
4. Si la Fase 2 rechaza la spec (no está Aprobada), muestra el mensaje estándar de error y **termina aquí**: ni rama, ni código, ni subagentes.

### Fase 5 — Verificar los criterios de aceptación

1. Recorre la checklist de criterios de aceptación de la spec **uno a uno**. Usa `npm run lint`, `npm run build` y, cuando el criterio sea visual o de comportamiento, Playwright (capturas en `.playwright-screenshots/`).
2. Muestra el resultado como lista ✓ / ✗ con la evidencia de cada uno.
3. Si **alguno falla**: detente, explica qué falla y qué propones. **No lances ningún subagente.** Espera al usuario.
4. Si **todos pasan**: pregunta al usuario si pasas el estado de la spec a `Implementado` y, solo con su confirmación, edítalo. Después continúa.

### Fase 6 — Identificar el juego

1. Saca el `id` del juego de la spec (campo `id` de la fila `games` / sección de identidad).
2. Confirma que ese `id` está en `GAME_ENGINES` de `lib/games/registry.ts` (ya lo tienes en el contexto de sesión). `skin-designer` y `mobile-porter` lo exigen.
3. Si no está registrado, detente y avisa: no lances subagentes.

### Fase 7 — `skin-designer` (primero)

Lanza **un único** `Agent` con `subagent_type: "skin-designer"` en primer plano y este prompt:

```
Usa skin-designer para <id>. Fecha de hoy: <YYYY-MM-DD>.
```

- Espera a que **termine** y lee su resultado. No lances nada más mientras tanto.
- Resume en pocas líneas: spec escrita (ruta), paletas, ratios mínimas y dudas de `Risks`.
- Si el agente falla o se detiene (p. ej. el juego ya estaba `En spec`), cuéntalo y pregunta al usuario si continúa con `mobile-porter`.

### Fase 8 — Servidor de desarrollo

`mobile-porter` necesita `http://localhost:3000` y **no lo arranca**.

1. Comprueba: `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000`.
2. Si no responde (código distinto de 2xx/3xx): ejecuta `npm run dev` con `run_in_background: true` y reintenta el `curl` cada pocos segundos hasta que responda (tope ≈ 60 s). Si no responde en ese tiempo, avisa al usuario y detente.
3. Recuerda si fuiste tú quien lo arrancó (para decirlo en el cierre). Solo detén el proceso si lo arrancaste tú y el usuario lo pide.

### Fase 9 — `mobile-porter` (después)

Solo cuando la Fase 7 haya devuelto su resultado y la Fase 8 haya pasado, lanza **un único** `Agent` con `subagent_type: "mobile-porter"` en primer plano:

```
Usa mobile-porter para jugar-<id>. Fecha de hoy: <YYYY-MM-DD>.
```

- Espera su resultado y resúmelo: problemas principales con su medida, capturas generadas, spec escrita (o `OK` si no hubo problemas).

### Cierre

Resume en español:

- Spec implementada y rama activa (sin commit: lo decide el usuario).
- Specs generadas en `Borrador`: `specs/skins/…` y `specs/mobile/…` (rutas reales), y filas actualizadas en `references/game-with-themes.md` y `references/mobile-status.md`.
- Si arrancaste `npm run dev`, dilo.
- Siguiente paso para el usuario: revisar las specs, pasarlas a `Aprobado`, moverlas a `specs/` con su numeración y ejecutar `/spec-impl` (primero el sistema de skins si estaba pendiente).

## Reglas duras

- **Secuencial, nunca en paralelo:** un solo `Agent` por mensaje; `mobile-porter` solo después de recibir el resultado de `skin-designer`.
- No lances subagentes si la spec no estaba Aprobada, si algún criterio de aceptación falló o si el `id` no está registrado.
- Nunca hagas commit automático (regla heredada de `/spec-impl`).
- No reabras ni apruebes lo que escriban los subagentes: sus specs quedan en `Borrador`.
- No implementes tú las specs de skins ni de móvil.
