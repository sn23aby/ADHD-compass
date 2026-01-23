import { useState, useEffect, useRef } from "react";
import { useTasks } from "@/hooks/use-tasks";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, Timer, Brain, CheckCircle2, Volume2, VolumeX, CloudRain, Flame, Wind, Droplets } from "lucide-react";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";

const AUDIO_SOURCES = {
  rain: "https://assets.mixkit.co/sfx/preview/mixkit-rain-moderate-loop-2393.mp3",
  fire: "https://assets.mixkit.co/sfx/preview/mixkit-crackle-fire-loop-3058.mp3",
  wind: "https://assets.mixkit.co/sfx/preview/mixkit-wind-howling-loop-1158.mp3",
  water: "/assets/water.mp3",
};

export default function Pomodoro() {
  const { data: tasks } = useTasks();
  const { toast } = useToast();
  const [focusDuration, setFocusDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<"focus" | "break">("focus");

  // Update timer when durations change and timer is not active
  useEffect(() => {
    if (!isActive) {
      setTimeLeft((mode === "focus" ? focusDuration : breakDuration) * 60);
    }
  }, [focusDuration, breakDuration, mode, isActive]);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [activeSound, setActiveSound] = useState<keyof typeof AUDIO_SOURCES | null>(null);
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const playAudio = async () => {
      if (activeSound && isActive) {
        try {
          console.log("Attempting to play audio:", activeSound);
          const source = AUDIO_SOURCES[activeSound];
          
          if (audio.src !== source) {
            audio.src = source;
            audio.load();
          }

          // Use a small delay to handle possible rapid toggling
          const playPromise = audio.play();
          if (playPromise !== undefined) {
            await playPromise;
            console.log("Audio playing successfully");
          }
        } catch (err) {
          console.error("Audio playback failed:", err);
        }
      } else {
        audio.pause();
      }
    };

    playAudio();

    // Cleanup on unmount or state change
    return () => {
      audio.pause();
    };
  }, [activeSound, isActive]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0) {
      handleComplete();
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);

  const handleComplete = async () => {
    setIsActive(false);
    playBeep();
    if (mode === "focus") {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });

      if (selectedTaskId) {
        const task = tasks?.find(t => t.id === parseInt(selectedTaskId));
        if (task) {
          try {
            await apiRequest("PUT", `/api/tasks/${selectedTaskId}`, {
              pomodoroSessions: task.pomodoroSessions + 1
            });
            queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
            toast({
              title: "Session Complete!",
              description: "Your focus session has been recorded. Time for a break!",
            });
          } catch (e) {
            toast({
              variant: "destructive",
              title: "Error",
              description: "Could not save session progress.",
            });
          }
        }
      } else {
        toast({
          title: "Great job!",
          description: "Focus session complete. Enjoy your break!",
        });
      }
      setMode("break");
      setTimeLeft(breakDuration * 60);
    } else {
      toast({
        title: "Break over!",
        description: "Ready to focus again?",
      });
      setMode("focus");
      setTimeLeft(focusDuration * 60);
    }
  };

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft((mode === "focus" ? focusDuration : breakDuration) * 60);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const [isDragging, setIsDragging] = useState(false);

  const handleCircleUpdate = (clientX: number, clientY: number, svg: SVGSVGElement) => {
    if (isActive) return;
    const rect = svg.getBoundingClientRect();
    const x = clientX - rect.left - rect.width / 2;
    const y = clientY - rect.top - rect.height / 2;
    
    let angle = Math.atan2(y, x) + Math.PI / 2;
    if (angle < 0) angle += 2 * Math.PI;
    
    const percentage = angle / (2 * Math.PI);
    const newMinutes = Math.max(1, Math.round(percentage * 60));
    
    if (mode === "focus") {
      setFocusDuration(newMinutes);
    } else {
      setBreakDuration(newMinutes);
    }
  };

  const onMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isActive) return;
    setIsDragging(true);
    handleCircleUpdate(e.clientX, e.clientY, e.currentTarget);
  };

  const onMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isDragging && !isActive) {
      handleCircleUpdate(e.clientX, e.clientY, e.currentTarget);
    }
  };

  const onMouseUp = () => {
    setIsDragging(false);
  };

  const onTouchStart = (e: React.TouchEvent<SVGSVGElement>) => {
    if (isActive) return;
    setIsDragging(true);
    const touch = e.touches[0];
    handleCircleUpdate(touch.clientX, touch.clientY, e.currentTarget);
  };

  const onTouchMove = (e: React.TouchEvent<SVGSVGElement>) => {
    if (isDragging && !isActive) {
      const touch = e.touches[0];
      handleCircleUpdate(touch.clientX, touch.clientY, e.currentTarget);
    }
  };

  const onTouchEnd = () => {
    setIsDragging(false);
  };

  // Add beep sound for timer completion
  const playBeep = () => {
    try {
      const context = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, context.currentTime); // A5 note
      gain.gain.setValueAtTime(0, context.currentTime);
      gain.gain.linearRampToValueAtTime(volume, context.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.5);

      oscillator.connect(gain);
      gain.connect(context.destination);

      oscillator.start();
      oscillator.stop(context.currentTime + 0.5);
    } catch (err) {
      console.error("Beep failed:", err);
    }
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mouseup", onMouseUp);
      window.addEventListener("touchend", onTouchEnd);
      return () => {
        window.removeEventListener("mouseup", onMouseUp);
        window.removeEventListener("touchend", onTouchEnd);
      };
    }
  }, [isDragging]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <audio
        ref={audioRef}
        loop
        hidden
      />
      <div className="mb-10 text-center lg:text-left flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-display font-bold text-foreground mb-2">Pomodoro Timer</h1>
          <p className="text-muted-foreground">
            Use the 25/5 technique to maintain high focus and avoid burnout.
          </p>
        </div>
        
        <div className="flex items-center gap-2 bg-white/50 dark:bg-card/50 p-2 rounded-2xl border border-primary/10 backdrop-blur-sm self-center lg:self-end">
          {(["rain", "fire", "wind", "water"] as const).map((sound) => {
            const Icon = sound === "rain" ? CloudRain : sound === "fire" ? Flame : sound === "wind" ? Wind : Droplets;
            return (
              <Button
                key={sound}
                variant="ghost"
                size="icon"
                onClick={() => setActiveSound(activeSound === sound ? null : sound)}
                className={cn(
                  "h-10 w-10 rounded-xl transition-all",
                  activeSound === sound ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-primary/10"
                )}
                title={`Focus soundtrack: ${sound}`}
              >
                <Icon className="h-5 w-5" />
              </Button>
            );
          })}
          <div className="w-px h-6 bg-border mx-1" />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setVolume(v => v === 0 ? 0.5 : 0)}
            className="h-10 w-10 rounded-xl text-muted-foreground hover:bg-primary/10"
          >
            {volume === 0 ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-8 flex flex-col items-center justify-center bg-white/50 dark:bg-card/50 backdrop-blur-sm border-primary/10">
          <Badge variant={mode === "focus" ? "default" : "secondary"} className="mb-6 px-4 py-1 text-sm uppercase tracking-wider font-bold">
            {mode === "focus" ? "Focus Mode" : "Break Mode"}
          </Badge>

          <div className="relative w-64 h-64 flex items-center justify-center mb-8 select-none">
            <svg 
              className={cn(
                "absolute inset-0 w-full h-full -rotate-90 touch-none",
                !isActive && "cursor-pointer hover:scale-[1.02] transition-transform"
              )}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              data-testid="svg-timer-circle"
            >
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                className="text-muted/10"
              />
              {/* Adjustment ring - outer ring */}
              <motion.circle
                cx="128"
                cy="128"
                r="110"
                stroke="currentColor"
                strokeWidth="4"
                fill="transparent"
                strokeDasharray="691.15"
                initial={{ strokeDashoffset: 691.15 }}
                animate={{
                  strokeDashoffset: 691.15 * (1 - (mode === "focus" ? focusDuration : breakDuration) / 60)
                }}
                transition={{ duration: isDragging ? 0 : 0.2 }}
                className="text-primary/30"
              />
              <motion.circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray="753.98"
                initial={{ strokeDashoffset: 753.98 }}
                animate={{
                  strokeDashoffset: 753.98 * (1 - timeLeft / ((mode === "focus" ? focusDuration : breakDuration) * 60))
                }}
                transition={{ duration: isDragging ? 0 : 0.1 }}
                className="text-primary"
              />
            </svg>
            <div className="text-6xl font-mono font-bold tracking-tighter tabular-nums">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </div>
          </div>

          <div className="flex gap-4">
            <Button
              size="lg"
              onClick={toggleTimer}
              className="w-32 rounded-2xl h-14 text-lg font-bold shadow-lg shadow-primary/20"
            >
              {isActive ? <Pause className="mr-2 h-6 w-6" /> : <Play className="mr-2 h-6 w-6" />}
              {isActive ? "Pause" : "Start"}
            </Button>
            <Button
              size="icon"
              variant="outline"
              onClick={resetTimer}
              className="w-14 h-14 rounded-2xl border-primary/20 text-primary hover:bg-primary/5"
            >
              <RotateCcw className="h-6 w-6" />
            </Button>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="bg-white/50 dark:bg-card/50 border-primary/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Timer className="w-5 h-5 text-primary" />
                Timer Settings
              </CardTitle>
              <CardDescription>Adjust focus and break durations (minutes)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Focus</label>
                  <Select 
                    value={String(focusDuration)} 
                    onValueChange={(val) => setFocusDuration(parseInt(val))}
                    disabled={isActive}
                  >
                    <SelectTrigger className="rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[15, 20, 25, 30, 45, 60].map((m) => (
                        <SelectItem key={m} value={String(m)}>{m} min</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Break</label>
                  <Select 
                    value={String(breakDuration)} 
                    onValueChange={(val) => setBreakDuration(parseInt(val))}
                    disabled={isActive}
                  >
                    <SelectTrigger className="rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[3, 5, 10, 15, 20].map((m) => (
                        <SelectItem key={m} value={String(m)}>{m} min</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/50 dark:bg-card/50 border-primary/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-primary" />
                Select Task
              </CardTitle>
              <CardDescription>Associate this session with a specific goal</CardDescription>
            </CardHeader>
            <CardContent>
              <Select onValueChange={setSelectedTaskId} value={selectedTaskId || undefined}>
                <SelectTrigger className="w-full h-12 rounded-xl">
                  <SelectValue placeholder="What are you working on?" />
                </SelectTrigger>
                <SelectContent>
                  {tasks?.filter(t => !t.isCompleted).map((task) => (
                    <SelectItem key={task.id} value={String(task.id)}>
                      {task.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {selectedTaskId && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="bg-primary/5 border-primary/20 p-6 flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <CheckCircle2 className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-bold text-primary">Active Focus</h4>
                  <p className="text-sm text-muted-foreground leading-tight">
                    You've completed {tasks?.find(t => t.id === parseInt(selectedTaskId))?.pomodoroSessions || 0} sessions for this task.
                  </p>
                </div>
              </Card>
            </motion.div>
          )}

          <div className="p-6 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/10">
            <h4 className="font-bold text-primary flex items-center gap-2 mb-2">
              <Timer className="w-4 h-4" />
              Why 25 Minutes?
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Research shows that working in short bursts followed by a break helps maintain focus and prevents cognitive boredom.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
