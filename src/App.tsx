import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Music, Trophy, Gamepad2, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
  color: string;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

interface Point {
  x: number;
  y: number;
}

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Direction = 'UP';
const GAME_SPEED = 150;

const TRACKS: Track[] = [
  {
    id: 1,
    title: "Cyberpunk Pulse",
    artist: "AI Synth",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    color: "text-cyan-400 shadow-cyan-500/50",
  },
  {
    id: 2,
    title: "Neon Nights",
    artist: "Digital Dreamer",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    color: "text-fuchsia-400 shadow-fuchsia-500/50",
  },
  {
    id: 3,
    title: "Synthwave Sunset",
    artist: "Retro Wave",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    color: "text-yellow-400 shadow-yellow-500/50",
  },
];

export default function App() {
  // --- Music State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- Game State ---
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);

  const currentTrack = TRACKS[currentTrackIndex];

  // --- Music Logic ---
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);

  // --- Game Logic ---
  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Check collisions
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE ||
        prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
      ) {
        setIsGameOver(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, isPaused, score, highScore, generateFood]);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': if (direction !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': if (direction !== 'LEFT') setDirection('RIGHT'); break;
        case ' ': 
          if (isGameOver) resetGame();
          else setIsPaused(p => !p);
          break;
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction, isGameOver]);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-fuchsia-500 selection:text-white flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-fuchsia-500/10 blur-[120px] rounded-full" />
      </div>

      {/* Header */}
      <header className="mb-8 text-center z-10">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-black tracking-tighter uppercase italic"
        >
          Neon <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">Rhythm</span> Snake
        </motion.h1>
        <p className="text-xs uppercase tracking-[0.3em] text-white/40 mt-2">Vibe & Survive</p>
      </header>

      <main className="flex flex-col lg:flex-row gap-8 items-center justify-center z-10 w-full max-w-6xl">
        
        {/* Game Area */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-fuchsia-500 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative bg-[#0a0a0a] border border-white/10 rounded-xl p-4 shadow-2xl">
            {/* Scoreboard */}
            <div className="flex justify-between items-center mb-4 px-2">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-400" />
                <span className="font-mono text-sm tracking-widest text-white/60">BEST: {highScore}</span>
              </div>
              <div className="flex items-center gap-2">
                <Gamepad2 className="w-4 h-4 text-cyan-400" />
                <span className="font-mono text-xl font-bold text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
                  {score.toString().padStart(4, '0')}
                </span>
              </div>
            </div>

            {/* Game Grid */}
            <div 
              className="grid gap-px bg-white/5 border border-white/5"
              style={{ 
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                width: 'min(80vw, 400px)',
                height: 'min(80vw, 400px)'
              }}
            >
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                const x = i % GRID_SIZE;
                const y = Math.floor(i / GRID_SIZE);
                const isSnake = snake.some(s => s.x === x && s.y === y);
                const isHead = snake[0].x === x && snake[0].y === y;
                const isFood = food.x === x && food.y === y;

                return (
                  <div 
                    key={i}
                    className={`
                      relative transition-all duration-200
                      ${isSnake ? (isHead ? 'bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.8)] z-10' : 'bg-cyan-600/60') : ''}
                      ${isFood ? 'bg-fuchsia-500 shadow-[0_0_15px_rgba(217,70,239,0.8)] rounded-full scale-75 animate-pulse' : ''}
                    `}
                  />
                );
              })}
            </div>

            {/* Overlays */}
            <AnimatePresence>
              {(isGameOver || isPaused) && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl z-20"
                >
                  {isGameOver ? (
                    <>
                      <h2 className="text-4xl font-black text-fuchsia-500 mb-2 italic">GAME OVER</h2>
                      <p className="text-white/60 mb-6 font-mono">FINAL SCORE: {score}</p>
                      <button 
                        onClick={resetGame}
                        className="px-8 py-3 bg-white text-black font-bold rounded-full hover:bg-cyan-400 transition-colors uppercase tracking-widest text-sm"
                      >
                        Try Again
                      </button>
                    </>
                  ) : (
                    <>
                      <h2 className="text-4xl font-black text-cyan-400 mb-6 italic">PAUSED</h2>
                      <button 
                        onClick={() => setIsPaused(false)}
                        className="px-8 py-3 bg-white text-black font-bold rounded-full hover:bg-fuchsia-500 transition-colors uppercase tracking-widest text-sm"
                      >
                        Resume
                      </button>
                      <p className="mt-4 text-white/40 text-[10px] uppercase tracking-widest">Press SPACE to play</p>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Music Player */}
        <div className="w-full max-w-sm">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 shadow-2xl relative overflow-hidden group">
            {/* Visualizer Mock */}
            <div className="absolute top-0 left-0 w-full h-1 flex items-end gap-0.5 opacity-50">
              {Array.from({ length: 60 }).map((_, i) => (
                <motion.div 
                  key={i}
                  animate={{ 
                    height: isPlaying ? [
                      Math.random() * 8 + 2, 
                      Math.random() * 16 + 4, 
                      Math.random() * 8 + 2
                    ] : 4 
                  }}
                  transition={{ 
                    duration: 0.3 + Math.random() * 0.4, 
                    repeat: Infinity, 
                    delay: i * 0.02 
                  }}
                  className={`flex-1 ${currentTrack.color.split(' ')[0].replace('text-', 'bg-')}`}
                />
              ))}
            </div>

            <div className="flex items-start justify-between mb-8 pt-4">
              <div>
                <motion.div 
                  key={currentTrack.id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="flex items-center gap-2 mb-1"
                >
                  <Music className={`w-4 h-4 ${currentTrack.color.split(' ')[0]}`} />
                  <span className="text-[10px] uppercase tracking-[0.3em] text-white/40 font-bold">Now Playing</span>
                </motion.div>
                <motion.h3 
                  key={`title-${currentTrack.id}`}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="text-2xl font-bold tracking-tight"
                >
                  {currentTrack.title}
                </motion.h3>
                <p className="text-white/40 text-sm">{currentTrack.artist}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 ${isPlaying ? 'animate-spin-slow' : ''}`}>
                <Volume2 className="w-6 h-6 text-white/20" />
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between gap-4">
              <button 
                onClick={prevTrack}
                className="p-3 rounded-full hover:bg-white/5 text-white/60 hover:text-white transition-all"
              >
                <SkipBack className="w-6 h-6" />
              </button>
              
              <button 
                onClick={togglePlay}
                className={`
                  w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300
                  ${isPlaying 
                    ? 'bg-white text-black scale-110' 
                    : 'bg-transparent border-2 border-white/20 text-white hover:border-white'
                  }
                `}
              >
                {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
              </button>

              <button 
                onClick={nextTrack}
                className="p-3 rounded-full hover:bg-white/5 text-white/60 hover:text-white transition-all"
              >
                <SkipForward className="w-6 h-6" />
              </button>
            </div>

            {/* Progress Bar Mock */}
            <div className="mt-8">
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  animate={{ width: isPlaying ? '100%' : '30%' }}
                  transition={{ duration: 180, ease: "linear" }}
                  className={`h-full bg-gradient-to-r from-cyan-400 to-fuchsia-500`}
                />
              </div>
              <div className="flex justify-between mt-2 text-[10px] font-mono text-white/20 uppercase tracking-widest">
                <span>0:42</span>
                <span>3:15</span>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/5">
            <h4 className="text-[10px] uppercase tracking-widest text-white/40 font-bold mb-3">Controls</h4>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="flex items-center gap-2 text-white/60">
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded border border-white/10 text-white">ARROWS</kbd>
                <span>MOVE</span>
              </div>
              <div className="flex items-center gap-2 text-white/60">
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded border border-white/10 text-white">SPACE</kbd>
                <span>PAUSE</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Hidden Audio Element */}
      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onEnded={nextTrack}
      />

      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
}
