import { Play, Pause, RotateCcw, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TimerDisplayProps {
  minutes: number;
  seconds: number;
  timeLeft: number;
  mode: "focus" | "break";
  focusDuration: number;
  breakDuration: number;
  isActive: boolean;
  onToggle: () => void;
  onReset: () => void;
  onDurationChange: (val: number) => void;
}

export function TimerDisplay({
  minutes,
  seconds,
  timeLeft,
  mode,
  focusDuration,
  breakDuration,
  isActive,
  onToggle,
  onReset,
  onDurationChange,
}: TimerDisplayProps) {
  const currentTotal = (mode === "focus" ? focusDuration : breakDuration) * 60;
  const progress = (timeLeft / currentTotal) * 100;

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <Badge variant={mode === "focus" ? "default" : "secondary"} className="mb-8 px-4 py-1 text-sm uppercase tracking-wider font-bold">
        {mode === "focus" ? "Focus Mode" : "Break Mode"}
      </Badge>

      <div className="relative w-full aspect-square max-w-[400px] flex flex-col items-center justify-center mb-10 select-none group">
        <div className="text-9xl font-mono font-bold tracking-tighter tabular-nums text-primary mb-8">
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </div>
        
        <div className="w-full h-4 bg-secondary/20 rounded-full overflow-hidden mb-12 relative">
          <div 
            className="absolute inset-y-0 left-0 bg-primary transition-all duration-1000 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex gap-4 w-full">
          {!isActive && (
            <div className="flex-1 flex flex-col gap-2">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50 ml-1">Adjust Time</span>
              <input 
                type="range" 
                min="1" 
                max="60" 
                value={mode === "focus" ? focusDuration : breakDuration}
                onChange={(e) => onDurationChange(parseInt(e.target.value))}
                className="w-full h-2 bg-primary/10 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-6">
        <Button
          size="lg"
          onClick={onToggle}
          className="w-40 rounded-full h-16 text-xl font-bold shadow-xl shadow-primary/20"
        >
          {isActive ? <Pause className="mr-2 h-7 w-7" /> : <Play className="mr-2 h-7 w-7" />}
          {isActive ? "Pause" : "Start"}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={onReset}
          className="w-16 h-16 rounded-full text-muted-foreground hover:bg-primary/5"
        >
          <RotateCcw className="h-7 w-7" />
        </Button>
      </div>
    </div>
  );
}
