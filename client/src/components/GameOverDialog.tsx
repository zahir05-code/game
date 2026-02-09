import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSubmitScore } from "@/hooks/use-scores";
import { Loader2, RotateCcw, Home } from "lucide-react";
import { useLocation } from "wouter";

interface GameOverDialogProps {
  score: number;
  stage: number;
  onRestart: () => void;
}

export function GameOverDialog({ score, stage, onRestart }: GameOverDialogProps) {
  const [username, setUsername] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { mutate: submitScore, isPending } = useSubmitScore();
  const [, setLocation] = useLocation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    
    submitScore(
      { username: username.toUpperCase(), score, stage },
      {
        onSuccess: () => setSubmitted(true),
      }
    );
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-300">
      <div className="bg-card border-2 border-destructive p-8 rounded-2xl w-full max-w-sm text-center shadow-[0_0_50px_rgba(255,0,0,0.3)]">
        <h2 className="text-4xl font-display text-destructive mb-2 animate-pulse">GAME OVER</h2>
        <p className="text-muted-foreground mb-6 uppercase tracking-widest text-sm">System Failure</p>
        
        <div className="bg-background/50 p-4 rounded-xl border border-white/10 mb-8">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-muted-foreground uppercase">Final Score</div>
              <div className="text-2xl font-display text-primary">{score.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground uppercase">Stage Reached</div>
              <div className="text-2xl font-display text-secondary">{stage}</div>
            </div>
          </div>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="mb-6 space-y-4">
            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-muted-foreground">Enter Initials</label>
              <Input 
                autoFocus
                placeholder="AAA" 
                maxLength={3}
                value={username}
                onChange={(e) => setUsername(e.target.value.toUpperCase())}
                className="text-center font-display text-2xl tracking-[0.5em] bg-background border-primary/50 focus:border-primary h-14 uppercase placeholder:text-muted/20"
              />
            </div>
            <Button 
              type="submit" 
              disabled={isPending || !username}
              className="w-full h-12 text-lg font-display uppercase bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105 transition-all"
            >
              {isPending ? <Loader2 className="animate-spin" /> : "Submit Record"}
            </Button>
          </form>
        ) : (
          <div className="mb-8 p-4 bg-primary/10 border border-primary text-primary rounded-xl animate-in fade-in">
            <span className="font-display uppercase text-sm">Score Uploaded</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={() => setLocation("/")} className="h-12 border-white/10 hover:bg-white/5 hover:text-white uppercase font-display text-xs">
            <Home className="mr-2 h-4 w-4" /> Menu
          </Button>
          <Button onClick={onRestart} className="h-12 bg-white text-black hover:bg-gray-200 uppercase font-display text-xs font-bold">
            <RotateCcw className="mr-2 h-4 w-4" /> Retry
          </Button>
        </div>
      </div>
    </div>
  );
}
