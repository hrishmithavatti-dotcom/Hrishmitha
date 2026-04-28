import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useInterval } from '../hooks/useInterval';

const BOARD_SIZE = 20;

// Grid cell types
type Point = { x: number; y: number };

const INITIAL_SPEED = 150;
const INITIAL_SNAKE: Point[] = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIR: Point = { x: 0, y: -1 }; // Moving UP

const generateFood = (snake: Point[]): Point => {
  let newFood;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * BOARD_SIZE),
      y: Math.floor(Math.random() * BOARD_SIZE),
    };
    // Ensure food doesn't spawn on the snake body
    const isOnSnake = snake.some(seg => seg.x === newFood!.x && seg.y === newFood!.y);
    if (!isOnSnake) break;
  }
  return newFood;
};

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [dir, setDir] = useState<Point>(INITIAL_DIR);
  // Keep track of the direction we ACTUALLY moved this frame to prevent self-collision via fast double-key presses.
  const lastProcessedDir = useRef<Point>(INITIAL_DIR);
  
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('neonSnakeHighScore');
    return saved ? parseInt(saved, 10) : 0;
  });

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDir(INITIAL_DIR);
    lastProcessedDir.current = INITIAL_DIR;
    setFood(generateFood(INITIAL_SNAKE));
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
    setSpeed(INITIAL_SPEED);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Prevent default scrolling for arrows and space
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === 'Space') {
      if (isGameOver) resetGame();
      else setIsPaused(p => !p);
      return;
    }

    if (isGameOver || isPaused) return;

    const current = lastProcessedDir.current;

    switch (e.code) {
      case 'ArrowUp':
      case 'KeyW':
        if (current.y !== 1) setDir({ x: 0, y: -1 }); break;
      case 'ArrowDown':
      case 'KeyS':
        if (current.y !== -1) setDir({ x: 0, y: 1 }); break;
      case 'ArrowLeft':
      case 'KeyA':
        if (current.x !== 1) setDir({ x: -1, y: 0 }); break;
      case 'ArrowRight':
      case 'KeyD':
        if (current.x !== -1) setDir({ x: 1, y: 0 }); break;
    }
  }, [isGameOver, isPaused]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const gameLoop = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake(prev => {
      const head = prev[0];
      const newHead = { x: head.x + dir.x, y: head.y + dir.y };
      lastProcessedDir.current = dir;

      // 1. Check Wall Collision
      if (newHead.x < 0 || newHead.x >= BOARD_SIZE || newHead.y < 0 || newHead.y >= BOARD_SIZE) {
        setIsGameOver(true);
        return prev;
      }

      // 2. Check Self Collision
      if (prev.some(seg => seg.x === newHead.x && seg.y === newHead.y)) {
        setIsGameOver(true);
        return prev;
      }

      const newSnake = [newHead, ...prev];

      // 3. Check Food Collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => {
          const newScore = s + 10;
          if (newScore > highScore) {
            setHighScore(newScore);
            localStorage.setItem('neonSnakeHighScore', newScore.toString());
          }
          return newScore;
        });
        setSpeed(s => Math.max(50, s - 3)); // Speed up!
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop(); // Remove tail if no food eaten
      }

      return newSnake;
    });
  }, [dir, food, isGameOver, isPaused, highScore]);

  useInterval(gameLoop, isGameOver || isPaused ? null : speed);

  return (
    <div className="flex flex-col items-center select-none font-mono">
      {/* HUD Bar */}
      <div className="w-full flex justify-between items-end mb-4 px-2">
        <div className="flex flex-col">
          <span className="text-cyan-400 text-xs tracking-widest uppercase">Score</span>
          <span className="text-3xl text-white neon-text-cyan">{score.toString().padStart(4, '0')}</span>
        </div>
        <div className="flex flex-col text-right">
          <span className="text-pink-400 text-xs tracking-widest uppercase">High Score</span>
          <span className="text-xl text-white neon-text-pink">{highScore.toString().padStart(4, '0')}</span>
        </div>
      </div>

      {/* Game Board Container */}
      <div 
        className="relative bg-black/60 backdrop-blur border-2 border-cyan-500/40 rounded-xl overflow-hidden shadow-[0_0_30px_theme('colors.cyan.500/20')]"
        style={{ width: 'min(90vw, 400px)', height: 'min(90vw, 400px)' }}
      >
        <div 
          className="absolute inset-0 grid" 
          style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${BOARD_SIZE}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, i) => i).map(i => {
            const x = i % BOARD_SIZE;
            const y = Math.floor(i / BOARD_SIZE);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isBody = snake.some((seg, idx) => idx !== 0 && seg.x === x && seg.y === y);
            const isFood = food.x === x && food.y === y;

            return (
              <div 
                key={i} 
                className={`
                  w-full h-full rounded-[2px] transition-all duration-[50ms]
                  ${isHead ? 'bg-green-400 neon-box-green z-10 scale-105' : ''}
                  ${isBody ? 'bg-green-600/90 border border-green-500/40' : ''}
                  ${isFood ? 'bg-pink-500 neon-box-pink animate-pulse scale-90' : ''}
                  ${!isHead && !isBody && !isFood ? 'border-[0.5px] border-cyan-900/10' : ''}
                `}
              />
            );
          })}
        </div>

        {/* Overlay states */}
        {(isGameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center z-20">
            {isGameOver ? (
              <>
                <h2 className="text-4xl font-bold text-red-500 mb-2 neon-text-pink">GAME OVER</h2>
                <p className="text-cyan-200 mb-6 font-mono">Final Score: {score}</p>
                <button 
                  onClick={resetGame}
                  className="px-6 py-2 bg-cyan-600/20 border border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-black transition-all rounded-full uppercase tracking-widest font-bold shadow-[0_0_10px_theme('colors.cyan.500/50')]"
                >
                  Restart [Space]
                </button>
              </>
            ) : (
              <h2 className="text-3xl font-bold text-cyan-400 mb-2 animate-pulse tracking-widest uppercase">Paused</h2>
            )}
          </div>
        )}
      </div>

      <p className="text-zinc-500 mt-6 text-xs uppercase tracking-widest">Use Arrow Keys/WASD to Move &bull; Space to Pause</p>
    </div>
  );
}
