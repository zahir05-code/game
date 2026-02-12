import { useScores } from "@/hooks/use-scores";
import { Trophy, Medal, Crown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function ScoreBoard() {
  const { data: scores, isLoading } = useScores();

  if (isLoading) {
    return (
      <div className="space-y-3 p-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-10 w-full bg-primary/10 rounded-none" />
        ))}
      </div>
    );
  }

  return (
    <div className="bg-card/50 backdrop-blur-md border border-primary/30 rounded-lg p-6 w-full max-w-md mx-auto shadow-lg shadow-primary/10">
      <h3 className="text-xl text-center mb-6 text-primary flex items-center justify-center gap-2">
        <Trophy className="w-5 h-5 text-accent" />
        Top Commanders
      </h3>
      
      <div className="space-y-1">
        {scores?.map((entry, index) => (
          <div 
            key={entry.id}
            className={`
              flex items-center justify-between p-3 rounded 
              transition-colors hover:bg-primary/5
              ${index === 0 ? 'bg-accent/10 border border-accent/30 text-accent' : 'border-b border-border/50'}
            `}
          >
            <div className="flex items-center gap-3">
              <span className={`
                w-6 h-6 flex items-center justify-center font-bold font-display
                ${index === 0 ? 'text-accent' : 'text-muted-foreground'}
              `}>
                {index === 0 && <Crown className="w-4 h-4" />}
                {index === 1 && <Medal className="w-4 h-4 text-gray-300" />}
                {index === 2 && <Medal className="w-4 h-4 text-orange-400" />}
                {index > 2 && index + 1}
              </span>
              <span className="font-semibold tracking-wider truncate max-w-[120px]">
                {entry.username}
              </span>
            </div>
            <div className="text-right">
              <div className="font-display font-bold">{entry.score.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground uppercase">Stage {entry.stage}</div>
            </div>
          </div>
        ))}
        
        {(!scores || scores.length === 0) && (
          <div className="text-center py-8 text-muted-foreground">
            No records yet. Be the first!
          </div>
        )}
      </div>
    </div>
  );
}
