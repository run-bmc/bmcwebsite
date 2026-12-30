"use client";

import { useEffect, useRef, useState } from "react";
import { Overlay } from "@/components/Overlay";
import { ScoreDisplay } from "@/components/ScoreDisplay";
import { attachKeyboardListeners, consumeStartPress, createInputState } from "@/game/input";
import { stepWorld } from "@/game/loop";
import { renderWorld } from "@/game/render";
import { createWorld, GAME_HEIGHT, GAME_WIDTH, startWorld, type GamePhase } from "@/game/state";

const HIGH_SCORE_KEY = "space-demo-high-score";

// Long enough that a player still firing sees the result before restarting.
const RESTART_DELAY_MS = 600;

// Storage access throws when the browser blocks site data.
function readHighScore() {
  try {
    return Number(window.localStorage.getItem(HIGH_SCORE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveHighScore(score: number) {
  try {
    window.localStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch {
    // The high score still lasts until the page is closed.
  }
}

function detectMobilePreview() {
  return window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
}

export function GameShell() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef(createInputState());
  const [initialWorld] = useState(() => createWorld());
  const worldRef = useRef(initialWorld);
  const frameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const gameOverAtRef = useRef(0);
  const phaseStateRef = useRef<GamePhase>("idle");
  const scoreStateRef = useRef(0);
  const gunLevelStateRef = useRef(0);
  const highScoreRef = useRef(0);

  const [phase, setPhase] = useState<GamePhase>("idle");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gunLevel, setGunLevel] = useState(0);

  useEffect(() => {
    const stored = readHighScore();
    highScoreRef.current = stored;
    const syncFrame = window.requestAnimationFrame(() => setHighScore(stored));

    return () => window.cancelAnimationFrame(syncFrame);
  }, []);

  useEffect(() => {
    let syncFrame = 0;

    const syncViewportMode = () => {
      const isPreview = detectMobilePreview();

      // Only a change of mode resets the game, so other resizes keep the result on screen.
      if (isPreview === (worldRef.current.phase === "mobilePreview")) {
        return;
      }

      const nextPhase: GamePhase = isPreview ? "mobilePreview" : "idle";

      worldRef.current = createWorld(nextPhase);
      phaseStateRef.current = nextPhase;
      scoreStateRef.current = 0;
      gunLevelStateRef.current = 0;
      setPhase(nextPhase);
      setScore(0);
      setGunLevel(0);
    };

    const onResize = () => {
      if (worldRef.current.phase === "playing") {
        return;
      }

      window.cancelAnimationFrame(syncFrame);
      syncFrame = window.requestAnimationFrame(syncViewportMode);
    };

    syncFrame = window.requestAnimationFrame(syncViewportMode);
    window.addEventListener("resize", onResize);

    return () => {
      window.cancelAnimationFrame(syncFrame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => attachKeyboardListeners(inputRef.current), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    context.imageSmoothingEnabled = false;

    const tick = (timestamp: number) => {
      const dt = lastTimeRef.current === 0 ? 0 : (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      const input = inputRef.current;
      const currentWorld = worldRef.current;

      if (
        input.startPressed &&
        (currentWorld.phase === "idle" ||
          (currentWorld.phase === "gameOver" &&
            timestamp - gameOverAtRef.current > RESTART_DELAY_MS))
      ) {
        worldRef.current = startWorld(currentWorld);
      }

      consumeStartPress(input);

      stepWorld(worldRef.current, input, dt);
      renderWorld(context, worldRef.current, timestamp);

      if (phaseStateRef.current !== worldRef.current.phase) {
        phaseStateRef.current = worldRef.current.phase;
        setPhase(worldRef.current.phase);

        if (worldRef.current.phase === "gameOver") {
          gameOverAtRef.current = timestamp;
        }
      }

      if (scoreStateRef.current !== worldRef.current.score) {
        scoreStateRef.current = worldRef.current.score;
        setScore(worldRef.current.score);

        if (worldRef.current.score > highScoreRef.current) {
          highScoreRef.current = worldRef.current.score;
          setHighScore(worldRef.current.score);
          saveHighScore(worldRef.current.score);
        }
      }

      if (gunLevelStateRef.current !== worldRef.current.gunLevel) {
        gunLevelStateRef.current = worldRef.current.gunLevel;
        setGunLevel(worldRef.current.gunLevel);
      }

      frameRef.current = window.requestAnimationFrame(tick);
    };

    frameRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 pb-4 pt-24 sm:px-6 sm:pb-6 sm:pt-28">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(100,125,220,0.08),transparent_34%),radial-gradient(circle_at_50%_75%,rgba(255,255,255,0.025),transparent_26%)]" />
      <div className="relative flex w-full items-center justify-center">
        <div className="relative aspect-[2/3] w-full max-w-[min(34rem,max(18rem,calc((100svh-8.5rem)*2/3)))] overflow-hidden bg-[#060816]">
          <ScoreDisplay
            score={score}
            highScore={highScore}
            gunLevel={gunLevel}
            visible={phase === "playing" || phase === "gameOver"}
          />
          <Overlay phase={phase} />
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="Top-down space shooter demo"
            className="h-full w-full object-cover [image-rendering:pixelated]"
          />
        </div>
      </div>
    </section>
  );
}
