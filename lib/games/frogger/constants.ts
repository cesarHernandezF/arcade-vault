// Dimensiones del canvas (contrato de la plataforma)
export const CANVAS_W = 800;
export const CANVAS_H = 600;
// Mapa: 16 × 14 celdas de 40 px = 640 × 560, centrado en horizontal bajo la franja de HUD
export const CELL = 40;
export const COLS = 16;
export const ROWS = 14;
export const HUD_H = 40; // franja superior (score, nivel, vidas, barra de tiempo)
export const MAP_W = COLS * CELL; // 640
export const MAP_H = ROWS * CELL; // 560
export const MAP_X = (CANVAS_W - MAP_W) / 2; // 80
export const MAP_Y = HUD_H; // 40; HUD_H + MAP_H = CANVAS_H
// Zonas (índice de fila dentro del mapa, 0 = arriba)
export const ROW_GOALS = 0;
export const ROW_RIVER_TOP = 1;
export const ROW_RIVER_BOT = 6;
export const ROW_SAFE_MID = 7;
export const ROW_ROAD_TOP = 8;
export const ROW_ROAD_BOT = 12;
export const ROW_START = 13;
export const START_COL = 8; // columna de reaparición (centro del mapa)
// Bocas destino: 5 bocas de 2 columnas cada una, [start, start + 1]
export const GOAL_COUNT = 5;
export const GOAL_WIDTH = 2;
export const GOAL_STARTS = [1, 4, 7, 10, 13];
// Rana
export const INITIAL_LIVES = 3;
export const JUMP_MS = 120; // duración de la animación de salto (1 celda)
// Rangos de velocidad en px/frame (a 60 fps), tal como los define la spec
export const ROAD_SPEED_MIN = 1.5;
export const ROAD_SPEED_MAX = 4;
export const RIVER_SPEED_MIN = 1;
export const RIVER_SPEED_MAX = 3;
// Lane.speed se guarda en celdas/segundo: 1 px/frame = 60 px/s = 1.5 celdas/s
export const PX_FRAME_TO_CELLS_S = 60 / CELL;
export const SPEED_PER_LEVEL = 1.15; // +15 % por nivel (multiplicador compuesto)
// Tortugas: ciclo de inmersión
export const TURTLE_VISIBLE_MS = 3000;
export const TURTLE_SUBMERGED_MS = 1500;
// Temporizador de ronda (la spec fija 15 s iniciales y «reducido en niveles altos»)
export const TIMER_BASE_S = 15;
export const TIMER_STEP_S = 1; // segundos menos por nivel
export const TIMER_MIN_S = 8;
// Puntuación
export const POINTS_PER_ROW = 10; // fila avanzada por primera vez en la ronda
export const POINTS_GOAL = 50;
export const POINTS_ROUND = 200;
export const POINTS_TIME_BONUS = 10; // × segundos restantes al ocupar una boca
export const MAX_DT = 50; // ms
// Estilo del canvas
export const HUD_FONT = "bold 18px monospace";
export const HUD_PAD = 12;
export const OVERLAY_TITLE_FONT = "bold 48px monospace";
export const OVERLAY_SCORE_FONT = "22px monospace";
export const OVERLAY_HINT_FONT = "16px monospace";
export const READY_FONT = "bold 24px monospace";
// Colores (clásico)
export const COLOR_ROAD = "#0b0b10";
export const COLOR_RIVER = "#0a2a5e";
export const COLOR_SAFE = "#0d3b1e";
export const COLOR_GOAL_BG = "#14532d";
export const COLOR_GOAL_BORDER = "#ffd700";
export const COLOR_FROG = "#39ff14";
export const COLOR_BG = "#05050a"; // márgenes laterales del canvas
export const COLOR_HUD = "#e6f1ff";
export const COLOR_HUD_DIM = "#8a9bb5";
export const COLOR_OVERLAY = "rgba(0, 0, 0, 0.72)";
export const COLOR_DANGER = "#ff3366";
export const COLOR_CARS = ["#ff3b3b", "#ffd23b", "#3b8bff"]; // por carril
export const COLOR_TRUCK_BODY = "#8d96a3";
export const COLOR_TRUCK_CAB = "#d9dee5";
export const COLOR_LOG = "#7a4a21";
export const COLOR_LOG_LINE = "#4e2d12";
export const COLOR_TURTLE = "#2fbf5b";
export const COLOR_TURTLE_SHELL = "#1b7a3a";
// Hitbox de la rana contra vehículos: se reduce 0.2 celdas por lado para no ser injusto
export const FROG_HIT_INSET = 0.2;
// Textos
export const READY_TEXT = "PULSA UNA FLECHA PARA EMPEZAR";
export const GAME_OVER_TEXT = "GAME OVER";
export const RESTART_HINT = "ENTER PARA REINICIAR";
