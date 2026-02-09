import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ScoreBoard } from "@/components/ScoreBoard";
import { Gamepad2, PlayCircle } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background scanlines flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="relative z-10 max-w-md w-full space-y-8 flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-block px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-mono uppercase tracking-widest mb-4">
            System Online v1.0
          </div>
          <h1 className="text-5xl md:text-7xl font-display tracking-tight text-white mb-2 leading-none">
            ARKANOID
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary mt-2">
              AI EDITION
            </span>
          </h1>
          <p className="text-muted-foreground font-mono text-sm max-w-xs mx-auto">
            Break the blocks. Defeat the algorithm. Secure your legacy on the global leaderboard.
          </p>
        </div>

        {/* CTA */}
        <div className="w-full space-y-4">
          <Link href="/game" className="w-full block">
            <Button className="w-full h-16 text-xl font-display uppercase tracking-wider bg-gradient-to-r from-primary to-primary/80 hover:to-primary text-black font-bold shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:shadow-[0_0_30px_rgba(0,255,255,0.6)] hover:scale-[1.02] transition-all duration-300">
              <PlayCircle className="mr-2 w-6 h-6" /> Start Game
            </Button>
          </Link>
          
          <Button variant="outline" className="w-full border-white/10 hover:bg-white/5 hover:text-white uppercase font-mono text-xs tracking-widest opacity-50 hover:opacity-100 transition-opacity">
            <Gamepad2 className="mr-2 w-4 h-4" /> How to Play
          </Button>
        </div>

        {/* Leaderboard */}
        <div className="w-full pt-8 border-t border-white/5">
          <ScoreBoard />
        </div>
        
      </div>
      
      {/* Footer */}
      <footer className="absolute bottom-4 text-center w-full text-[10px] text-white/20 font-mono uppercase">
        Use Mouse or Touch to move paddle • Tap to launch
      </footer>
    </div>
  );
}
