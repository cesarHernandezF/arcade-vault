export type Direction = "up" | "down" | "left" | "right";
export type EntityType = "car" | "truck" | "log" | "turtle";
export interface Entity {
  col: number; // posición fraccionaria en celdas (borde izquierdo)
  width: number; // celdas
  type: EntityType;
  submerged?: boolean; // solo tortugas
}
export interface Lane {
  row: number;
  speed: number; // celdas/segundo
  dir: 1 | -1;
  entities: Entity[];
  // Solo carriles de tortugas: tiempo (ms) dentro del ciclo de inmersión
  cycleMs?: number;
}
export interface Frog {
  col: number; // fraccionaria mientras viaja sobre un tronco o tortugas
  row: number;
  animating: boolean;
  animT: number; // ms transcurridos del salto
  targetCol: number;
  targetRow: number;
}
