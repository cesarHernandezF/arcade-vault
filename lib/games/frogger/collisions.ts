import {
  FROG_HIT_INSET,
  GOAL_COUNT,
  GOAL_STARTS,
  GOAL_WIDTH,
  ROW_GOALS,
  ROW_RIVER_BOT,
  ROW_RIVER_TOP,
  ROW_ROAD_BOT,
  ROW_ROAD_TOP,
} from "./constants";
import type { Entity, Frog, Lane } from "./entities";
export function isRoadRow(row: number): boolean {
  return row >= ROW_ROAD_TOP && row <= ROW_ROAD_BOT;
}
export function isRiverRow(row: number): boolean {
  return row >= ROW_RIVER_TOP && row <= ROW_RIVER_BOT;
}
// La rana ocupa [col, col + 1) en celdas; contra vehículos se usa una hitbox algo más pequeña.
export function checkRoadCollision(frog: Frog, lanes: Lane[]): boolean {
  if (!isRoadRow(frog.row)) return false;
  const left = frog.col + FROG_HIT_INSET;
  const right = frog.col + 1 - FROG_HIT_INSET;
  for (const lane of lanes) {
    if (lane.row !== frog.row) continue;
    for (const e of lane.entities) {
      if (left < e.col + e.width && right > e.col) return true;
    }
  }
  return false;
}
// Entidad del río sobre la que está el centro de la rana, o null (agua o tortuga sumergida).
export function getSupport(frog: Frog, lanes: Lane[]): Entity | null {
  if (!isRiverRow(frog.row)) return null;
  const center = frog.col + 0.5;
  for (const lane of lanes) {
    if (lane.row !== frog.row) continue;
    for (const e of lane.entities) {
      if (center >= e.col && center < e.col + e.width) {
        return e.type === "turtle" && e.submerged ? null : e;
      }
    }
  }
  return null;
}
// Índice de la boca destino que corresponde a la columna, o -1 si no es una boca (muro).
export function goalIndexAt(col: number): number {
  for (let i = 0; i < GOAL_COUNT; i++) {
    if (col >= GOAL_STARTS[i] && col < GOAL_STARTS[i] + GOAL_WIDTH) return i;
  }
  return -1;
}
// Resultado de llegar a la fila de metas: índice de boca libre, o -1 si es muerte (muro u ocupada).
export function checkGoal(frog: Frog, goals: boolean[]): number {
  if (frog.row !== ROW_GOALS) return -1;
  const i = goalIndexAt(frog.col);
  return i === -1 || goals[i] ? -1 : i;
}
