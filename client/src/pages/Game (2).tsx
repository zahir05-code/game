import { GameCanvas } from "@/components/GameCanvas";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function Game() {
  return (
    <div className="fixed inset-0 bg-black overflow-hidden flex flex-col">
      {/* Minimal Header */}
      <div className="absolute top-4 left-4 z-50">
        <Link href="/">
          <Button variant="ghost" size="icon" className="rounded-full bg-black/50 text-white/50 hover:text-white hover:bg-black/80 backdrop-blur-sm border border-white/10">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
      </div>

      {/* Main Game Container */}
      <div className="flex-1 relative w-full h-full max-w-lg mx-auto bg-gray-900 border-x border-white/5 shadow-2xl">
        <GameCanvas />
        
        {/* CRT Overlay Effect for Game Container */}
        <div className="absolute inset-0 pointer-events-none scanlines opacity-50 mix-blend-overlay"></div>
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/40 to-transparent h-32 bottom-0"></div>
      </div>
    </div>
  );
}
