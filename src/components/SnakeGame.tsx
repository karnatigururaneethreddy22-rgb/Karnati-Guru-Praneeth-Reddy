import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, RotateCcw, Play, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 70;

type Point = { x: number; y: number };

export function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  
  const directionRef = useRef(direction);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setFood(generateFood(INITIAL_SNAKE));
    setIsPaused(false);
    setHasStarted(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && hasStarted) {
        setIsPaused(p => !p);
        return;
      }

      if (gameOver || isPaused) return;

      const currentDir = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) directionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, isPaused, hasStarted]);

  useEffect(() => {
    if (gameOver || isPaused || !hasStarted) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const currentDir = directionRef.current;
        const newHead = {
          x: head.x + currentDir.x,
          y: head.y + currentDir.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        setDirection(currentDir);
        return newSnake;
      });
    };

    const gameLoop = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameLoop);
  }, [gameOver, isPaused, hasStarted, food, generateFood, highScore]);

  return (
    <div className="flex flex-col items-center">
      <div className="flex justify-between w-full max-w-[400px] mb-4 px-4">
        <div className="flex items-center gap-2">
          <div 
            className="text-neon-green text-shadow-neon-green font-digital text-4xl glitch-text"
            data-text={`SCORE: ${score.toString().padStart(4, '0')}`}
          >
            SCORE: {score.toString().padStart(4, '0')}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-neon-pink drop-shadow-[0_0_8px_rgba(255,0,255,0.8)]" />
          <div 
            className="text-neon-pink text-shadow-neon-pink font-digital text-4xl glitch-text"
            data-text={`HI: ${highScore.toString().padStart(4, '0')}`}
          >
            HI: {highScore.toString().padStart(4, '0')}
          </div>
        </div>
      </div>

      <div className="relative bg-dark-surface border-2 border-neon-blue box-shadow-neon-blue rounded-lg p-2">
        <div 
          className="relative bg-black rounded"
          style={{ 
            width: `${GRID_SIZE * 20}px`, 
            height: `${GRID_SIZE * 20}px`,
            backgroundImage: 'linear-gradient(#1a1a1a 1px, transparent 1px), linear-gradient(90deg, #1a1a1a 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }}
        >
          {/* Food */}
          <div 
            className="absolute w-5 h-5 bg-neon-pink rounded-full box-shadow-neon-pink"
            style={{ 
              left: `${food.x * 20}px`, 
              top: `${food.y * 20}px`,
              transform: 'scale(0.8)'
            }}
          />

          {/* Snake */}
          {snake.map((segment, index) => {
            const isHead = index === 0;
            const fraction = index / snake.length;
            const opacity = isHead ? 1 : Math.max(0.2, 1 - fraction);
            const scale = isHead ? 0.95 : Math.max(0.4, 0.85 - fraction * 0.4);
            
            return (
              <div 
                key={`${segment.x}-${segment.y}-${index}`}
                className="absolute w-5 h-5 bg-neon-green box-shadow-neon-green rounded-sm transition-all duration-75"
                style={{ 
                  left: `${segment.x * 20}px`, 
                  top: `${segment.y * 20}px`,
                  transform: `scale(${scale})`,
                  opacity: opacity,
                  zIndex: 100 - index
                }}
              />
            );
          })}

          {/* Overlays */}
          {(!hasStarted || gameOver || isPaused) && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center rounded z-20">
              {!hasStarted ? (
                <button 
                  onClick={resetGame}
                  className="flex flex-col items-center gap-3 text-neon-green hover:text-white transition-colors group"
                >
                  <div className="w-16 h-16 rounded-full border-2 border-neon-green flex items-center justify-center group-hover:bg-neon-green/20 box-shadow-neon-green">
                    <Play className="w-8 h-8 ml-1" />
                  </div>
                  <span className="font-mono text-xl text-shadow-neon-green">START GAME</span>
                </button>
              ) : gameOver ? (
                <div className="flex flex-col items-center gap-4">
                  <h2 className="text-4xl font-bold text-neon-pink text-shadow-neon-pink mb-2">GAME OVER</h2>
                  <button 
                    onClick={resetGame}
                    className="flex items-center gap-2 px-6 py-3 bg-dark-surface border border-neon-blue text-neon-blue rounded-full hover:bg-neon-blue/10 box-shadow-neon-blue transition-all"
                  >
                    <RotateCcw className="w-5 h-5" />
                    <span className="font-mono font-bold">PLAY AGAIN</span>
                  </button>
                </div>
              ) : isPaused ? (
                <div className="flex flex-col items-center gap-4">
                  <h2 className="text-4xl font-bold text-neon-blue text-shadow-neon-blue mb-2">PAUSED</h2>
                  <button 
                    onClick={() => setIsPaused(false)}
                    className="flex items-center gap-2 px-6 py-3 bg-dark-surface border border-neon-green text-neon-green rounded-full hover:bg-neon-green/10 box-shadow-neon-green transition-all"
                  >
                    <Play className="w-5 h-5" />
                    <span className="font-mono font-bold">RESUME</span>
                  </button>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-8 flex flex-col items-center gap-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center gap-1">
              <div className="w-8 h-8 flex items-center justify-center border border-neon-blue text-neon-blue rounded box-shadow-neon-blue font-digital text-xl">W</div>
              <div className="flex gap-1">
                <div className="w-8 h-8 flex items-center justify-center border border-neon-blue text-neon-blue rounded box-shadow-neon-blue font-digital text-xl">A</div>
                <div className="w-8 h-8 flex items-center justify-center border border-neon-blue text-neon-blue rounded box-shadow-neon-blue font-digital text-xl">S</div>
                <div className="w-8 h-8 flex items-center justify-center border border-neon-blue text-neon-blue rounded box-shadow-neon-blue font-digital text-xl">D</div>
              </div>
            </div>
            <span className="text-neon-blue text-shadow-neon-blue font-digital text-xl mx-1">OR</span>
            <div className="flex flex-col items-center gap-1">
              <div className="w-8 h-8 flex items-center justify-center border border-neon-blue text-neon-blue rounded box-shadow-neon-blue"><ArrowUp className="w-5 h-5" /></div>
              <div className="flex gap-1">
                <div className="w-8 h-8 flex items-center justify-center border border-neon-blue text-neon-blue rounded box-shadow-neon-blue"><ArrowLeft className="w-5 h-5" /></div>
                <div className="w-8 h-8 flex items-center justify-center border border-neon-blue text-neon-blue rounded box-shadow-neon-blue"><ArrowDown className="w-5 h-5" /></div>
                <div className="w-8 h-8 flex items-center justify-center border border-neon-blue text-neon-blue rounded box-shadow-neon-blue"><ArrowRight className="w-5 h-5" /></div>
              </div>
            </div>
          </div>
          <span className="text-neon-blue text-shadow-neon-blue font-digital text-2xl tracking-widest">MOVE</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="h-8 px-16 flex items-center justify-center border border-neon-pink text-neon-pink rounded box-shadow-neon-pink font-digital text-xl">
            SPACE
          </div>
          <span className="text-neon-pink text-shadow-neon-pink font-digital text-2xl tracking-widest">PAUSE</span>
        </div>
      </div>
    </div>
  );
}
