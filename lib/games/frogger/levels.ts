import {
  COLS,
  PX_FRAME_TO_CELLS_S,
  SPEED_PER_LEVEL,
  TURTLE_SUBMERGED_MS,
  TURTLE_VISIBLE_MS,
} from "./constants";
import type { Entity, EntityType, Lane } from "./entities";
interface LaneDef {
  row: number;
  type: EntityType;
  width: number; // celdas por entidad (coches 1–2, camiones 3, troncos 2–4, tortugas 2–3)
  gap: number; // celdas libres entre entidades (siempre >= 1: carril atravesable)
  speedPx: number; // px/frame a nivel 1 (carretera 1.5–4, río 1–3)
  dir: 1 | -1;
}
// Carretera: filas 8–12, sentidos alternos
const ROAD_LANES: LaneDef[] = [
  { row: 8, type: "truck", width: 3, gap: 5, speedPx: 1.5, dir: 1 },
  { row: 9, type: "car", width: 1, gap: 3, speedPx: 2.5, dir: -1 },
  { row: 10, type: "car", width: 2, gap: 4, speedPx: 2, dir: 1 },
  { row: 11, type: "car", width: 1, gap: 4, speedPx: 4, dir: -1 },
  { row: 12, type: "car", width: 2, gap: 3, speedPx: 2.5, dir: 1 },
];
// Río: filas 1–6, troncos y tortugas
const RIVER_LANES: LaneDef[] = [
  { row: 1, type: "log", width: 3, gap: 3, speedPx: 1.5, dir: 1 },
  { row: 2, type: "turtle", width: 2, gap: 3, speedPx: 1.5, dir: -1 },
  { row: 3, type: "log", width: 4, gap: 3, speedPx: 2.5, dir: 1 },
  { row: 4, type: "log", width: 2, gap: 2, speedPx: 1.2, dir: 1 },
  { row: 5, type: "turtle", width: 3, gap: 2, speedPx: 2, dir: -1 },
  { row: 6, type: "log", width: 4, gap: 2, speedPx: 2, dir: -1 },
];
const TURTLE_PERIOD_MS = TURTLE_VISIBLE_MS + TURTLE_SUBMERGED_MS;
export function isTurtleSubmerged(cycleMs: number): boolean {
  return cycleMs >= TURTLE_VISIBLE_MS;
}
function buildLane(def: LaneDef, level: number): Lane {
  const spacing = def.width + def.gap;
  // Suficientes entidades para que el bucle sea >= COLS + width: al reintroducirse nunca "salta" a la vista
  const count = Math.ceil((COLS + def.width) / spacing);
  const loop = count * spacing;
  // Fase distinta por carril para que no estén todos alineados
  const phase = (def.row * 2.3) % spacing;
  const entities: Entity[] = [];
  for (let i = 0; i < count; i++) {
    const e: Entity = { col: i * spacing - def.width + phase, width: def.width, type: def.type };
    if (def.type === "turtle") {
      // Cada grupo con su propio desfase del ciclo de inmersión
      e.cycleMs = ((i + def.row) * (TURTLE_PERIOD_MS / count)) % TURTLE_PERIOD_MS;
      e.submerged = isTurtleSubmerged(e.cycleMs);
    }
    entities.push(e);
  }
  const speed = def.speedPx * PX_FRAME_TO_CELLS_S * Math.pow(SPEED_PER_LEVEL, level - 1);
  return { row: def.row, speed, dir: def.dir, entities, loop };
}
// Mapa de carriles del nivel: carretera (5) + río (6). Cada nivel acelera un 15 %.
export function buildLanes(level: number): Lane[] {
  return [...RIVER_LANES, ...ROAD_LANES].map((def) => buildLane(def, level));
}
