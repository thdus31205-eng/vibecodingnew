"use client";

import { useEffect, useRef, useState } from "react";
import { Heart, Pause, Play, RotateCcw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Game, type HudState } from "@/game/engine";
import { H, W } from "@/game/terrain";

const BLOCKED_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"]);

const INITIAL_HUD: HudState = {
  score: 0,
  hiScore: 0,
  lives: 3,
  stage: 1,
  status: "title",
  bossHp: null,
};

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [hud, setHud] = useState<HudState>(INITIAL_HUD);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const game = new Game(canvas, setHud);
    gameRef.current = game;
    game.start();

    const onKeyDown = (e: KeyboardEvent) => {
      if (BLOCKED_KEYS.has(e.code)) e.preventDefault();
      if (e.repeat) return;
      if (e.code === "Enter" && (game.status === "title" || game.status === "gameover")) {
        game.newGame();
        return;
      }
      if (e.code === "KeyP" || e.code === "Escape") {
        game.togglePause();
        return;
      }
      game.setKey(e.code, true);
    };
    const onKeyUp = (e: KeyboardEvent) => game.setKey(e.code, false);
    const onBlur = () => {
      game.releaseAll();
      if (game.status === "playing") game.togglePause();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      game.destroy();
      gameRef.current = null;
    };
  }, []);

  const toLogical = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - rect.left) / rect.width) * W, ((e.clientY - rect.top) / rect.height) * H] as const;
  };

  const { status } = hud;

  return (
    <div className="relative mx-auto aspect-[9/16] h-[min(86vh,calc(100vw*16/9))] max-w-full select-none overflow-hidden rounded-xl border border-white/10 bg-black shadow-2xl shadow-sky-900/40">
      <canvas
        ref={canvasRef}
        className="block h-full w-full touch-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          gameRef.current?.pointerStart(...toLogical(e));
        }}
        onPointerMove={(e) => gameRef.current?.pointerMove(...toLogical(e))}
        onPointerUp={() => gameRef.current?.pointerEnd()}
        onPointerCancel={() => gameRef.current?.pointerEnd()}
      />

      {/* HUD */}
      {status !== "title" && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3 font-mono text-white drop-shadow">
          <div>
            <div className="text-[10px] tracking-widest text-sky-200">SCORE</div>
            <div className="text-lg font-bold tabular-nums">{hud.score.toLocaleString()}</div>
          </div>
          <div className="text-center">
            <div className="text-[10px] tracking-widest text-amber-200">HI</div>
            <div className="text-sm font-bold tabular-nums">{hud.hiScore.toLocaleString()}</div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge variant="secondary" className="font-mono">STAGE {hud.stage}</Badge>
            <div className="flex gap-0.5">
              {Array.from({ length: Math.min(Math.max(hud.lives, 0), 5) }).map((_, i) => (
                <Heart key={i} className="size-3.5 fill-rose-500 text-rose-500" />
              ))}
              {hud.lives > 5 && <span className="text-xs leading-none">+{hud.lives - 5}</span>}
            </div>
          </div>
        </div>
      )}

      {hud.bossHp !== null && status === "playing" && (
        <div className="pointer-events-none absolute inset-x-6 top-16">
          <div className="mb-1 text-center font-mono text-[10px] tracking-widest text-red-300">FORTRESS</div>
          <div className="h-2 overflow-hidden rounded-full bg-white/15">
            <div className="h-full bg-red-500 transition-[width]" style={{ width: `${hud.bossHp * 100}%` }} />
          </div>
        </div>
      )}

      {status === "playing" && (
        <Button
          size="icon-sm"
          variant="secondary"
          className="absolute bottom-3 right-3 opacity-70"
          onClick={() => gameRef.current?.togglePause()}
          aria-label="일시정지"
        >
          <Pause />
        </Button>
      )}

      {/* 오버레이 */}
      {status !== "playing" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-black/55 p-6 text-center text-white backdrop-blur-[1px]">
          {status === "title" && (
            <>
              <div>
                <p className="font-mono text-xs tracking-[0.4em] text-sky-300">VERTICAL SHOOTER</p>
                <h1 className="mt-2 font-mono text-4xl font-black tracking-tight">
                  SKY<span className="text-sky-400">LANCE</span>
                </h1>
                <p className="mt-3 text-sm text-white/70">공중의 적은 기관포로, 지상의 적은 폭탄으로!</p>
              </div>
              <Button size="lg" onClick={() => gameRef.current?.newGame()}>
                <Play data-icon="inline-start" /> 게임 시작 (Enter)
              </Button>
            </>
          )}
          {status === "paused" && (
            <>
              <h2 className="font-mono text-3xl font-black">PAUSED</h2>
              <div className="flex gap-2">
                <Button size="lg" onClick={() => gameRef.current?.togglePause()}>
                  <Play data-icon="inline-start" /> 계속하기
                </Button>
                <Button size="lg" variant="outline" onClick={() => gameRef.current?.newGame()}>
                  <RotateCcw data-icon="inline-start" /> 처음부터
                </Button>
              </div>
            </>
          )}
          {status === "gameover" && (
            <>
              <div>
                <h2 className="font-mono text-4xl font-black text-rose-400">GAME OVER</h2>
                <p className="mt-3 font-mono text-lg">SCORE {hud.score.toLocaleString()}</p>
                {hud.score > 0 && hud.score >= hud.hiScore && (
                  <Badge className="mt-2 bg-amber-400 text-black">NEW HIGH SCORE!</Badge>
                )}
              </div>
              <Button size="lg" onClick={() => gameRef.current?.newGame()}>
                <RotateCcw data-icon="inline-start" /> 다시 하기 (Enter)
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
