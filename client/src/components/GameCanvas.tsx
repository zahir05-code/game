import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { GameOverDialog } from "./GameOverDialog";
import { Button } from "@/components/ui/button";
import { Pause, Play } from "lucide-react";

// === GAME CONSTANTS ===
const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 16;
const PADDLE_OFFSET = 50;
const BALL_RADIUS = 10;
const BALL_SPEED_BASE = 6;
const BLOCK_ROWS = 5;
const BLOCK_COLS = 8;
const BLOCK_PADDING = 8;
const BLOCK_HEIGHT = 25;

const COLORS = [
  "#ef4444", // red-500
  "#f97316", // orange-500
  "#eab308", // yellow-500
  "#22c55e", // green-500
  "#3b82f6", // blue-500
  "#a855f7", // purple-500
];

type GameState = "MENU" | "PLAYING" | "PAUSED" | "GAME_OVER" | "VICTORY";

interface Block {
  x: number;
  y: number;
  width: number;
  height: number;
  active: boolean;
  color: string;
}

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Game State Refs (Mutable for performance)
  const gameStateRef = useRef<GameState>("MENU");
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const stageRef = useRef(1);
  const paddleRef = useRef({ x: 0, width: PADDLE_WIDTH });
  const ballRef = useRef({ x: 0, y: 0, dx: 0, dy: 0, speed: BALL_SPEED_BASE, active: false });
  const blocksRef = useRef<Block[]>([]);
  const animationFrameRef = useRef<number>();
  
  // React State for UI
  const [uiState, setUiState] = useState<GameState>("MENU");
  const [stats, setStats] = useState({ score: 0, lives: 3, stage: 1 });

  // === INIT ===
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      if (!containerRef.current || !canvas) return;
      // Fit to container but maintain reasonable aspect for mobile portrait
      const { width, height } = containerRef.current.getBoundingClientRect();
      canvas.width = width;
      canvas.height = height;
      
      // Reset paddle to center
      paddleRef.current.x = width / 2 - PADDLE_WIDTH / 2;
    };

    window.addEventListener("resize", resize);
    resize();
    initLevel();

    // Loop
    const loop = () => {
      update(canvas);
      draw(ctx, canvas);
      if (gameStateRef.current !== "GAME_OVER") {
        animationFrameRef.current = requestAnimationFrame(loop);
      }
    };
    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", resize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  // === GAME LOGIC ===
  const initLevel = (keepScore = false) => {
    if (!canvasRef.current) return;
    const { width } = canvasRef.current;

    // Reset ball
    ballRef.current = {
      x: width / 2,
      y: canvasRef.current.height - PADDLE_OFFSET - 30,
      dx: 0,
      dy: 0,
      speed: BALL_SPEED_BASE + (stageRef.current * 0.5),
      active: false
    };

    // Reset paddle
    paddleRef.current.x = width / 2 - PADDLE_WIDTH / 2;

    // Create blocks
    const newBlocks: Block[] = [];
    const blockWidth = (width - (BLOCK_PADDING * (BLOCK_COLS + 1))) / BLOCK_COLS;
    
    for (let r = 0; r < BLOCK_ROWS; r++) {
      for (let c = 0; c < BLOCK_COLS; c++) {
        newBlocks.push({
          x: BLOCK_PADDING + c * (blockWidth + BLOCK_PADDING),
          y: BLOCK_PADDING + r * (BLOCK_HEIGHT + BLOCK_PADDING) + 50, // Top offset
          width: blockWidth,
          height: BLOCK_HEIGHT,
          active: true,
          color: COLORS[r % COLORS.length]
        });
      }
    }
    blocksRef.current = newBlocks;

    if (!keepScore) {
      scoreRef.current = 0;
      livesRef.current = 3;
      stageRef.current = 1;
    }
    
    syncStats();
  };

  const syncStats = () => {
    setStats({
      score: scoreRef.current,
      lives: livesRef.current,
      stage: stageRef.current
    });
  };

  const update = (canvas: HTMLCanvasElement) => {
    if (gameStateRef.current !== "PLAYING") return;

    const ball = ballRef.current;
    const paddle = paddleRef.current;

    // Move ball
    if (ball.active) {
      ball.x += ball.dx;
      ball.y += ball.dy;

      // Wall collisions
      if (ball.x + ball.dx > canvas.width - BALL_RADIUS || ball.x + ball.dx < BALL_RADIUS) {
        ball.dx = -ball.dx;
      }
      if (ball.y + ball.dy < BALL_RADIUS) {
        ball.dy = -ball.dy;
      }
      
      // Paddle collision
      if (
        ball.y + BALL_RADIUS >= canvas.height - PADDLE_OFFSET - PADDLE_HEIGHT &&
        ball.y - BALL_RADIUS <= canvas.height - PADDLE_OFFSET &&
        ball.x >= paddle.x &&
        ball.x <= paddle.x + paddle.width
      ) {
        // Calculate impact point (-1 to 1)
        let collidePoint = ball.x - (paddle.x + paddle.width / 2);
        collidePoint = collidePoint / (paddle.width / 2);
        
        // Angle variation based on impact point
        const angle = collidePoint * (Math.PI / 3); // Max 60 degrees
        
        ball.dx = ball.speed * Math.sin(angle);
        ball.dy = -ball.speed * Math.cos(angle);
        
        // Speed up slightly on every paddle hit
        ball.speed = Math.min(ball.speed * 1.02, 12); 
      }

      // Block collisions
      let hitBlock = false;
      let activeBlocks = 0;
      
      blocksRef.current.forEach(block => {
        if (!block.active) return;
        activeBlocks++;
        if (hitBlock) return; // Handle one collision per frame to prevent tunneling weirdness

        if (
          ball.x > block.x &&
          ball.x < block.x + block.width &&
          ball.y > block.y &&
          ball.y < block.y + block.height
        ) {
          block.active = false;
          ball.dy = -ball.dy;
          hitBlock = true;
          scoreRef.current += 100 * stageRef.current;
          syncStats();
        }
      });

      // Level Clear
      if (activeBlocks === 0 && !hitBlock) { // Wait for last block hit processing
        stageRef.current += 1;
        gameStateRef.current = "VICTORY"; // Temp state to trigger effect
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
        setTimeout(() => {
          gameStateRef.current = "PLAYING";
          initLevel(true); // Keep score
        }, 2000);
      }

      // Floor collision (Death)
      if (ball.y > canvas.height) {
        livesRef.current -= 1;
        syncStats();
        if (livesRef.current <= 0) {
          gameStateRef.current = "GAME_OVER";
          setUiState("GAME_OVER");
        } else {
          ball.active = false;
          ball.x = paddle.x + paddle.width / 2;
          ball.y = canvas.height - PADDLE_OFFSET - 30;
        }
      }
    } else {
      // Ball follows paddle when not active
      ball.x = paddle.x + paddle.width / 2;
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    // Clear
    ctx.fillStyle = "#0a0a0f"; // Matches CSS --background
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (Subtle)
    ctx.strokeStyle = "rgba(0, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    // Draw Blocks
    blocksRef.current.forEach(block => {
      if (!block.active) return;
      ctx.fillStyle = block.color;
      // Neon glow effect
      ctx.shadowColor = block.color;
      ctx.shadowBlur = 10;
      ctx.fillRect(block.x, block.y, block.width, block.height);
      ctx.shadowBlur = 0; // Reset
      
      // Bevel
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.fillRect(block.x, block.y, block.width, 4);
    });

    // Draw Paddle
    const paddle = paddleRef.current;
    ctx.fillStyle = "cyan";
    ctx.shadowColor = "cyan";
    ctx.shadowBlur = 15;
    ctx.fillRect(paddle.x, canvas.height - PADDLE_OFFSET, paddle.width, PADDLE_HEIGHT);
    ctx.shadowBlur = 0;

    // Draw Ball
    const ball = ballRef.current;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.closePath();
    ctx.shadowBlur = 0;
  };

  // === INPUT HANDLERS ===
  const handleInput = (clientX: number) => {
    if (gameStateRef.current === "PAUSED" || gameStateRef.current === "GAME_OVER") return;
    
    if (!canvasRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    
    let x = (clientX - rect.left) * scaleX - PADDLE_WIDTH / 2;
    
    // Clamp
    x = Math.max(0, Math.min(canvasRef.current.width - PADDLE_WIDTH, x));
    paddleRef.current.x = x;
  };

  const handleTap = () => {
    if (gameStateRef.current === "MENU") {
      gameStateRef.current = "PLAYING";
      setUiState("PLAYING");
    } else if (gameStateRef.current === "PLAYING" && !ballRef.current.active) {
      ballRef.current.active = true;
      ballRef.current.dy = -ballRef.current.speed;
      // Random slight angle start
      ballRef.current.dx = (Math.random() * 2 - 1) * ballRef.current.speed * 0.5;
    }
  };

  const handleRestart = () => {
    initLevel(false);
    gameStateRef.current = "PLAYING";
    setUiState("PLAYING");
    // Resume loop if it stopped
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    const loop = () => {
        if(canvasRef.current) {
            update(canvasRef.current);
            draw(canvasRef.current.getContext('2d')!, canvasRef.current);
        }
        if (gameStateRef.current !== "GAME_OVER") {
            animationFrameRef.current = requestAnimationFrame(loop);
        }
    };
    loop();
  };

  const togglePause = () => {
    if (gameStateRef.current === "PLAYING") {
      gameStateRef.current = "PAUSED";
      setUiState("PAUSED");
    } else if (gameStateRef.current === "PAUSED") {
      gameStateRef.current = "PLAYING";
      setUiState("PLAYING");
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-black select-none touch-none">
      {/* UI Overlay */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 flex justify-between items-start pointer-events-none">
        <div>
          <div className="text-xs text-muted-foreground uppercase tracking-widest">Score</div>
          <div className="text-2xl font-display text-primary drop-shadow-[0_0_5px_rgba(0,255,255,0.5)]">
            {stats.score.toLocaleString()}
          </div>
        </div>
        
        <div className="flex flex-col items-center">
             <div className="text-xs text-muted-foreground uppercase tracking-widest">Stage</div>
             <div className="text-xl font-display text-secondary">{stats.stage}</div>
        </div>

        <div className="text-right">
          <div className="text-xs text-muted-foreground uppercase tracking-widest">Lives</div>
          <div className="flex gap-1 justify-end">
            {[...Array(Math.max(0, stats.lives))].map((_, i) => (
              <div key={i} className="w-3 h-3 bg-red-500 rounded-full shadow-[0_0_8px_red]" />
            ))}
          </div>
        </div>
      </div>

      {/* Start Message */}
      {uiState === "MENU" && (
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
          <div className="text-center animate-pulse">
            <h2 className="text-white/50 text-sm uppercase tracking-[0.5em] mb-2">Ready Player One</h2>
            <p className="text-primary text-lg font-display uppercase">Tap to Start</p>
          </div>
        </div>
      )}

      {/* Game Over Dialog */}
      {uiState === "GAME_OVER" && (
        <GameOverDialog score={stats.score} stage={stats.stage} onRestart={handleRestart} />
      )}

      {/* Pause Overlay */}
      {uiState === "PAUSED" && (
        <div className="absolute inset-0 z-30 bg-black/40 backdrop-blur-sm flex items-center justify-center">
            <h1 className="text-6xl font-display text-white tracking-widest">PAUSED</h1>
        </div>
      )}

      {/* Canvas Container */}
      <div 
        ref={containerRef}
        className="flex-1 w-full relative touch-none cursor-none"
        onMouseMove={(e) => handleInput(e.clientX)}
        onTouchMove={(e) => handleInput(e.touches[0].clientX)}
        onMouseDown={handleTap}
        onTouchStart={handleTap}
      >
        <canvas ref={canvasRef} className="block w-full h-full" />
      </div>

      {/* Controls (Mobile Friendly) */}
      <div className="absolute bottom-6 right-6 z-20">
         {uiState !== "GAME_OVER" && uiState !== "MENU" && (
            <Button 
                variant="outline" 
                size="icon" 
                onClick={(e) => { e.stopPropagation(); togglePause(); }}
                className="bg-black/50 border-white/20 hover:bg-white/10 rounded-full w-12 h-12"
            >
                {uiState === "PAUSED" ? <Play className="fill-white" /> : <Pause className="fill-white" />}
            </Button>
         )}
      </div>
    </div>
  );
}
