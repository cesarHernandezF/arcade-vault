# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Arcade Vault: a platform to play games online and compete for the highest score (README is in Spanish). Next.js app with a game library, an in-browser canvas player, per-game leaderboards and a global Hall of Fame, backed by Supabase. Four games are implemented: Asteroides, Tetris, Arkanoid and Snake.

The project follows Spec Driven Design, based on `/spec` and `/spec-impl`, using the skills from https://github.com/Klerith/fernando-skills (installed with `npx skills@latest add Klerith/fernando-skills`; pinned in `skills-lock.json`). Prefer writing/consulting a spec in `specs/` before implementing features. Each spec has a `Status` (`Borrador` → `Aprobado` → `Implementado`); `/spec-impl` only runs on approved specs.

## Commands

```bash
npm run dev      # dev server (http://localhost:3000)
npm run build    # production build
npm start        # serve production build
npm run lint     # eslint (flat config in eslint.config.mjs; no path arg = whole project)
npm run format   # prettier --write .
```

There is no test runner configured.

## Stack and conventions

- Next.js 16.4.6 (App Router, `app/` directory), React 19.3, TypeScript (strict), Tailwind CSS v4 via `@tailwindcss/turbopack` (no `postcss.config`; theme tokens are declared in `app/globals.css` with `@theme inline`).
- Supabase (`@supabase/ssr`, `@supabase/supabase-js`) for data; Resend for the contact form.
- Path alias `@/*` maps to the repo root.
- Prettier config in `.prettierrc.json` (double quotes, semicolons, trailing commas, `printWidth` 100).
- **This Next.js version has breaking changes from what you may know** (see `AGENTS.md`). Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (`01-app`, `02-pages`, `03-architecture`, `04-community`) and heed deprecation notices.
- `AGENTS.md` is auto-written by `next dev`; commit it rather than removing it.
- UI copy is in Spanish; the visual style is neon arcade (tokens `--cyan`, `--magenta`, `--yellow`, `--green`, `--gold/silver/bronze`, pixel + mono fonts in `app/globals.css`).

## Environment variables

Copy `.env.template` to `.env.local` (never commit it):

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: Supabase connection (inlined at build time; restart `npm run dev` after changing them). Never put the `service_role` key here.
- `SUPABASE_DB_PASSWORD`: database password (local use only).
- `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`: contact form (server only, never `NEXT_PUBLIC_`).

## Architecture

### Routes (`app/`)

| Route                | Purpose                                                                                 |
| -------------------- | --------------------------------------------------------------------------------------- |
| `/`                  | Home / landing                                                                          |
| `/biblioteca`        | Game library (async fetch of games from Supabase) see `references\implemented-games.md` |
| `/juegos/[id]`       | Game detail page + leaderboard                                                          |
| `/juegos/[id]/jugar` | Player (`GamePlayer` + `GameCanvas`); `actions.ts` has the `saveScore` server action    |
| `/salon`             | Hall of Fame (global top scores)                                                        |
| `/acerca`            | About + contact form (`actions.ts` sends the email via Resend)                          |
| `/acceso`            | Sign-in / sign-up form (client-side session only for now)                               |

### Data layer (Supabase)

- Tables: `games` and `scores`; view `games_with_stats` (adds `best` and `entries`). Types live in `lib/supabase/database.types.ts`.
- Clients: `lib/supabase/client.ts` (browser) and `lib/supabase/server.ts` (Server Components / Server Actions).
- `lib/games-db.ts` (`getGames`, `getGame`) and `lib/scores.ts` (`getTopScores`, `getTopScoresGlobal`) are server-only. Leaderboard order: score desc, ties won by whoever got there first.
- `saveScore` validates on the server (name 1–10 chars, non-negative integer score, game must exist). `user_id` is `null` for now: there is no real auth yet; the session (`lib/session.tsx`) lives in `localStorage` read through `useSyncExternalStore`.
- Supabase MCP server is configured in `.mcp.json` (use it for schema inspection and migrations).

### Game engine contract

Every game is an isolated TypeScript module under `lib/games/<id>/` (typically `constants.ts`, `engine.ts`, plus `entities.ts`, `sprites.ts`, `levels.ts` or `board.ts` as needed) that draws on an **800×600 canvas**.

