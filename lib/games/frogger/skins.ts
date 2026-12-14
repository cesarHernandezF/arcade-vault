import type { GameSkin, SkinSet } from "@/lib/game-skins";
export interface FroggerSkin extends GameSkin {
  road: string; // filas de carretera 8–12
  river: string; // filas de río 1–6
  safe: string; // filas 0, 7 y 13
  goalBg: string; // relleno de las bocas
  laneMark: string; // marcas discontinuas entre carriles
  eyeWhite: string; // blanco de los ojos
  pupil: string; // pupilas
  cars: readonly [string, string, string]; // por lane.row % 3
  truckBody: string;
  truckCab: string;
  wheel: string;
  windshield: string; // rgba completo
  log: string; // relleno del tronco
  logLine: string; // vetas del tronco
  turtle: string; // cuerpo de la tortuga visible
  turtleShell: string; // dibujo del caparazón
  turtleSubmerged: string; // contorno discontinuo de la tortuga sumergida
  timerTrack: string; // pista de la barra de tiempo (rgba completo)
  timerWarn: string; // barra entre 25 % y 50 %
  title: string; // relleno del título GAME OVER
  overlay: string; // franja de espera y velo de fin (rgba completo)
}
export const FROGGER_SKINS = {
  // El aspecto original, sin cambios (sus contrastes heredados no se corrigen: ver la spec).
  clasico: {
    bg: "#05050a",
    road: "#0b0b10",
    river: "#0a2a5e",
    safe: "#0d3b1e",
    goalBg: "#14532d",
    accent: "#ffd700",
    laneMark: "rgba(255, 255, 255, 0.25)",
    fg: "#39ff14",
    eyeWhite: "#ffffff",
    pupil: "#000000",
    cars: ["#ff3b3b", "#ffd23b", "#3b8bff"],
    truckBody: "#8d96a3",
    truckCab: "#d9dee5",
    wheel: "#111111",
    windshield: "rgba(255,255,255,0.35)",
    log: "#7a4a21",
    logLine: "#4e2d12",
    turtle: "#2fbf5b",
    turtleShell: "#1b7a3a",
    turtleSubmerged: "rgba(47, 191, 91, 0.35)",
    hud: "#e6f1ff",
    hudDim: "#8a9bb5",
    danger: "#ff3366",
    title: "#ff3366",
    timerTrack: "rgba(255,255,255,0.12)",
    timerWarn: "#ffd23b",
    overlay: "rgba(0, 0, 0, 0.72)",
    effects: { glow: 0, scanlines: false },
  },
  // Autopista y río de noche: tubos de neón sobre los tokens de la plataforma.
  neon: {
    bg: "#0a0a0f",
    road: "#0f0f18",
    river: "#031a33",
    safe: "#0a1a12",
    goalBg: "#0a0a0f",
    accent: "#f5ff00",
    laneMark: "#5f6490",
    fg: "#00ff88",
    eyeWhite: "#e6e9ff",
    pupil: "#0a0a0f",
    cars: ["#ff006e", "#f5ff00", "#00f5ff"],
    truckBody: "#8a8fb5",
    truckCab: "#e6e9ff",
    wheel: "#0a0a0f",
    windshield: "rgba(10,10,15,0.45)",
    log: "#b8621a",
    logLine: "#ff9d3b",
    turtle: "#00868e",
    turtleShell: "#00f5ff",
    turtleSubmerged: "#00868e",
    hud: "#e6e9ff",
    hudDim: "#8a8fb5",
    danger: "#ff006e",
    title: "#e6e9ff",
    timerTrack: "rgba(230,233,255,0.12)",
    timerWarn: "#f5ff00",
    overlay: "rgba(10,10,15,0.9)",
    effects: { glow: 12, scanlines: false },
  },
  // Monitor de fósforo aguamarina de 5 colores con scanlines.
  retro: {
    bg: "#030d0d",
    road: "#030d0d",
    river: "#051a1c",
    safe: "#030d0d",
    goalBg: "#051a1c",
    accent: "#d4fff6",
    laneMark: "#1c9384",
    fg: "#d4fff6",
    eyeWhite: "#d4fff6",
    pupil: "#030d0d",
    cars: ["#1c9384", "#1c9384", "#1c9384"],
    truckBody: "#1c9384",
    truckCab: "#3dffd8",
    wheel: "#030d0d",
    windshield: "rgba(3,13,13,0.5)",
    log: "#1c9384",
    logLine: "#030d0d",
    turtle: "#1c9384",
    turtleShell: "#030d0d",
    turtleSubmerged: "#1c9384",
    hud: "#3dffd8",
    hudDim: "#3dffd8",
    danger: "#d4fff6",
    title: "#d4fff6",
    timerTrack: "rgba(61,255,216,0.12)",
    timerWarn: "#3dffd8",
    overlay: "rgba(3,13,13,0.88)",
    effects: { glow: 0, scanlines: true },
  },
} as const satisfies SkinSet<FroggerSkin>;
