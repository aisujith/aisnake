import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Trophy, RefreshCw, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Direction, Point } from '../types';

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Direction = 'UP';
const GAME_SPEED = 100;

export const SnakeGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood({ x: 5, y: 5 });
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction !== 'DOWN') setDirection('UP');
          break;
        case 'ArrowDown':
          if (direction !== 'UP') setDirection('DOWN');
          break;
        case 'ArrowLeft':
          if (direction !== 'RIGHT') setDirection('LEFT');
          break;
        case 'ArrowRight':
          if (direction !== 'LEFT') setDirection('RIGHT');
          break;
        case ' ':
          setIsPaused(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (isGameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };
        switch (direction) {
          case 'UP': head.y -= 1; break;
          case 'DOWN': head.y += 1; break;
          case 'LEFT': head.x -= 1; break;
          case 'RIGHT': head.x += 1; break;
        }

        // Collision Check (Walls)
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          setIsGameOver(true);
          return prevSnake;
        }

        // Collision Check (Self)
        if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
          setIsGameOver(true);
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Food Check
        if (head.x === food.x && head.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameInterval);
  }, [direction, food, isGameOver, isPaused, generateFood]);

  useEffect(() => {
    if (score > highScore) setHighScore(score);
  }, [score, highScore]);

  // Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tileSize = canvas.width / GRID_SIZE;

    // Clear background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
       ctx.beginPath(); ctx.moveTo(i * tileSize, 0); ctx.lineTo(i * tileSize, canvas.height); ctx.stroke();
       ctx.beginPath(); ctx.moveTo(0, i * tileSize); ctx.lineTo(canvas.width, i * tileSize); ctx.stroke();
    }

    // Draw food
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#ff00ff';
    ctx.fillStyle = '#ff00ff';
    ctx.beginPath();
    ctx.arc(food.x * tileSize + tileSize / 2, food.y * tileSize + tileSize / 2, tileSize / 3, 0, Math.PI * 2);
    ctx.fill();

    // Draw snake
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#39ff14';
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#39ff14' : `rgba(57, 255, 20, ${0.8 - (index * 0.05)})`;
      const x = segment.x * tileSize + 1;
      const y = segment.y * tileSize + 1;
      const size = tileSize - 2;
      
      ctx.fillRect(x, y, size, size);
    });

    ctx.shadowBlur = 0;
  }, [snake, food]);

  return (
    <div className="relative w-full h-full flex items-center justify-center p-4">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={360}
          height={360}
          className="bg-black"
          id="game-canvas"
        />

        <AnimatePresence>
          {(isGameOver || isPaused) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm"
              id="game-overlay"
            >
              {isGameOver ? (
                <div className="flex flex-col items-center gap-4 text-center px-4">
                  <h2 className="text-3xl font-black text-[#ff00ff] tracking-tighter uppercase italic drop-shadow-[0_0_10px_rgba(255,0,255,0.6)]">
                    System Failure
                  </h2>
                  <button
                    onClick={resetGame}
                    className="flex items-center gap-2 px-6 py-2 bg-[#ff00ff] hover:bg-[#ff00ff]/80 text-black font-bold rounded-full transition-all hover:scale-105"
                    id="restart-btn"
                  >
                    <RefreshCw size={16} /> REBOOT
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4">
                   <h2 className="text-3xl font-black text-[#39ff14] tracking-tighter uppercase italic drop-shadow-[0_0_10px_rgba(57,255,20,0.6)]">
                    Link Ready
                  </h2>
                  <button
                    onClick={() => setIsPaused(false)}
                    className="flex items-center gap-2 px-6 py-2 bg-[#39ff14] hover:bg-[#39ff14]/80 text-black font-bold rounded-full transition-all hover:scale-105"
                    id="resume-btn"
                  >
                    <Play size={16} fill="currentColor" /> INITIALIZE
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="absolute bottom-4 left-0 w-full flex justify-center pointer-events-none">
        <div className="bg-black/60 backdrop-blur-md px-4 py-1 rounded-full border border-white/10 text-[10px] uppercase tracking-tighter text-gray-400">
          Use <span className="text-white font-bold">ARROWS</span> to Maneuver
        </div>
      </div>
    </div>
  );
};