- `lib/game-engine.ts` defines the contract: `createEngine(canvas, events) => GameEngine`. The engine emits `onScore`, `onLives`, `onLevel`, `onGameOver`, `onRestart` (and `onLines`, Tetris only) and exposes `pause`, `resume`, `restart`, `endGame`, `destroy` (must cancel `requestAnimationFrame` and remove every listener).
- `lib/games/registry.ts` maps a game id to its lazily imported engine (`GAME_ENGINES`) and holds per-game HUD metadata (`GAME_META`: `initialLives`, `lines`; default is 3 lives, no lines). Ids not in the registry fall back to the simulated player.
- Sprites and sounds go in `public/games/<id>/` (e.g. `arkanoid/`, `snake/`); load `Image`s inside `createEngine`.
- Each game also needs a row in the `games` table, a CSS cover (`cover-<id>` in `app/globals.css`) and its spec in `specs/`.

### Implemented games

| Game       | Spec                           | Notes                                                       |
| ---------- | ------------------------------ | ----------------------------------------------------------- |
| Asteroides | `specs/05-asteroides-juego.md` | First engine; defined the engine contract                   |
| Tetris     | `specs/07-tetris-juego.md`     | 1 life, shows LINES stat                                    |
| Arkanoid   | `specs/08-arkanoid-juego.md`   | Sprite sheet, levels, sound effects                         |
| Snake      | `specs/09-snake-juego.md`      | Built from scratch (no reference code), 1 life, fruit atlas |

Other specs: `01` UI screens MVP, `02` home, `03` about + Resend contact, `04` Supabase connection, `06` games table + leaderboard.

## Reference material

- `references/templates/`: original HTML/JSX design templates for the screens.
- `references/started-games/`: starter code for porting (`02-asteroids`, `03-tetris`, `04-arkanoid`).
- `references/source-assets/`: raw assets for from-scratch games (e.g. `snake-assets`).
- `references/game-suggestions-todo.md`: To Do de juegos sugeridos por el subagente `game-planner` (lo mantiene el agente).
- `references/game-with-themes.md`: estado de skins (`clasico`, `neon`, `retro`) por juego y del sistema base (lo mantiene el subagente `skin-designer`).
- `references/mobile-status.md`: estado de la adaptación móvil por área del sitio (lo mantiene el subagente `mobile-porter`).
- `references/performance-status.md`: estado de rendimiento por juego, con su informe `references/performance-<id>.md` (lo mantiene el subagente `game-performance-booter`).
- `demos/`: standalone demo components.

## Skills and tooling

Project skills live in `.claude/skills/` (copies of `spec` and `spec-impl` also in `.agents/skills/`):

- `/spec <description>`: designs a spec section by section, asking clarifying questions first. Writes to `specs/`.
- `/spec-impl <spec>`: implements an **approved** spec.
- `/spec-impl-game <spec>`: igual que `/spec-impl` (lee y sigue su `SKILL.md`, también busca en subcarpetas de `specs/`) y, cuando los criterios de aceptación pasan, lanza **en secuencia** `skin-designer <id>` y luego `mobile-porter jugar-<id>` (arranca `npm run dev` en segundo plano si `localhost:3000` no responde). Sus specs quedan en `Borrador`.
- `/add-game <references/started-games folder or description>`: writes the spec for porting or creating a game (engine, registry, `games` row, cover, leaderboard). Writes no code; run `/spec-impl` afterwards. Ships `integration-checklist.md`, `porting-guide.md` and `spec-template.md`.
- `/frontend-design`: see below.

### Subagents

Project subagents live in `.claude/agents/`:

- `game-planner` (`.claude/agents/game-planner.md`): plans and decides which new game fits the platform. Use it when you want ideas or to pick the next game to add (e.g. "usa game-planner para sugerir el próximo juego").
  - Returns 3 scored candidates, one recommendation and a ready-to-use `/add-game <description>` line.
  - Has its own versioned memory in `.claude/agent-memory/game-planner/` (what it suggested, what you approved or rejected) so it does not repeat ideas.
  - Logs every suggestion in `references/game-suggestions-todo.md` (sections `Pendientes`, `En spec / Implementados`, `Rechazados`); it keeps that file in sync, so don't reorder it by hand without telling the agent.
  - Only writes that To Do and its own memory. It writes no specs or code and never writes to Supabase (read-only). Suggested flow: `game-planner` → `/add-game` → review spec (`Aprobado`) → `/spec-impl`.

