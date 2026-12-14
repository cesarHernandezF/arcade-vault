import type { CreateEngine, EngineOptions, GameEngine, GameEvents } from "@/lib/game-engine";
import { DEFAULT_SKIN, drawScanlines, isSkinId, type SkinId } from "@/lib/game-skins";
import { checkGoal, checkRoadCollision, getSupport, isRiverRow } from "./collisions";
import {
  CANVAS_H,
  CANVAS_W,
  CELL,
  COLS,
  GAME_OVER_TEXT,
  GOAL_COUNT,
  GOAL_STARTS,
  GOAL_WIDTH,
  HUD_FONT,
  HUD_H,
  HUD_PAD,
  INITIAL_LIVES,
  JUMP_MS,
  MAP_H,
  MAP_W,
  MAP_X,
  MAP_Y,
  MAX_DT,
  OVERLAY_HINT_FONT,
  OVERLAY_SCORE_FONT,
  OVERLAY_TITLE_FONT,
  POINTS_GOAL,
  POINTS_PER_ROW,
  POINTS_ROUND,
  POINTS_TIME_BONUS,
  READY_FONT,
  READY_TEXT,
  RESTART_HINT,
  ROWS,
  ROW_GOALS,
  ROW_ROAD_BOT,
  ROW_ROAD_TOP,
  ROW_START,
  START_COL,
  TIMER_BASE_S,
  TIMER_MIN_S,
  TIMER_STEP_S,
  TURTLE_SUBMERGED_MS,
  TURTLE_VISIBLE_MS,
} from "./constants";
import type { Direction, Entity, Frog, Lane } from "./entities";
import { buildLanes, isTurtleSubmerged } from "./levels";
import { FROGGER_SKINS, type FroggerSkin } from "./skins";
type State = "ready" | "playing" | "gameover";
const GAME_KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "Enter"];
const IGNORED_TARGETS = ["INPUT", "TEXTAREA", "BUTTON", "SELECT"];
const KEY_TO_DIR: Record<string, Direction> = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
};
const VECTORS: Record<Direction, { col: number; row: number }> = {
  up: { col: 0, row: -1 },
  down: { col: 0, row: 1 },
  left: { col: -1, row: 0 },
  right: { col: 1, row: 0 },
};
const TURTLE_PERIOD_MS = TURTLE_VISIBLE_MS + TURTLE_SUBMERGED_MS;
export const createEngine: CreateEngine = (
  canvas: HTMLCanvasElement,
  events: GameEvents,
  options?: EngineOptions,
): GameEngine => {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo obtener el contexto 2D del canvas");
  const c: CanvasRenderingContext2D = ctx;
  let skin: FroggerSkin = FROGGER_SKINS[isSkinId(options?.skin) ? options.skin : DEFAULT_SKIN];
  // ── Estado (vive en el closure) ────────────────────────────────────────────
  let lanes: Lane[] = [];
  let frog: Frog = newFrog();
  let facing: Direction = "up";
  let pendingDir: Direction | null = null;
  let goals: boolean[] = [];
  let maxRow = ROW_START; // fila más alta alcanzada en la ronda (para los +10 por fila)
  let score = 0;
  let lives = INITIAL_LIVES;
  let level = 1;
  let timeLeft = 0; // segundos
  let state: State = "ready";
  let paused = false;
  let destroyed = false;
  let rafId: number | null = null;
  let lastTime: number | null = null;
  let perfLastTs: number | null = null; // PERF-TEMP
  function newFrog(): Frog {
    return {
      col: START_COL,
      row: ROW_START,
      animating: false,
      animT: 0,
      targetCol: START_COL,
      targetRow: ROW_START,
    };
  }
  function roundSeconds(lv: number) {
    return Math.max(TIMER_MIN_S, TIMER_BASE_S - (lv - 1) * TIMER_STEP_S);
  }
  // ── Emisión de eventos (solo cuando el valor cambia) ───────────────────────
  function setScore(v: number) {
    if (v === score) return;
    score = v;
    events.onScore(score);
  }
  function setLevel(v: number) {
    if (v === level) return;
    level = v;
    events.onLevel(level);
  }
  // ── Lógica ─────────────────────────────────────────────────────────────────
  function resetFrog() {
    frog = newFrog();
    facing = "up";
    pendingDir = null;
    maxRow = ROW_START;
    timeLeft = roundSeconds(level);
  }
  // Estado inicial: se emite de forma incondicional (React ya pudo reiniciar su estado).
  function initGame() {
    score = 0;
    lives = INITIAL_LIVES;
    level = 1;
    goals = Array.from({ length: GOAL_COUNT }, () => false);
    lanes = buildLanes(level);
    state = "ready";
    resetFrog();
    events.onScore(score);
    events.onLives(lives);
    events.onLevel(level);
  }
  function restartFromCanvas() {
    events.onRestart();
    initGame();
  }
  function endGame() {
    if (state === "gameover") return;
    state = "gameover";
    pendingDir = null;
    if (lives !== 0) {
      lives = 0;
      events.onLives(0);
    }
    events.onGameOver(score);
  }
  // Muerte: resta una vida; con 0 termina la partida, si no la rana vuelve a la salida.
  function killFrog() {
    lives--;
    events.onLives(lives);
    if (lives <= 0) {
      lives = 0;
      state = "gameover";
      pendingDir = null;
      events.onGameOver(score);
      return;
    }
    resetFrog();
  }
  // Ronda completada: nivel +1, carriles más rápidos, bocas vacías, rana y tiempo reiniciados.
  function completeRound() {
    setScore(score + POINTS_ROUND);
    setLevel(level + 1);
    lanes = buildLanes(level);
    goals = goals.map(() => false);
    resetFrog();
  }
  function moveLanes(dt: number) {
    for (const lane of lanes) {
      const delta = (lane.speed * lane.dir * dt) / 1000;
      for (const e of lane.entities) {
        e.col += delta;
        if (lane.dir === 1 && e.col >= COLS) e.col -= lane.loop;
        else if (lane.dir === -1 && e.col + e.width <= 0) e.col += lane.loop;
        if (e.type === "turtle" && e.cycleMs !== undefined) {
          e.cycleMs = (e.cycleMs + dt) % TURTLE_PERIOD_MS;
          e.submerged = isTurtleSubmerged(e.cycleMs);
        }
      }
    }
  }
  // Se ejecuta al aterrizar un salto: puntos por fila, metas y peligros de la celda destino.
  function resolveLanding() {
    if (frog.row < maxRow) {
      setScore(score + (maxRow - frog.row) * POINTS_PER_ROW);
      maxRow = frog.row;
    }
    if (frog.row === ROW_GOALS) {
      const i = checkGoal(frog, goals);
      if (i === -1) {
        killFrog();
        return;
      }
      goals[i] = true;
      setScore(score + POINTS_GOAL + Math.floor(timeLeft) * POINTS_TIME_BONUS);
      if (goals.every(Boolean)) completeRound();
      else resetFrog();
    }
  }
  // Peligros continuos con la rana quieta: vehículos, agua, tortuga sumergida o salir del mapa.
  function checkHazards(dt: number): boolean {
    if (checkRoadCollision(frog, lanes)) return true;
    if (isRiverRow(frog.row)) {
      const support = getSupport(frog, lanes);
      if (!support) return true;
      const lane = lanes.find((l) => l.row === frog.row);
      if (lane) frog.col += (lane.speed * lane.dir * dt) / 1000; // viaja con el apoyo
      const center = frog.col + 0.5;
      if (center < 0 || center > COLS) return true;
    }
    return false;
  }
  function startJump(dir: Direction) {
    const v = VECTORS[dir];
    facing = dir;
    // Sobre un tronco la rana tiene columna fraccionaria: el salto se ajusta a la celda más cercana
    const targetCol = Math.round(frog.col) + v.col;
    const targetRow = frog.row + v.row;
    if (targetCol < 0 || targetCol >= COLS || targetRow < 0 || targetRow >= ROWS) return;
    frog.animating = true;
    frog.animT = 0;
    frog.targetCol = targetCol;
    frog.targetRow = targetRow;
  }
  function update(dt: number) {
    if (state !== "playing") return;
    moveLanes(dt);
    timeLeft -= dt / 1000;
    if (timeLeft <= 0) {
      timeLeft = 0;
      killFrog();
      return;
    }
    if (frog.animating) {
      frog.animT += dt;
      if (frog.animT >= JUMP_MS) {
        frog.col = frog.targetCol;
        frog.row = frog.targetRow;
        frog.animating = false;
        frog.animT = 0;
        resolveLanding();
        if (state !== "playing") return;
        if (checkRoadCollision(frog, lanes)) killFrog();
        else if (isRiverRow(frog.row) && !getSupport(frog, lanes)) killFrog();
      }
      return;
    }
    if (checkHazards(dt)) {
      killFrog();
      return;
    }
    if (pendingDir) {
      const dir = pendingDir;
      pendingDir = null;
      startJump(dir);
    }
  }
  // ── Input ──────────────────────────────────────────────────────────────────
  const onKeyDown = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (t && IGNORED_TARGETS.includes(t.tagName)) return;
    if (GAME_KEYS.includes(e.code)) e.preventDefault();
    if (paused || destroyed) return;
    if (state === "gameover") {
      if (e.code === "Enter" && !e.repeat) restartFromCanvas();
      return;
    }
    const dir = KEY_TO_DIR[e.code];
    if (!dir || e.repeat) return;
    if (state === "ready") state = "playing";
    pendingDir = dir;
  };
  // ── Dibujo ─────────────────────────────────────────────────────────────────
  // Ejecuta un dibujo con halo (solo si la skin tiene glow), aislado con save()/restore()
  function withGlow(color: string, fn: () => void) {
    c.save();
    if (skin.effects.glow > 0) {
      c.shadowColor = color;
      c.shadowBlur = skin.effects.glow;
    }
    fn();
    c.restore();
  }
  function drawZones() {
    for (let row = 0; row < ROWS; row++) {
      let color = skin.safe;
      if (row >= 1 && row <= 6) color = skin.river;
      else if (row >= ROW_ROAD_TOP && row <= ROW_ROAD_BOT) color = skin.road;
      c.fillStyle = color;
      c.fillRect(0, row * CELL, MAP_W, CELL);
    }
    // Marcas discontinuas entre carriles de carretera
    c.strokeStyle = skin.laneMark;
    c.lineWidth = 2;
    c.setLineDash([16, 16]);
    for (let row = ROW_ROAD_TOP + 1; row <= ROW_ROAD_BOT; row++) {
      c.beginPath();
      c.moveTo(0, row * CELL);
      c.lineTo(MAP_W, row * CELL);
      c.stroke();
    }
    c.setLineDash([]);
  }
  function drawGoals() {
    for (let i = 0; i < GOAL_COUNT; i++) {
      const x = GOAL_STARTS[i] * CELL;
      const w = GOAL_WIDTH * CELL;
      c.fillStyle = skin.goalBg;
      c.fillRect(x + 2, 2, w - 4, CELL - 4);
      withGlow(skin.accent, () => {
        c.strokeStyle = skin.accent;
        c.lineWidth = 2;
        c.strokeRect(x + 2, 2, w - 4, CELL - 4);
      });
      if (goals[i]) drawFrogShape(x + CELL, CELL / 2, "up", false, 0.8);
    }
  }
  function drawEntity(e: Entity, lane: Lane) {
    const x = e.col * CELL;
    const y = lane.row * CELL;
    const w = e.width * CELL;
    if (e.type === "car") {
      const color = skin.cars[lane.row % skin.cars.length];
      withGlow(color, () => {
        c.fillStyle = color;
        c.beginPath();
        c.roundRect(x + 3, y + 7, w - 6, CELL - 14, 6);
        c.fill();
      });
      c.fillStyle = skin.windshield;
      const wx = lane.dir === 1 ? x + w - 16 : x + 8;
      c.fillRect(wx, y + 11, 8, CELL - 22);
      drawWheels(x, y, w);
    } else if (e.type === "truck") {
      const cabW = CELL - 4;
      const bodyX = lane.dir === 1 ? x + 3 : x + cabW;
      withGlow(skin.truckBody, () => {
        c.fillStyle = skin.truckBody;
        c.fillRect(bodyX, y + 6, w - cabW - 3, CELL - 12);
      });
      withGlow(skin.truckCab, () => {
        c.fillStyle = skin.truckCab;
        c.fillRect(lane.dir === 1 ? x + w - cabW : x + 3, y + 8, cabW - 3, CELL - 16);
      });
      drawWheels(x, y, w);
    } else if (e.type === "log") {
      withGlow(skin.logLine, () => {
        c.fillStyle = skin.log;
        c.beginPath();
        c.roundRect(x + 1, y + 6, w - 2, CELL - 12, 8);
        c.fill();
      });
      c.strokeStyle = skin.logLine;
      c.lineWidth = 2;
      for (let k = 1; k < e.width * 2; k++) {
        const lx = x + (k * CELL) / 2;
        c.beginPath();
        c.moveTo(lx, y + 10);
        c.lineTo(lx - 4, y + CELL - 10);
        c.stroke();
      }
    } else {
      // Grupo de tortugas: un solo path (un fill y un stroke), para que el glow cueste una sombra
      const cy = y + CELL / 2;
      const cx = (k: number) => x + k * CELL + CELL / 2;
      if (e.submerged) {
        c.strokeStyle = skin.turtleSubmerged;
        c.lineWidth = 2;
        c.setLineDash([4, 4]);
        c.beginPath();
        for (let k = 0; k < e.width; k++) {
          c.moveTo(cx(k) + 15, cy);
          c.arc(cx(k), cy, 15, 0, Math.PI * 2);
        }
        c.stroke();
        c.setLineDash([]);
      } else {
        withGlow(skin.turtleShell, () => {
          c.fillStyle = skin.turtle;
          c.beginPath();
          for (let k = 0; k < e.width; k++) {
            c.moveTo(cx(k) + 15, cy);
            c.arc(cx(k), cy, 15, 0, Math.PI * 2);
          }
          c.fill();
        });
        c.strokeStyle = skin.turtleShell; // escamas
        c.lineWidth = 2;
        c.beginPath();
        for (let k = 0; k < e.width; k++) {
          c.moveTo(cx(k) + 8, cy);
          c.arc(cx(k), cy, 8, 0, Math.PI * 2);
          c.moveTo(cx(k) - 15, cy);
          c.lineTo(cx(k) + 15, cy);
          c.moveTo(cx(k), cy - 15);
          c.lineTo(cx(k), cy + 15);
        }
        c.stroke();
      }
    }
  }
  function drawWheels(x: number, y: number, w: number) {
    c.fillStyle = skin.wheel;
    for (const wx of [x + 10, x + w - 10]) {
      c.beginPath();
      c.arc(wx, y + 8, 4, 0, Math.PI * 2);
      c.arc(wx, y + CELL - 8, 4, 0, Math.PI * 2);
      c.fill();
    }
  }
  // Rana centrada en (cx, cy) en píxeles del mapa
  function drawFrogShape(cx: number, cy: number, dir: Direction, jumping: boolean, scale = 1) {
    c.save();
    c.translate(cx, cy);
    c.scale(scale, scale);
    c.rotate(
      dir === "up" ? 0 : dir === "right" ? Math.PI / 2 : dir === "down" ? Math.PI : -Math.PI / 2,
    );
    // Cuerpo y patas con halo; los ojos van aparte, sin él
    withGlow(skin.fg, () => {
      c.fillStyle = skin.fg;
      if (jumping) {
        // Patas extendidas durante el salto
        for (const [lx, ly] of [
          [-13, -9],
          [13, -9],
          [-13, 11],
          [13, 11],
        ]) {
          c.beginPath();
          c.ellipse(lx, ly, 6, 3.5, 0, 0, Math.PI * 2);
          c.fill();
        }
      }
      c.beginPath();
      c.ellipse(0, 0, 12, 14, 0, 0, Math.PI * 2); // cuerpo (24 × 28 mirando hacia arriba)
      c.fill();
    });
    for (const ex of [-6, 6]) {
      c.fillStyle = skin.eyeWhite;
      c.beginPath();
      c.arc(ex, -9, 4, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = skin.pupil;
      c.beginPath();
      c.arc(ex, -10, 2, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }
  function drawFrog() {
    let col = frog.col;
    let row = frog.row;
    if (frog.animating) {
      const t = Math.min(1, frog.animT / JUMP_MS);
      col += (frog.targetCol - col) * t;
      row += (frog.targetRow - row) * t;
    }
    drawFrogShape(col * CELL + CELL / 2, row * CELL + CELL / 2, facing, frog.animating);
  }
  function drawHud() {
    c.fillStyle = skin.bg;
    c.fillRect(0, 0, CANVAS_W, HUD_H);
    c.fillStyle = skin.hud;
    c.font = HUD_FONT;
    c.textBaseline = "middle";
    c.textAlign = "left";
    c.fillText(`Score: ${score}`, HUD_PAD, 16);
    c.textAlign = "center";
    c.fillText(`Nivel: ${level}`, CANVAS_W / 2, 16);
    // Vidas: un círculo por vida, arriba a la derecha
    c.fillStyle = skin.fg;
    for (let i = 0; i < lives; i++) {
      c.beginPath();
      c.arc(CANVAS_W - HUD_PAD - 8 - i * 22, 16, 8, 0, Math.PI * 2);
      c.fill();
    }
    // Barra de tiempo: la longitud es la codificación principal; el color avisa (fg → warn → danger)
    const ratio = Math.max(0, Math.min(1, timeLeft / roundSeconds(level)));
    c.fillStyle = skin.timerTrack;
    c.fillRect(MAP_X, HUD_H - 10, MAP_W, 6);
    c.fillStyle = ratio > 0.5 ? skin.fg : ratio > 0.25 ? skin.timerWarn : skin.danger;
    c.fillRect(MAP_X, HUD_H - 10, MAP_W * ratio, 6);
  }
  function drawCenteredText(text: string, font: string, color: string, y: number) {
    c.font = font;
    c.fillStyle = color;
    c.fillText(text, CANVAS_W / 2, y);
  }
  function draw() {
    c.globalAlpha = 1;
    c.fillStyle = skin.bg;
    c.fillRect(0, 0, CANVAS_W, CANVAS_H);
    c.save();
    c.translate(MAP_X, MAP_Y);
    c.beginPath();
    c.rect(0, 0, MAP_W, MAP_H);
    c.clip(); // las entidades entran y salen por los bordes del mapa
    drawZones();
    drawGoals();
    for (const lane of lanes) for (const e of lane.entities) drawEntity(e, lane);
    drawFrog();
    c.restore();
    drawHud();
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (state === "ready") {
      c.fillStyle = skin.overlay;
      c.fillRect(0, CANVAS_H / 2 - 30, CANVAS_W, 60);
      drawCenteredText(READY_TEXT, READY_FONT, skin.hud, CANVAS_H / 2);
    }
    if (state === "gameover") {
      c.fillStyle = skin.overlay;
      c.fillRect(0, 0, CANVAS_W, CANVAS_H);
      withGlow(skin.danger, () =>
        drawCenteredText(GAME_OVER_TEXT, OVERLAY_TITLE_FONT, skin.title, CANVAS_H / 2 - 20),
      );
      drawCenteredText(`PUNTAJE: ${score}`, OVERLAY_SCORE_FONT, skin.hud, CANVAS_H / 2 + 40);
      drawCenteredText(RESTART_HINT, OVERLAY_HINT_FONT, skin.hudDim, CANVAS_H / 2 + 72);
    }
    if (skin.effects.scanlines) drawScanlines(c, CANVAS_W, CANVAS_H);
  }
  // ── Bucle principal ────────────────────────────────────────────────────────
  function loop(ts: number) {
    rafId = null;
    if (destroyed || paused) return;
    const dt = lastTime === null ? 0 : Math.min(ts - lastTime, MAX_DT);
    lastTime = ts;
    const perf = (window as unknown as { __perf?: { frames: number[]; draws: number[] } }).__perf; // PERF-TEMP
    if (perf && perfLastTs !== null) perf.frames.push(ts - perfLastTs); // PERF-TEMP
    perfLastTs = ts; // PERF-TEMP
    update(dt);
    const perfT0 = perf ? performance.now() : 0; // PERF-TEMP
    draw(); // también dibuja el último frame con el overlay al terminar
    if (perf) perf.draws.push(performance.now() - perfT0); // PERF-TEMP
    // update() puede haber disparado callbacks que pausan o destruyen el motor
    if (!destroyed && !paused) rafId = requestAnimationFrame(loop);
  }
  function startLoop() {
    if (rafId !== null || destroyed) return;
    lastTime = null;
    perfLastTs = null; // PERF-TEMP
    rafId = requestAnimationFrame(loop);
  }
  function stopLoop() {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
  }
  // ── Arranque ───────────────────────────────────────────────────────────────
  document.addEventListener("keydown", onKeyDown);
  initGame();
  draw();
  startLoop();
  // ── API pública ────────────────────────────────────────────────────────────
  return {
    pause() {
      if (paused || destroyed) return;
      paused = true;
      pendingDir = null;
      stopLoop();
    },
    resume() {
      if (!paused || destroyed) return;
      paused = false;
      startLoop(); // reinicia lastTime: sin salto de dt
    },
    restart() {
      if (destroyed) return;
      initGame();
      if (paused) draw();
    },
    endGame() {
      if (destroyed) return;
      endGame();
      if (paused) draw();
    },
    setSkin(id: SkinId) {
      if (destroyed || !isSkinId(id)) return;
      skin = FROGGER_SKINS[id];
      // Con el bucle en marcha el siguiente frame ya usa la skin nueva
      if (paused) draw();
    },
    destroy() {
      destroyed = true;
      stopLoop();
      document.removeEventListener("keydown", onKeyDown);
    },
  };
};
