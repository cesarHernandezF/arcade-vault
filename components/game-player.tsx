"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveScore } from "@/app/juegos/[id]/jugar/actions";
import GameCanvas from "@/components/game-canvas";
import TouchControls from "@/components/touch-controls";
import type { GameEngine } from "@/lib/game-engine";
import {
  DEFAULT_SKIN,
  SKIN_IDS,
  SKIN_LABELS,
  isSkinId,
  skinStorageKey,
  type SkinId,
} from "@/lib/game-skins";
import type { Game } from "@/lib/games";
import { DEFAULT_GAME_META, GAME_META } from "@/lib/games/registry";
import { useSession } from "@/lib/session";
import { TOUCH_MAPS } from "@/lib/touch-controls";
const PLAYER_NAME_KEY = "av_player_name";
function perfRender() {
  // PERF-TEMP
  if (typeof window === "undefined") return; // PERF-TEMP
  const p = (window as unknown as { __perf?: { rendersPlayer: number } }).__perf; // PERF-TEMP
  if (p) p.rendersPlayer++; // PERF-TEMP
} // PERF-TEMP
export default function GamePlayer({ game }: { game: Game }) {
  perfRender(); // PERF-TEMP
  const router = useRouter();
  const { user } = useSession();
  const meta = { ...DEFAULT_GAME_META, ...GAME_META[game.id] };
  // Mando táctil: solo los juegos con entrada en TOUCH_MAPS; el CSS lo muestra con (pointer: coarse).
  const pad = TOUCH_MAPS[game.id];
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(meta.initialLives);
  const [engineLevel, setEngineLevel] = useState(1);
  const [lines, setLines] = useState(0);
  const [paused, setPaused] = useState(false);
  const [over, setOver] = useState(false);
  const [saved, setSaved] = useState(false);
  // La sesión se lee tras el montaje; mientras el usuario no edite, el nombre sigue a la sesión.
  const [editedName, setEditedName] = useState<string | null>(null);
  // Nombre recordado de partidas anteriores; se lee tras el montaje (como lib/session.tsx).
  const [storedName, setStoredName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  // Orden del valor inicial: nombre recordado, nombre de sesión, INVITADO.
  const name = editedName ?? storedName ?? user?.name ?? "INVITADO";
  // Skin elegida: solo en juegos con skins. Se lee tras el montaje para no desajustar la hidratación.
  const [skin, setSkin] = useState<SkinId>(DEFAULT_SKIN);
  const engineRef = useRef<GameEngine | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(PLAYER_NAME_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setStoredName(raw.toUpperCase().slice(0, 10));
    } catch {
      // localStorage bloqueado: se usa el nombre de sesión o INVITADO.
    }
  }, []);
  useEffect(() => {
    if (!meta.skins) return;
    try {
      const raw = localStorage.getItem(skinStorageKey(game.id));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (isSkinId(raw)) setSkin(raw);
    } catch {
      // localStorage bloqueado: se usa la skin clásica.
    }
  }, [game.id, meta.skins]);
  const chooseSkin = (next: SkinId) => {
    setSkin(next);
    try {
      localStorage.setItem(skinStorageKey(game.id), next);
    } catch {
      // localStorage bloqueado: la skin vale solo durante la sesión.
    }
  };
  // React controla la pausa: el motor solo expone pause() y resume().
  useEffect(() => {
    if (paused) engineRef.current?.pause();
    else engineRef.current?.resume();
  }, [paused]);
  const resetState = () => {
    setScore(0);
    setLives(meta.initialLives);
    setEngineLevel(1);
    setLines(0);
    setPaused(false);
    setOver(false);
    setSaved(false);
    setSaving(false);
    setSaveError(null);
  };
  const restart = () => {
    resetState();
    engineRef.current?.restart();
  };
  const finish = () => {
    if (engineRef.current) engineRef.current.endGame();
    else setOver(true);
  };
  const handleSave = async () => {
    if (saving || saved) return;
    setSaving(true);
    setSaveError(null);
    let result;
    try {
      result = await saveScore(game.id, name, score);
    } catch {
      result = { ok: false as const, error: "SIN CONEXIÓN. INTÉNTALO DE NUEVO." };
    }
    setSaving(false);
    if (!result.ok) {
      setSaveError(result.error);
      return;
    }
    setSaved(true);
    // Solo se recuerda el nombre si la persona lo editó y el guardado salió bien.
    if (editedName !== null) {
      try {
        localStorage.setItem(PLAYER_NAME_KEY, name.trim());
      } catch {
        // localStorage bloqueado: la puntuación ya está guardada en Supabase.
      }
    }
  };
  return (
    <div className={`av-player${pad ? " has-pad" : ""} fade-in`}>
      <div className="player-hud">
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <div className="hud-stat">
            <div className="l">Jugador</div>
            <div className="v" style={{ color: "var(--ink)" }}>
              {name}
            </div>
          </div>
          <div className="hud-stat">
            <div className="l">Puntuación</div>
            <div className="v">{score.toLocaleString("es-ES")}</div>
          </div>
          <div className="hud-stat lives">
            <div className="l">Vidas</div>
            <div className="v">{"♥ ".repeat(lives).trim() || "—"}</div>
          </div>
          <div className="hud-stat level">
            <div className="l">Nivel</div>
            <div className="v">{String(engineLevel).padStart(2, "0")}</div>
          </div>
          {meta.lines && (
            <div className="hud-stat">
              <div className="l">Lines</div>
              <div className="v">{lines}</div>
            </div>
          )}
          {meta.skins && (
            <div className="hud-stat">
              <label className="l" htmlFor="skin-select">
                Skin
              </label>
              <select
                id="skin-select"
                className="skin-select"
                value={skin}
                onChange={(e) => {
                  if (isSkinId(e.target.value)) chooseSkin(e.target.value);
                  e.target.blur();
                }}
              >
                {SKIN_IDS.map((id) => (
                  <option key={id} value={id}>
                    {SKIN_LABELS[id]}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="hud-actions">
          <button
            className="btn yellow"
            onClick={(e) => {
              setPaused((p) => !p);
              e.currentTarget.blur();
            }}
          >
            {paused ? "REANUDAR" : "PAUSA"}
          </button>
          <button
            className="btn magenta"
            onClick={(e) => {
              finish();
              e.currentTarget.blur();
            }}
          >
            FIN
          </button>
          <Link href={`/juegos/${game.id}`} className="btn ghost">
            SALIR
          </Link>
        </div>
      </div>
      <div className="crt">
        <div className="crt-screen">
          <GameCanvas
            id={game.id}
            skin={meta.skins ? skin : undefined}
            events={{
              onScore: setScore,
              onLives: setLives,
              onLevel: setEngineLevel,
              onLines: setLines,
              onGameOver: (finalScore) => {
                setScore(finalScore);
                setOver(true);
              },
              onRestart: resetState,
            }}
            onEngine={(engine) => {
              engineRef.current = engine;
            }}
          />
          {paused && (
            <div className="crt-content" style={{ background: "rgba(0,0,0,0.6)", zIndex: 5 }}>
              <div>
                <div className="pixel neon-yellow" style={{ fontSize: 22 }}>
                  EN PAUSA
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 11,
                    color: "var(--ink-dim)",
                    marginTop: 10,
                    letterSpacing: "0.16em",
                  }}
                >
                  PULSA REANUDAR PARA CONTINUAR
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="crt-bottom">
          <span className="led">SEÑAL OK</span>
          <span>{game.title} · CRT-83 · 60 HZ</span>
          <span>CARGA · 1MB</span>
        </div>
      </div>
      {pad && (
        <>
          <TouchControls map={pad} active={!paused && !over} />
          <div className="touch-footer">
            <button
              className="btn yellow"
              onClick={(e) => {
                setPaused((p) => !p);
                e.currentTarget.blur();
              }}
            >
              {paused ? "REANUDAR" : "PAUSA"}
            </button>
            <button
              className="btn magenta"
              onClick={(e) => {
                finish();
                e.currentTarget.blur();
              }}
            >
              FIN
            </button>
            <Link href={`/juegos/${game.id}`} className="btn ghost">
              SALIR
            </Link>
            {meta.skins && (
              <select
                id="skin-select-touch"
                className="skin-select"
                aria-label="Skin"
                value={skin}
                onChange={(e) => {
                  if (isSkinId(e.target.value)) chooseSkin(e.target.value);
                  e.target.blur();
                }}
              >
                {SKIN_IDS.map((id) => (
                  <option key={id} value={id}>
                    {SKIN_LABELS[id]}
                  </option>
                ))}
              </select>
            )}
          </div>
        </>
      )}
      {over && (
        <div className="modal-bd">
          <div className="modal">
            <h2>FIN DEL JUEGO</h2>
            <div className="final-label">PUNTUACIÓN FINAL</div>
            <div className="final">{score.toLocaleString("es-ES")}</div>
            {!saved ? (
              <div className="input-row">
                <input
                  value={name}
                  onChange={(e) => setEditedName(e.target.value.toUpperCase().slice(0, 10))}
                  placeholder="TUS INICIALES"
                />
                <button className="btn yellow" onClick={handleSave} disabled={saving}>
                  {saving ? "GUARDANDO_" : "GUARDAR PUNTUACIÓN"}
                </button>
              </div>
            ) : (
              <div className="toast-saved">▸ PUNTUACIÓN GUARDADA_</div>
            )}
            {saveError && !saved && (
              <div
                role="alert"
                className="pixel"
                style={{
                  fontSize: 10,
                  lineHeight: 1.8,
                  color: "var(--magenta)",
                  textShadow: "0 0 6px rgba(255,0,110,0.45)",
                  marginTop: 14,
                }}
              >
                ▸ {saveError}
              </div>
            )}
            <div className="actions">
              <button
                className="btn"
                onClick={(e) => {
                  restart();
                  e.currentTarget.blur();
                }}
              >
                JUGAR DE NUEVO
              </button>
              <button className="btn magenta" onClick={() => router.push("/biblioteca")}>
                VOLVER AL VAULT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