- `game-jam` (`.claude/agents/game-jam.md`): recibe un **tema** (p. ej. "océano") y diseña un juego original, escribiendo 3 specs completas en estado `Borrador` en `specs/game-jam/<game-id>/` (`01-<id>-juego.md` motor y reglas, `02-<id>-integracion.md` registro/migración/Salón, `03-<id>-portada-y-assets.md` portada y arte), con el mismo formato que las specs 07–09.
  - Es independiente de `game-planner`: no lee ni escribe `references/game-suggestions-todo.md`. Su memoria (`memory: project`) evita repetir temas y juegos.
  - Solo escribe en `specs/game-jam/<game-id>/` y en su memoria; Supabase en solo lectura. No decide con el usuario: sus decisiones quedan en `Decisions` y las dudas en `Risks`.
  - Ejemplo generado a mano para el tema "océano": `specs/game-jam/abismo/`. Flujo: `game-jam` → revisar y pasar a `Aprobado` → mover a `specs/` con su numeración → `/spec-impl`.

- `skin-designer` (`.claude/agents/skin-designer.md`): diseña los skins `clasico` (default), `neon` y `retro` de **un solo juego por ejecución** (el que le indiques, p. ej. "usa skin-designer para tetris"), todos con contraste verificable sobre fondo oscuro (≥ 3:1 piezas, ≥ 4.5:1 texto del HUD).
  - Escribe la spec en `specs/skins/NN-skins-<id>.md` (estado `Borrador`) y, la primera vez, la del sistema base `specs/skins/00-skins-sistema.md` (tipo `SkinId`, `createEngine(canvas, events, options?)`, selector en el player con `localStorage`).
  - Lleva el registro en `references/game-with-themes.md` (solo cambia la fila del juego pedido); no sobrescribe juegos ya `En spec` o `Implementado`. Memoria propia (`memory: project`); Supabase en solo lectura; no toca código.
  - Flujo: `skin-designer <id>` → revisar y pasar a `Aprobado` → mover a `specs/` → `/spec-impl` → marcar `Implementado` en `game-with-themes.md`.

- `mobile-porter` (`.claude/agents/mobile-porter.md`): audita en móvil (navegador táctil, vertical y horizontal) **un solo área por ejecución** (`layout`, `home`, `biblioteca`, `ficha`, `salon`, `acceso`, `acerca` o `jugar-<id>`; p. ej. "usa mobile-porter para biblioteca"), usando `specs/14-controles-tactiles-moviles.md` como referencia.
  - Necesita `npm run dev` en marcha; mide con Playwright (360×640, 375×667, 412×915, 667×375): scroll horizontal, objetivos táctiles < 48 px, texto pequeño, inputs < 16 px, consola. Capturas en `.playwright-screenshots/movil-<area>-<ancho>.png`.
  - Escribe la spec en `specs/mobile/NN-mobile-<area>.md` (estado `Borrador`) y lleva el registro en `references/mobile-status.md` (solo cambia la fila pedida; si no hay problemas marca `OK` sin spec). Memoria propia (`memory: project`); Supabase en solo lectura; no toca código.
  - Flujo: `mobile-porter <área>` → revisar y pasar a `Aprobado` → mover a `specs/` → `/spec-impl` → marcar `Implementado` en `mobile-status.md`.

- `game-performance-booter` (`.claude/agents/game-performance-booter.md`): audita y **corrige** el rendimiento (FPS, tirones) de **un solo juego por ejecución** (el id que le indiques, p. ej. "usa game-performance-booter para snake"), con el método de `specs/19-performance-frogger.md`: medir → decidir con umbrales → optimizar solo lo justificado → volver a medir.
  - Revisa una checklist de antipatrones (sombra por entidad, scanlines, capa estática redibujada, fugas en `destroy()`, eventos por frame) y mide con Playwright sobre una build de producción (`next start -p 3100`, nunca el puerto 3000): escenarios `ready`, `playing` y CSS apagado, tres skins, CPU 1× y 4×.
  - Solo modifica `lib/games/<id>/` (y `render-cache.ts` si aplica); `GamePlayer`, `GameCanvas`, el CSS global y `lib/game-skins.ts` los registra como hallazgo compartido para una spec propia. No cambia aspecto ni jugabilidad, no commitea y retira su instrumentación `PERF-TEMP`.
  - Escribe el informe en `references/performance-<id>.md` y lleva el registro en `references/performance-status.md` (solo cambia la fila pedida). Memoria propia (`memory: project`); Supabase no se usa.
  - Flujo: `game-performance-booter <id>` → revisar `git diff` y probar el juego → commitear → si hay hallazgo compartido, `/spec`.

Hook (`.claude/settings.json`): after every `Write|Edit|MultiEdit`, `.claude/hooks/format-and-lint.mjs` runs Prettier and ESLint on the touched file (skips `node_modules`, `.next`, `references`, `.claude`).

Playwright MCP is used for visual checks; save screenshots in `.playwright-screenshots/`.

## Skill

Usa siempre /frontend-design para diseñar la interfaz de usuario.
