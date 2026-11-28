import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import {
  ARENA_H,
  ARENA_W,
  createLassoGallopState,
  createParticlePool,
  createWolfPatrolState,
  evaluateShagaiThrow,
  GALLOP_H,
  GALLOP_W,
  SHAGAI_FACES,
  spawnParticles,
  stepLassoGallop,
  stepWolfPatrol,
  updateParticles,
  type GamePhase,
  type ShagaiFace,
  type ShagaiOutcome,
} from '../game/gameLogic';
import {
  renderLassoGallopCanvas,
  renderShagaiCanvas,
  renderWolfPatrolCanvas,
} from '../game/pixelSprites';
import { soundFX } from '../utils/sound';

export type MiniGameId = 'wolf' | 'lasso' | 'shagai';

interface PixelGamesSectionProps {
  highScores: {
    wolfPatrol: number;
    lassoGallop: number;
    shagaiFourCount: number;
  };
  onSaveScore: (game: MiniGameId, value: number) => void;
  autostartGame?: boolean;
}

export function PixelGamesSection({
  highScores,
  onSaveScore,
  autostartGame = false,
}: PixelGamesSectionProps) {
  const [selectedGame, setSelectedGame] = useState<MiniGameId>('wolf');
  const [phase, setPhase] = useState<GamePhase>(autostartGame ? 'playing' : 'title');
  const [muted, setMuted] = useState(false);

  // Discrete HUD snapshots (updated only on meaningful changes, never at 60Hz)
  const [wolfHud, setWolfHud] = useState({ score: 0, wave: 1, herdHp: 5, timeLeft: 22 });
  const [lassoHud, setLassoHud] = useState({ score: 0, caught: 0, target: 10, lives: 3 });

  // Shagai state
  const [shagaiFaces, setShagaiFaces] = useState<[ShagaiFace, ShagaiFace, ShagaiFace, ShagaiFace]>([
    'Морь',
    'Тэмээ',
    'Хонь',
    'Ямаа',
  ]);
  const [shagaiRolling, setShagaiRolling] = useState(false);
  const [shagaiOutcome, setShagaiOutcome] = useState<ShagaiOutcome>(() =>
    evaluateShagaiThrow(['Морь', 'Тэмээ', 'Хонь', 'Ямаа'])
  );
  const [shagaiThrows, setShagaiThrows] = useState(0);
  const [shagaiFourCount, setShagaiFourCount] = useState(0);

  // Refs for 60fps simulation decoupled from React
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shagaiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wolfStateRef = useRef(createWolfPatrolState(autostartGame ? 'playing' : 'title'));
  const lassoStateRef = useRef(createLassoGallopState('title'));
  const particlesRef = useRef(createParticlePool(96));
  const keysPressedRef = useRef<Set<string>>(new Set());
  const swingQueuedRef = useRef(false);
  const jumpQueuedRef = useRef(false);
  const lassoQueuedRef = useRef(false);
  const touchDirRef = useRef({ x: 0, y: 0 });
  const onSaveScoreRef = useRef(onSaveScore);
  onSaveScoreRef.current = onSaveScore;

  // Sync body dataset.state for game shell testability
  useEffect(() => {
    if (selectedGame === 'shagai') {
      document.body.dataset.state = 'playing';
    } else {
      document.body.dataset.state = phase === 'victory' ? 'gameover' : phase;
    }
    return () => {
      delete document.body.dataset.state;
    };
  }, [phase, selectedGame]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundFX.muted = next;
      return next;
    });
  }, []);

  const startGame = useCallback(
    (gameId: MiniGameId = selectedGame) => {
      keysPressedRef.current.clear();
      particlesRef.current.forEach((p) => (p.active = false));

      if (gameId === 'wolf') {
        const fresh = createWolfPatrolState('playing');
        wolfStateRef.current = fresh;
        setWolfHud({ score: 0, wave: 1, herdHp: 5, timeLeft: 22 });
        setPhase('playing');
      } else if (gameId === 'lasso') {
        const fresh = createLassoGallopState('playing');
        lassoStateRef.current = fresh;
        setLassoHud({ score: 0, caught: 0, target: 10, lives: 3 });
        setPhase('playing');
      }
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      canvasRef.current?.focus();
    },
    [selectedGame]
  );

  const togglePause = useCallback(() => {
    if (selectedGame === 'shagai') return;
    setPhase((prev) => {
      const next = prev === 'playing' ? 'paused' : prev === 'paused' ? 'playing' : prev;
      if (selectedGame === 'wolf') wolfStateRef.current.phase = next;
      if (selectedGame === 'lasso') lassoStateRef.current.phase = next;
      return next;
    });
  }, [selectedGame]);

  const returnToTitle = useCallback(() => {
    keysPressedRef.current.clear();
    if (selectedGame === 'wolf') {
      wolfStateRef.current = createWolfPatrolState('title');
      setWolfHud({ score: 0, wave: 1, herdHp: 5, timeLeft: 22 });
    } else if (selectedGame === 'lasso') {
      lassoStateRef.current = createLassoGallopState('title');
      setLassoHud({ score: 0, caught: 0, target: 10, lives: 3 });
    }
    setPhase('title');
  }, [selectedGame]);

  const switchMiniGame = (nextGame: MiniGameId) => {
    keysPressedRef.current.clear();
    setSelectedGame(nextGame);
    if (nextGame === 'wolf') {
      wolfStateRef.current = createWolfPatrolState('title');
      setWolfHud({ score: 0, wave: 1, herdHp: 5, timeLeft: 22 });
      setPhase('title');
    } else if (nextGame === 'lasso') {
      lassoStateRef.current = createLassoGallopState('title');
      setLassoHud({ score: 0, caught: 0, target: 10, lives: 3 });
      setPhase('title');
    } else {
      setPhase('playing');
    }
  };

  // Global keyboard listeners for active pixel games
  useEffect(() => {
    if (selectedGame === 'shagai') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        if (phase === 'playing' || phase === 'title') {
          e.preventDefault();
        }
      }

      if ((code === 'Enter' || code === 'Space') && phase === 'title') {
        startGame(selectedGame);
        return;
      }

      if (code === 'KeyP' || code === 'Escape') {
        if (phase === 'playing' || phase === 'paused') {
          togglePause();
        }
        return;
      }

      if (code === 'KeyM') {
        toggleMute();
        return;
      }

      if (code === 'KeyR' && (phase === 'playing' || phase === 'paused' || phase === 'gameover' || phase === 'victory')) {
        startGame(selectedGame);
        return;
      }

      if (!keysPressedRef.current.has(code)) {
        if (code === 'Space' || code === 'KeyJ') {
          swingQueuedRef.current = true;
          jumpQueuedRef.current = true;
        }
        if (code === 'KeyE' || code === 'KeyK' || code === 'Enter') {
          lassoQueuedRef.current = true;
        }
      }
      keysPressedRef.current.add(code);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.code);
    };

    const handleBlur = () => {
      keysPressedRef.current.clear();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [phase, selectedGame, startGame, toggleMute, togglePause]);

  // 60 FPS Simulation & Canvas Loop for Wolf Patrol & Lasso Gallop
  useEffect(() => {
    if (selectedGame === 'shagai') return;
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const rawDt = Math.max(0.001, (now - lastTime) / 1000);
      lastTime = now;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');

      if (selectedGame === 'wolf') {
        const st = wolfStateRef.current;
        const keys = keysPressedRef.current;
        let moveX = touchDirRef.current.x;
        let moveY = touchDirRef.current.y;
        if (keys.has('ArrowLeft') || keys.has('KeyA')) moveX -= 1;
        if (keys.has('ArrowRight') || keys.has('KeyD')) moveX += 1;
        if (keys.has('ArrowUp') || keys.has('KeyW')) moveY -= 1;
        if (keys.has('ArrowDown') || keys.has('KeyS')) moveY += 1;

        const swing = swingQueuedRef.current;
        swingQueuedRef.current = false;

        if (st.phase === 'playing') {
          stepWolfPatrol(st, { moveX, moveY, swingPressed: swing }, rawDt);
          updateParticles(particlesRef.current, Math.min(rawDt, 0.05));

          if (st.lastEvent === 'lasso') {
            soundFX.playLasso();
          } else if (st.lastEvent === 'wolf_ko' || st.lastEvent === 'wolf_hit') {
            soundFX.playHit();
            spawnParticles(particlesRef.current, st.player.x + st.player.facingX * 36, st.player.y + st.player.facingY * 36, 12, '#FBBF24', 95);
          } else if (st.lastEvent === 'sheep_safe') {
            soundFX.playPickup();
            spawnParticles(particlesRef.current, 320, 200, 10, '#FFFDF8', 65);
          } else if (st.lastEvent === 'herd_hurt') {
            soundFX.playDefeat();
            spawnParticles(particlesRef.current, 320, 200, 16, '#DC2626', 110);
          } else if (st.lastEvent === 'wave_clear') {
            soundFX.playVictory();
          }

          const nextPhase = st.phase as GamePhase;
          if (nextPhase === 'victory' || nextPhase === 'gameover') {
            if (nextPhase === 'victory') soundFX.playVictory();
            else soundFX.playDefeat();
            onSaveScoreRef.current('wolf', st.score);
            setPhase(nextPhase);
          }

          setWolfHud((prev) => {
            const t = Math.ceil(st.waveTimer);
            if (prev.score === st.score && prev.wave === st.wave && prev.herdHp === st.herdHp && prev.timeLeft === t) {
              return prev;
            }
            return { score: st.score, wave: st.wave, herdHp: st.herdHp, timeLeft: t };
          });
        }

        if (ctx) {
          renderWolfPatrolCanvas(ctx, st, particlesRef.current, now / 1000);
        }
      } else if (selectedGame === 'lasso') {
        const st = lassoStateRef.current;
        const keys = keysPressedRef.current;
        const jumpPressed = jumpQueuedRef.current;
        jumpQueuedRef.current = false;
        const lassoPressed = lassoQueuedRef.current;
        lassoQueuedRef.current = false;
        const jumpHeld = keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW');

        if (st.phase === 'playing') {
          stepLassoGallop(st, { jumpPressed, jumpHeld, lassoPressed }, rawDt);
          updateParticles(particlesRef.current, Math.min(rawDt, 0.05));

          if (st.lastEvent === 'jump') {
            soundFX.playJump();
            spawnParticles(particlesRef.current, 115, st.playerY, 6, '#D6CEBE', 60);
          } else if (st.lastEvent === 'lasso') {
            soundFX.playLasso();
          } else if (st.lastEvent === 'catch') {
            soundFX.playPickup();
            spawnParticles(particlesRef.current, 240, st.playerY - 24, 14, '#FBBF24', 100);
          } else if (st.lastEvent === 'hurt') {
            soundFX.playHit();
            spawnParticles(particlesRef.current, 115, st.playerY - 12, 12, '#DC2626', 85);
          }

          const nextPhase = st.phase as GamePhase;
          if (nextPhase === 'victory' || nextPhase === 'gameover') {
            if (nextPhase === 'victory') soundFX.playVictory();
            else soundFX.playDefeat();
            onSaveScoreRef.current('lasso', st.score);
            setPhase(nextPhase);
          }

          setLassoHud((prev) => {
            if (prev.score === st.score && prev.caught === st.horsesCaught && prev.lives === st.lives) {
              return prev;
            }
            return {
              score: st.score,
              caught: st.horsesCaught,
              target: st.targetHorses,
              lives: st.lives,
            };
          });
        }

        if (ctx) {
          renderLassoGallopCanvas(ctx, st, particlesRef.current);
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [selectedGame]);

  // Shagai Animation & Render
  useEffect(() => {
    if (selectedGame !== 'shagai') return;
    const canvas = shagaiCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    if (!shagaiRolling) {
      renderShagaiCanvas(ctx, shagaiFaces, false, 1);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 420;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      renderShagaiCanvas(ctx, shagaiFaces, true, t);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setShagaiRolling(false);
        renderShagaiCanvas(ctx, shagaiFaces, false, 1);
      }
    };

    const fallbackTimer = window.setTimeout(() => {
      setShagaiRolling(false);
    }, duration + 60);

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(fallbackTimer);
    };
  }, [selectedGame, shagaiFaces, shagaiRolling]);

  const throwShagai = () => {
    if (shagaiRolling) return;
    soundFX.playShagai();
    const nextFaces = [0, 1, 2, 3].map(
      () => SHAGAI_FACES[Math.floor(Math.random() * SHAGAI_FACES.length)]
    ) as [ShagaiFace, ShagaiFace, ShagaiFace, ShagaiFace];
    setShagaiFaces(nextFaces);
    setShagaiRolling(true);
    const result = evaluateShagaiThrow(nextFaces);
    setShagaiOutcome(result);
    setShagaiThrows((prev) => prev + 1);
    if (result.isFourBerkh) {
      setShagaiFourCount((prev) => {
        const updated = prev + 1;
        onSaveScore('shagai', updated);
        return updated;
      });
      soundFX.playVictory();
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2D9C8] pb-6">
        <div>
          <p className="text-xs font-medium tracking-widest uppercase text-[#8A5A32]">
            2D Пиксел-арт тоглоомын талбай
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#1F1A17]">
            Малчны Ур Чадварын Тоглоомууд
          </h1>
          <p className="mt-2 text-base text-[#4E4339] max-w-2xl">
            Сүрэг хонио чоноос хамгаалж, тал нутагт эмнэг адууг уургалан барьж, уламжлалт дөрвөн шагай орхин хийморио сориорой.
          </p>
        </div>

        <div className="text-xs sm:text-sm text-[#594D42] font-mono-num shrink-0">
          Дээд оноо · Сүрэг: {highScores.wolfPatrol} · Уурга: {highScores.lassoGallop}
        </div>
      </div>

      {/* Game Selector Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 p-1.5 bg-[#EFE9DC] rounded-xl border border-[#E2D9C8]">
        <button
          type="button"
          onClick={() => switchMiniGame('wolf')}
          className={`flex-1 min-w-[160px] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            selectedGame === 'wolf' ? 'bg-[#1D4E89] text-white' : 'text-[#3D342C] hover:bg-[#E4DCCB]'
          }`}
        >
          1. Сүрэг хамгаалагч
        </button>
        <button
          type="button"
          onClick={() => switchMiniGame('lasso')}
          className={`flex-1 min-w-[160px] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            selectedGame === 'lasso' ? 'bg-[#1D4E89] text-white' : 'text-[#3D342C] hover:bg-[#E4DCCB]'
          }`}
        >
          2. Уурга шүүрэх
        </button>
        <button
          type="button"
          onClick={() => switchMiniGame('shagai')}
          className={`flex-1 min-w-[160px] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            selectedGame === 'shagai' ? 'bg-[#1D4E89] text-white' : 'text-[#3D342C] hover:bg-[#E4DCCB]'
          }`}
        >
          3. Шагай наадах
        </button>
      </div>

      {/* ACTIVE GAME ARENA */}
      {selectedGame !== 'shagai' ? (
        <div className="mt-6 max-w-4xl mx-auto rounded-2xl bg-[#1F1A17] border border-[#3E3229] overflow-hidden shadow-sm">
          {/* World-matched Perimeter HUD Header */}
          <div className="px-4 py-3 bg-[#2B221C] border-b border-[#46382E] flex flex-wrap items-center justify-between gap-4 text-[#F8F4EC]">
            {selectedGame === 'wolf' ? (
              <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm font-mono-num">
                <span>
                  <span className="text-[#CBBBA2] mr-1.5">ҮЕ</span>
                  <strong className="text-base">{wolfHud.wave}/3</strong>
                </span>
                <span>
                  <span className="text-[#CBBBA2] mr-1.5">ХОТОО</span>
                  <strong className="text-base text-[#FBBF24]">{wolfHud.herdHp}/5</strong>
                </span>
                <span>
                  <span className="text-[#CBBBA2] mr-1.5">ХУГАЦАА</span>
                  <strong className="text-base">{wolfHud.timeLeft}с</strong>
                </span>
                <span>
                  <span className="text-[#CBBBA2] mr-1.5">ОНОО</span>
                  <strong className="text-base text-[#93C5FD]">{wolfHud.score}</strong>
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm font-mono-num">
                <span>
                  <span className="text-[#CBBBA2] mr-1.5">АДУУ</span>
                  <strong className="text-base text-[#FBBF24]">
                    {lassoHud.caught}/{lassoHud.target}
                  </strong>
                </span>
                <span>
                  <span className="text-[#CBBBA2] mr-1.5">АМЬ</span>
                  <strong className="text-base">{lassoHud.lives}/3</strong>
                </span>
                <span>
                  <span className="text-[#CBBBA2] mr-1.5">ОНОО</span>
                  <strong className="text-base text-[#93C5FD]">{lassoHud.score}</strong>
                </span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  toggleMute();
                }}
                aria-label={muted ? 'Дуу нээх [M]' : 'Дуу хаах [M]'}
                className="p-2 rounded-lg bg-[#3A2E26] hover:bg-[#4A3B31] text-[#F8F4EC] cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  togglePause();
                }}
                aria-label={phase === 'paused' ? 'Үргэлжлүүлэх [P]' : 'Түр зогсоох [P]'}
                disabled={phase === 'title' || phase === 'gameover' || phase === 'victory'}
                className="p-2 rounded-lg bg-[#3A2E26] hover:bg-[#4A3B31] disabled:opacity-40 text-[#F8F4EC] cursor-pointer"
              >
                {phase === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  startGame(selectedGame);
                }}
                aria-label="Дахин эхлүүлэх [R]"
                className="p-2 rounded-lg bg-[#3A2E26] hover:bg-[#4A3B31] text-[#F8F4EC] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Canvas Viewport + Status Overlays */}
          <div className="relative w-full bg-[#181310]">
            <canvas
              ref={canvasRef}
              tabIndex={0}
              data-testid="pixel-game-canvas"
              width={selectedGame === 'wolf' ? ARENA_W : GALLOP_W}
              height={selectedGame === 'wolf' ? ARENA_H : GALLOP_H}
              onClick={() => {
                if (phase === 'playing') {
                  if (selectedGame === 'wolf') swingQueuedRef.current = true;
                  if (selectedGame === 'lasso') lassoQueuedRef.current = true;
                }
              }}
              className={`pixel-canvas block w-full outline-none cursor-crosshair ${
                selectedGame === 'wolf' ? 'aspect-[16/10]' : 'aspect-[16/9]'
              }`}
            />

            {/* TITLE OVERLAY */}
            {phase === 'title' && (
              <div className="absolute inset-0 bg-[#1F1A17]/82 flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-[#F8F4EC] text-[#1F1A17] rounded-2xl p-6 sm:p-7 border border-[#D8CEBC] text-center shadow-xl">
                  <h2 className="font-display text-3xl font-bold">
                    {selectedGame === 'wolf' ? 'Сүрэг хамгаалагч' : 'Уурга шүүрэх'}
                  </h2>
                  <p className="mt-2 text-sm text-[#4E4339] leading-relaxed">
                    {selectedGame === 'wolf'
                      ? 'Мориндоо мордож, төөрсөн хонио хотоо руу туун, чоно сүргээс уургаараа хамгаалаарай. 3 үе тэсвэл үүр цайна!'
                      : 'Талаар давхихдаа тарваганы нүх, чулуун дээгүүр харайж, эмнэг адууг уургаараа шүүрч бариарай!'}
                  </p>
                  <button
                    type="button"
                    data-start="true"
                    onClick={() => startGame(selectedGame)}
                    className="mt-5 w-full py-3 px-6 text-sm font-semibold text-white bg-[#1D4E89] hover:bg-[#163C6B] rounded-lg transition-colors cursor-pointer"
                  >
                    Тоглоом эхлүүлэх
                  </button>
                  <p className="mt-4 text-xs text-[#6B5E53]">
                    {selectedGame === 'wolf'
                      ? 'WASD / Сум — Давхих · Space / Click — Уургадах · P — Зогсоох'
                      : 'Space / W — Харайх · E / Click — Уурга шидэх · P — Зогсоох'}
                  </p>
                </div>
              </div>
            )}

            {/* PAUSED OVERLAY */}
            {phase === 'paused' && (
              <div className="absolute inset-0 bg-[#1F1A17]/78 flex items-center justify-center p-6">
                <div className="max-w-sm w-full bg-[#F8F4EC] text-[#1F1A17] rounded-2xl p-6 border border-[#D8CEBC] text-center">
                  <h2 className="font-display text-3xl font-bold">Түр зогсоосон</h2>
                  <div className="mt-5 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={togglePause}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1D4E89] hover:bg-[#163C6B] rounded-lg cursor-pointer"
                    >
                      Үргэлжлүүлэх
                    </button>
                    <button
                      type="button"
                      onClick={() => startGame(selectedGame)}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-[#1F1A17] bg-[#EFE9DC] hover:bg-[#E4DCCB] rounded-lg cursor-pointer"
                    >
                      Дахин эхлүүлэх
                    </button>
                    <button
                      type="button"
                      onClick={returnToTitle}
                      className="w-full py-2 px-4 text-xs font-medium text-[#594D42] hover:text-[#1F1A17] cursor-pointer flex items-center justify-center gap-1"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Эхлэх дэлгэц</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* VICTORY / GAME OVER OVERLAY */}
            {(phase === 'victory' || phase === 'gameover') && (
              <div className="absolute inset-0 bg-[#1F1A17]/82 flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-[#F8F4EC] text-[#1F1A17] rounded-2xl p-6 sm:p-7 border border-[#D8CEBC] text-center">
                  <h2 className="font-display text-3xl font-bold">
                    {phase === 'victory' ? 'Баяр хүргэе! Ялалт байгууллаа' : 'Тоглоом дууслаа'}
                  </h2>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-left">
                    <div className="p-3 rounded-xl bg-[#EFE9DC]">
                      <p className="text-xs text-[#6B5E53]">Таны оноо</p>
                      <p className="font-mono-num text-xl font-bold text-[#1D4E89]">
                        {selectedGame === 'wolf' ? wolfHud.score : lassoHud.score}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#EFE9DC]">
                      <p className="text-xs text-[#6B5E53]">
                        {selectedGame === 'wolf' ? 'Хүрсэн үе' : 'Барьсан адуу'}
                      </p>
                      <p className="font-mono-num text-xl font-bold text-[#1F1A17]">
                        {selectedGame === 'wolf'
                          ? `${wolfHud.wave} / 3`
                          : `${lassoHud.caught} / ${lassoHud.target}`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-start="true"
                    onClick={() => startGame(selectedGame)}
                    className="mt-5 w-full py-3 px-6 text-sm font-semibold text-white bg-[#1D4E89] hover:bg-[#163C6B] rounded-lg cursor-pointer"
                  >
                    Дахин тоглох
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile / Touch Controls Strip */}
          <div className="px-4 py-3 bg-[#2B221C] border-t border-[#46382E] flex flex-wrap items-center justify-between gap-3 text-[#E2D9C8]">
            {selectedGame === 'wolf' ? (
              <>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { label: '←', x: -1, y: 0, name: 'Зүүн тийш' },
                      { label: '↑', x: 0, y: -1, name: 'Дээш' },
                      { label: '↓', x: 0, y: 1, name: 'Доош' },
                      { label: '→', x: 1, y: 0, name: 'Баруун тийш' },
                    ] as const
                  ).map((dir) => (
                    <button
                      key={dir.name}
                      type="button"
                      aria-label={dir.name}
                      onPointerDown={() => (touchDirRef.current = { x: dir.x, y: dir.y })}
                      onPointerUp={() => (touchDirRef.current = { x: 0, y: 0 })}
                      onPointerLeave={() => (touchDirRef.current = { x: 0, y: 0 })}
                      className="w-10 h-10 rounded-lg bg-[#3A2E26] active:bg-[#1D4E89] text-white font-bold cursor-pointer select-none"
                    >
                      {dir.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (phase === 'playing') swingQueuedRef.current = true;
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#A65E2E] hover:bg-[#8E4F25] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Уургадах (Space)
                </button>
              </>
            ) : (
              <div className="w-full flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (phase === 'playing') jumpQueuedRef.current = true;
                  }}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-[#3A2E26] active:bg-[#1D4E89] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Харайх (Space / W)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (phase === 'playing') lassoQueuedRef.current = true;
                  }}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-[#A65E2E] hover:bg-[#8E4F25] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Уурга шидэх (E / Click)
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* GAME 3: SHAGAI FOUR-FORTUNE TOSS */
        <div className="mt-6 p-6 sm:p-8 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#1F1A17]">
                Шагай наадах — Дөрвөн бэрх
              </h2>
              <p className="text-sm text-[#4E4339] mt-1">
                Дөрвөн шагайг орхиж Морь, Тэмээ, Хонь, Ямаа дөрвүүл буух “Дөрвөн бэрх” хийморийг үзээрэй.
              </p>
            </div>
            <div className="text-sm font-mono-num text-[#594D42] shrink-0">
              Нийт хаялт: {shagaiThrows} · Дөрвөн бэрх: {shagaiFourCount}
            </div>
          </div>

          <div className="flex justify-center">
            <canvas
              ref={shagaiCanvasRef}
              width={560}
              height={260}
              data-testid="shagai-canvas"
              className="pixel-canvas w-full max-w-[560px] rounded-xl border border-[#DED4C3]"
            />
          </div>

          <div className="mt-6 flex flex-col items-center text-center">
            <h3
              className={`font-display text-2xl sm:text-3xl font-bold ${
                shagaiOutcome.isFourBerkh ? 'text-[#1D4E89]' : 'text-[#1F1A17]'
              }`}
            >
              {shagaiOutcome.title}
            </h3>
            <p className="mt-2 text-sm sm:text-base text-[#4E4339] max-w-lg leading-relaxed">
              {shagaiOutcome.fortuneText}
            </p>
            <button
              type="button"
              disabled={shagaiRolling}
              onClick={throwShagai}
              className="mt-5 px-7 py-3 text-sm font-semibold text-white bg-[#1D4E89] hover:bg-[#163C6B] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {shagaiRolling ? 'Шагай эргэж байна...' : 'Шагай орхих'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
