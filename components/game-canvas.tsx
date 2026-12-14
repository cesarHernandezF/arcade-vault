"use client";
import { useEffect, useRef } from "react";
import type { GameEngine, GameEvents } from "@/lib/game-engine";
import type { SkinId } from "@/lib/game-skins";
import { GAME_ENGINES } from "@/lib/games/registry";
interface GameCanvasProps {
  id: string;
  events: GameEvents;
  onEngine?: (engine: GameEngine | null) => void;
  skin?: SkinId; // solo juegos con skins; el cambio se aplica en caliente con setSkin
}
export default function GameCanvas({ id, events, onEngine, skin }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Los callbacks viven en una ref: el motor siempre llama a los más recientes
  // sin recrearse en cada render.
  const eventsRef = useRef(events);
  const onEngineRef = useRef(onEngine);
  // La skin inicial se lee de una ref para que el efecto de creación siga dependiendo solo de id.
  const skinRef = useRef(skin);
  const engineRef = useRef<GameEngine | null>(null);
  useEffect(() => {
    eventsRef.current = events;
    onEngineRef.current = onEngine;
    skinRef.current = skin;
  });
  // El motor se recrea solo cuando cambia el id del juego.
  useEffect(() => {
    const canvas = canvasRef.current;
    const load = GAME_ENGINES[id];
    if (!canvas || !load) return;
    let cancelled = false;
    let engine: GameEngine | null = null;
    load().then(({ createEngine }) => {
      if (cancelled) return;
      engine = createEngine(
        canvas,
        {
          onScore: (s) => eventsRef.current.onScore(s),
          onLives: (l) => eventsRef.current.onLives(l),
          onLevel: (l) => eventsRef.current.onLevel(l),
          onGameOver: (s) => eventsRef.current.onGameOver(s),
          onRestart: () => eventsRef.current.onRestart(),
          onLines: (l) => eventsRef.current.onLines?.(l),
        },
        skinRef.current ? { skin: skinRef.current } : undefined,
      );
      engineRef.current = engine;
      onEngineRef.current?.(engine);
    });
    return () => {
      cancelled = true;
      engine?.destroy();
      engineRef.current = null;
      onEngineRef.current?.(null);
    };
  }, [id]);

  // Cambiar de skin no recrea el motor: se aplica en caliente.
  useEffect(() => {
    if (skin) engineRef.current?.setSkin?.(skin);
  }, [skin]);
  return <canvas ref={canvasRef} className="game-canvas" width={800} height={600} />;
}
