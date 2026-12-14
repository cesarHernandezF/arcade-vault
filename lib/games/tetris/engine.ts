import type { CreateEngine, EngineOptions, GameEngine, GameEvents } from "@/lib/game-engine";
import { DEFAULT_SKIN, drawScanlines, isSkinId, type SkinId } from "@/lib/game-skins";
import {
  clearLines,
  collide,
  createBoard,
  dropIntervalForLevel,
  ghostY,
  levelForLines,
  merge,
  randomPiece,
  tryRotate,
  type Board,
  type Piece,
} from "./board";
import {
  BLOCK,
  BOARD_X,
  BOARD_Y,
  COLS,
  H,
  INITIAL_DROP_INTERVAL,
  INITIAL_LIVES,
  LEFT_PANEL_X,
  LINE_SCORES,
  NEXT_BLOCK,
  RIGHT_PANEL_X,
  ROWS,
  W,
} from "./constants";
import { TETRIS_SKINS, type TetrisSkin } from "./skins";
type State = "playing" | "gameover";
interface Cell {
  x: number;
  y: number;
  type: number;
}
const GAME_KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "Enter"];
const IGNORED_TARGETS = ["INPUT", "TEXTAREA", "BUTTON", "SELECT"];
const MAX_DT = 50; // ms
const CONTROLS = ["← →   MOVER", "↑ / X  ROTAR", "↓     BAJAR", "ESPACIO  CAER"];
export const createEngine: CreateEngine = (
  canvas: HTMLCanvasElement,
  events: GameEvents,
  options?: EngineOptions,
): GameEngine => {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo obtener el contexto 2D del canvas");
  const c: CanvasRenderingContext2D = ctx;
  let skin: TetrisSkin = TETRIS_SKINS[isSkinId(options?.skin) ? options.skin : DEFAULT_SKIN];
  // ── Estado (vive en el closure) ────────────────────────────────────────────
  let board: Board = createBoard();
  let current: Piece = randomPiece();
  let next: Piece = randomPiece();
  let score = 0;
  let lines = 0;
  let level = 1;
  let lives = INITIAL_LIVES;
  let dropInterval = INITIAL_DROP_INTERVAL;
  let dropAccum = 0;
  let state: State = "playing";
  let paused = false;
  let destroyed = false;
  let rafId: number | null = null;
  let lastTime: number | null = null;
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
  function setLines(v: number) {
    if (v === lines) return;
    lines = v;
    events.onLines?.(lines);
  }
  // ── Lógica ─────────────────────────────────────────────────────────────────
  function gameOver() {
    if (state === "gameover") return;
    state = "gameover";
    lives = 0;
    events.onLives(0);
    events.onGameOver(score);
  }
  function spawn() {
    current = next;
    next = randomPiece();
    if (collide(board, current.shape, current.x, current.y)) gameOver();
  }
  function lockPiece() {
    merge(board, current);
    const cleared = clearLines(board);
    if (cleared) {
      // La puntuación usa el nivel anterior a las líneas recién limpiadas, como el original.
      setScore(score + (LINE_SCORES[cleared] || 0) * level);
      setLines(lines + cleared);
      setLevel(levelForLines(lines));
      dropInterval = dropIntervalForLevel(level);
    }
    spawn();
  }
  function stepDown() {
    if (!collide(board, current.shape, current.x, current.y + 1)) current.y++;
    else lockPiece();
  }
  function softDrop() {
    if (!collide(board, current.shape, current.x, current.y + 1)) {
      current.y++;
      setScore(score + 1);
    } else {
      lockPiece();
    }
  }
  function hardDrop() {
    const gy = ghostY(board, current);
    setScore(score + (gy - current.y) * 2);
    current.y = gy;
    lockPiece();
  }
  // Estado inicial: se emite de forma incondicional (React ya pudo reiniciar su estado).
  function initGame() {
    board = createBoard();
    score = 0;
    lines = 0;
    level = 1;
    lives = INITIAL_LIVES;
    dropInterval = INITIAL_DROP_INTERVAL;
    dropAccum = 0;
    state = "playing";
    next = randomPiece();
    spawn();
    events.onScore(score);
    events.onLives(lives);
    events.onLevel(level);
    events.onLines?.(lines);
  }
  function restartFromCanvas() {
    events.onRestart();
    initGame();
  }
  function update(dt: number) {
    if (state !== "playing") return;
    dropAccum += dt;
    if (dropAccum >= dropInterval) {
      dropAccum = 0;
      stepDown();
    }
  }
  // ── Input ──────────────────────────────────────────────────────────────────
  const onKeyDown = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (t && IGNORED_TARGETS.includes(t.tagName)) return;
    if (GAME_KEYS.includes(e.code)) e.preventDefault();
    if (paused || destroyed) return;
    if (state === "gameover") {
      if (e.code === "Enter" && !e.repeat) {
        restartFromCanvas();
      }
      return;
    }
    switch (e.code) {
      case "ArrowLeft":
        if (!collide(board, current.shape, current.x - 1, current.y)) current.x--;
        break;
      case "ArrowRight":
        if (!collide(board, current.shape, current.x + 1, current.y)) current.x++;
        break;
      case "ArrowDown":
        softDrop();
        break;
      case "ArrowUp":
      case "KeyX":
        tryRotate(board, current);
        break;
      case "Space":
        hardDrop();
        break;
    }
  };
  // ── Dibujo ─────────────────────────────────────────────────────────────────
  // Agrupa por tipo: un path y un fill por color, y los brillos en un path aparte.
  function drawBlocks(cells: Cell[], size: number, alpha = 1, glow = true) {
    if (!cells.length) return;
    const byType = new Map<number, Cell[]>();
    for (const cell of cells) {
      const group = byType.get(cell.type);
      if (group) group.push(cell);
      else byType.set(cell.type, [cell]);
    }
    c.globalAlpha = alpha;
    for (const [type, group] of byType) {
      c.beginPath();
      for (const { x, y } of group) c.rect(x + 1, y + 1, size - 2, size - 2);
      c.fillStyle = skin.pieces[type - 1];
      if (glow && skin.effects.glow > 0) {
        c.save();
        c.shadowBlur = skin.effects.glow;
        c.shadowColor = skin.pieces[type - 1];
        c.fill();
        c.restore();
      } else {
        c.fill();
      }
    }
    c.beginPath();
    for (const { x, y } of cells) c.rect(x + 1, y + 1, size - 2, 4);
    c.fillStyle = skin.highlight;
    c.fill();
    c.globalAlpha = 1;
  }
  // Celdas ocupadas de una forma, con su origen en píxeles.
  function shapeCells(shape: number[][], x: number, y: number, size: number): Cell[] {
    const cells: Cell[] = [];
    for (let r = 0; r < shape.length; r++)
      for (let col = 0; col < shape[r].length; col++)
        if (shape[r][col]) cells.push({ x: x + col * size, y: y + r * size, type: shape[r][col] });
    return cells;
  }
  function drawBoard() {
    c.fillStyle = skin.boardBg;
    c.fillRect(BOARD_X, BOARD_Y, COLS * BLOCK, ROWS * BLOCK);
    c.strokeStyle = skin.grid;
    c.lineWidth = 0.5;
    for (let col = 1; col < COLS; col++) {
      c.beginPath();
      c.moveTo(BOARD_X + col * BLOCK, BOARD_Y);
      c.lineTo(BOARD_X + col * BLOCK, BOARD_Y + ROWS * BLOCK);
      c.stroke();
    }
    for (let row = 1; row < ROWS; row++) {
      c.beginPath();
      c.moveTo(BOARD_X, BOARD_Y + row * BLOCK);
      c.lineTo(BOARD_X + COLS * BLOCK, BOARD_Y + row * BLOCK);
      c.stroke();
    }
    const fixed: Cell[] = [];
    for (let r = 0; r < ROWS; r++)
      for (let col = 0; col < COLS; col++)
        if (board[r][col])
          fixed.push({ x: BOARD_X + col * BLOCK, y: BOARD_Y + r * BLOCK, type: board[r][col] });
    drawBlocks(fixed, BLOCK);
    const gy = ghostY(board, current);
    drawBlocks(
      shapeCells(current.shape, BOARD_X + current.x * BLOCK, BOARD_Y + gy * BLOCK, BLOCK),
      BLOCK,
      skin.ghostAlpha,
      false,
    );
    drawBlocks(
      shapeCells(current.shape, BOARD_X + current.x * BLOCK, BOARD_Y + current.y * BLOCK, BLOCK),
      BLOCK,
    );
  }
  function drawStat(label: string, value: string, y: number) {
    c.textAlign = "left";
    c.fillStyle = skin.hudDim;
    c.font = "13px monospace";
    c.fillText(label, LEFT_PANEL_X, y);
    c.fillStyle = skin.fg;
    c.font = "bold 28px monospace";
    c.fillText(value, LEFT_PANEL_X, y + 34);
  }
  function drawLeftPanel() {
    drawStat("SCORE", score.toLocaleString("es-ES"), 60);
    drawStat("LINES", String(lines), 160);
    drawStat("LEVEL", String(level), 260);
  }
  function drawRightPanel() {
    const boxX = RIGHT_PANEL_X + 30;
    const boxY = 80;
    c.textAlign = "left";
    c.fillStyle = skin.hudDim;
    c.font = "13px monospace";
    c.fillText("NEXT", RIGHT_PANEL_X, 60);
    c.fillStyle = skin.boardBg;
    c.fillRect(boxX, boxY, 4 * NEXT_BLOCK, 4 * NEXT_BLOCK);
    c.strokeStyle = skin.accent;
    c.lineWidth = 1;
    if (skin.effects.glow > 0) {
      c.save();
      c.shadowBlur = skin.effects.glow;
      c.shadowColor = skin.accent;
      c.strokeRect(boxX, boxY, 4 * NEXT_BLOCK, 4 * NEXT_BLOCK);
      c.restore();
    } else {
      c.strokeRect(boxX, boxY, 4 * NEXT_BLOCK, 4 * NEXT_BLOCK);
    }
    const shape = next.shape;
    const offX = Math.floor((4 - shape[0].length) / 2);
    const offY = Math.floor((4 - shape.length) / 2);
    drawBlocks(
      shapeCells(shape, boxX + offX * NEXT_BLOCK, boxY + offY * NEXT_BLOCK, NEXT_BLOCK),
      NEXT_BLOCK,
    );
    c.fillStyle = skin.hudDim;
    c.font = "13px monospace";
    c.fillText("CONTROLES", RIGHT_PANEL_X, 260);
    c.fillStyle = skin.controls;
    CONTROLS.forEach((line, i) => c.fillText(line, RIGHT_PANEL_X, 290 + i * 24));
  }
  function drawOverlay() {
    const cx = BOARD_X + (COLS * BLOCK) / 2;
    c.fillStyle = skin.overlay;
    c.fillRect(BOARD_X, BOARD_Y, COLS * BLOCK, ROWS * BLOCK);
    c.textAlign = "center";
    c.fillStyle = skin.title;
    c.font = "bold 36px monospace";
    if (skin.effects.glow > 0) {
      c.save();
      c.shadowBlur = skin.effects.glow;
      c.shadowColor = skin.danger;
      c.fillText("GAME OVER", cx, H / 2 - 18);
      c.restore();
    } else {
      c.fillText("GAME OVER", cx, H / 2 - 18);
    }
    c.font = "18px monospace";
    c.fillStyle = skin.controls;
    c.fillText(`PUNTAJE: ${score}`, cx, H / 2 + 20);
    c.font = "14px monospace";
    c.fillStyle = skin.restartHint;
    c.fillText("ENTER PARA REINICIAR", cx, H / 2 + 52);
  }
  function draw() {
    c.globalAlpha = 1;
    c.fillStyle = skin.bg;
    c.fillRect(0, 0, W, H);
    drawBoard();
    drawLeftPanel();
    drawRightPanel();
    if (state === "gameover") drawOverlay();
    if (skin.effects.scanlines) drawScanlines(c, W, H);
  }
  // ── Bucle principal ────────────────────────────────────────────────────────
  function loop(ts: number) {
    rafId = null;
    if (destroyed || paused) return;
    const dt = lastTime === null ? 0 : Math.min(ts - lastTime, MAX_DT);
    lastTime = ts;
    update(dt);
    draw(); // también dibuja el último frame con el overlay al terminar
    // update() puede haber disparado callbacks que pausan o destruyen el motor
    if (!destroyed && !paused) rafId = requestAnimationFrame(loop);
  }
  function startLoop() {
    if (rafId !== null || destroyed) return;
    lastTime = null;
    rafId = requestAnimationFrame(loop);
  }
  function stopLoop() {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
  }
  // ── Arranque ───────────────────────────────────────────────────────────────
  window.addEventListener("keydown", onKeyDown);
  initGame();
  draw();
  startLoop();
  // ── API pública ────────────────────────────────────────────────────────────
  return {
    pause() {
      if (paused || destroyed) return;
      paused = true;
      stopLoop();
    },
    resume() {
      if (!paused || destroyed) return;
      paused = false;
      startLoop(); // reinicia lastTime: sin salto de dt, dropAccum no acumula la pausa
    },
    restart() {
      if (destroyed) return;
      initGame();
      if (paused) draw();
    },
    endGame() {
      if (destroyed || state === "gameover") return;
      state = "gameover";
      events.onGameOver(score);
      if (paused) draw();
    },
    setSkin(id: SkinId) {
      if (destroyed || !isSkinId(id)) return;
      skin = TETRIS_SKINS[id];
      if (paused) draw(); // en marcha, el siguiente frame ya usa la skin nueva
    },
    destroy() {
      destroyed = true;
      stopLoop();
      window.removeEventListener("keydown", onKeyDown);
    },
  };
};
