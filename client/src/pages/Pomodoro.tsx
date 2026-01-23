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
  rain: "/assets/rain.mp3",
  fire: "/assets/fire.mp3",
  wind: "/assets/wind.mp3",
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

  // Update timer only when durations change AND timer is not active AND not just paused
  useEffect(() => {
    if (!isActive && (timeLeft === focusDuration * 60 || timeLeft === breakDuration * 60)) {
      // This allows the duration to update if it was already at the default/reset state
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

  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationType, setCelebrationType] = useState<"badge" | "ripples" | "rainbow">("badge");

  const handleComplete = async () => {
    setIsActive(false);
    playBeep();
    if (mode === "focus") {
      const types = ["badge", "ripples", "rainbow"] as const;
      setCelebrationType(types[Math.floor(Math.random() * types.length)]);
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3000);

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
    // Also update timeLeft immediately when dragging to show change
    setTimeLeft(newMinutes * 60);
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
    <div className="max-w-4xl mx-auto px-6 py-8 relative overflow-hidden">
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden"
          >
            {celebrationType === "badge" ? (
              <>
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ 
                    scale: [0.5, 1.2, 1],
                    opacity: 1,
                    rotate: [0, 10, -10, 0]
                  }}
                  transition={{ duration: 0.5 }}
                  className="bg-primary/20 backdrop-blur-xl p-12 rounded-full border border-primary/30"
                >
                  <CheckCircle2 className="w-32 h-32 text-primary" />
                </motion.div>
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ x: 0, y: 0, scale: 0 }}
                    animate={{ 
                      x: (Math.random() - 0.5) * 1000,
                      y: (Math.random() - 0.5) * 1000,
                      scale: Math.random() * 2,
                      opacity: [1, 0]
                    }}
                    transition={{ duration: 1 + Math.random(), ease: "easeOut" }}
                    className="absolute w-4 h-4 rounded-full bg-primary"
                  />
                ))}
              </>
            ) : celebrationType === "ripples" ? (
              <div className="relative w-full h-full flex items-center justify-center">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0, opacity: 0.5 }}
                    animate={{ scale: 4, opacity: 0 }}
                    transition={{ 
                      duration: 2, 
                      delay: i * 0.4,
                      repeat: Infinity,
                      ease: "easeOut"
                    }}
                    className="absolute w-64 h-64 rounded-full border-4 border-primary/40"
                  />
                ))}
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="text-primary text-6xl font-black italic tracking-tighter"
                >
                  LEVEL UP!
                </motion.div>
              </div>
            ) : (
              <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                {[...Array(30)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ 
                      x: (Math.random() - 0.5) * window.innerWidth,
                      y: window.innerHeight / 2 + 100,
                      scale: 0,
                      rotate: 0
                    }}
                    animate={{ 
                      y: -window.innerHeight / 2 - 100,
                      x: (Math.random() - 0.5) * window.innerWidth,
                      scale: [0, 1.5, 0],
                      rotate: 360,
                    }}
                    transition={{ 
                      duration: 2 + Math.random() * 2,
                      delay: Math.random() * 0.5,
                      ease: "easeInOut",
                    }}
                    className="absolute w-6 h-6 rounded-sm shadow-sm"
                    style={{
                      background: `hsl(${Math.random() * 360}, 70%, 50%)`,
                    }}
                  />
                ))}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500 drop-shadow-2xl"
                >
                  AMAZING!
                </motion.div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div className="flex flex-col items-center justify-center py-8">
          <Badge variant={mode === "focus" ? "default" : "secondary"} className="mb-8 px-4 py-1 text-sm uppercase tracking-wider font-bold">
            {mode === "focus" ? "Focus Mode" : "Break Mode"}
          </Badge>

          <div className="relative w-72 h-72 flex items-center justify-center mb-10 select-none group">
            <svg 
              className={cn(
                "absolute inset-0 w-full h-full -rotate-90 touch-none",
                !isActive && "cursor-pointer transition-transform duration-300"
              )}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              data-testid="svg-timer-circle"
            >
              <circle
                cx="144"
                cy="144"
                r="132"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                className="text-muted/10"
              />
              {/* Adjustment ring - outer ring */}
              <motion.circle
                cx="144"
                cy="144"
                r="120"
                stroke="currentColor"
                strokeWidth="6"
                fill="transparent"
                strokeDasharray="753.98"
                initial={{ strokeDashoffset: 753.98 }}
                animate={{
                  strokeDashoffset: 753.98 * (1 - (mode === "focus" ? focusDuration : breakDuration) / 60)
                }}
                transition={{ duration: isDragging ? 0 : 0.2 }}
                className="text-primary/20"
              />
              <motion.circle
                cx="144"
                cy="144"
                r="132"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                strokeDasharray="829.38"
                initial={{ strokeDashoffset: 829.38 }}
                animate={{
                  strokeDashoffset: 829.38 * (1 - timeLeft / ((mode === "focus" ? focusDuration : breakDuration) * 60))
                }}
                transition={{ duration: isDragging ? 0 : 0.1 }}
                className="text-primary"
              />
            </svg>
            <div className="text-7xl font-mono font-bold tracking-tighter tabular-nums drop-shadow-sm">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </div>
          </div>

          <div className="flex gap-6">
            <Button
              size="lg"
              onClick={toggleTimer}
              className="w-40 rounded-full h-16 text-xl font-bold shadow-xl shadow-primary/20"
            >
              {isActive ? <Pause className="mr-2 h-7 w-7" /> : <Play className="mr-2 h-7 w-7" />}
              {isActive ? "Pause" : "Start"}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={resetTimer}
              className="w-16 h-16 rounded-full text-muted-foreground hover:bg-primary/5"
            >
              <RotateCcw className="h-7 w-7" />
            </Button>
          </div>
        </div>

        <div className="space-y-8 py-8">
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <Timer className="w-5 h-5 text-primary" />
              Timer Settings
            </h3>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Focus</label>
                <Select 
                  value={String(focusDuration)} 
                  onValueChange={(val) => setFocusDuration(parseInt(val))}
                  disabled={isActive}
                >
                  <SelectTrigger className="rounded-2xl border-none bg-primary/5 hover:bg-primary/10 transition-colors h-14 px-6 font-bold text-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {[15, 20, 25, 30, 45, 60].map((m) => (
                      <SelectItem key={m} value={String(m)}>{m} min</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Break</label>
                <Select 
                  value={String(breakDuration)} 
                  onValueChange={(val) => setBreakDuration(parseInt(val))}
                  disabled={isActive}
                >
                  <SelectTrigger className="rounded-2xl border-none bg-primary/5 hover:bg-primary/10 transition-colors h-14 px-6 font-bold text-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {[3, 5, 10, 15, 20].map((m) => (
                      <SelectItem key={m} value={String(m)}>{m} min</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <Brain className="w-5 h-5 text-primary" />
              Active Task
            </h3>
            <Select onValueChange={setSelectedTaskId} value={selectedTaskId || undefined}>
              <SelectTrigger className="w-full h-14 rounded-2xl border-none bg-primary/5 hover:bg-primary/10 transition-colors px-6 font-medium text-lg">
                <SelectValue placeholder="What are you working on?" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                {tasks?.filter(t => !t.isCompleted).map((task) => (
                  <SelectItem key={task.id} value={String(task.id)}>
                    {task.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {selectedTaskId && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-6 rounded-3xl bg-primary text-white shadow-xl shadow-primary/20 flex items-center gap-4"
              >
                <div className="p-3 bg-white/20 rounded-2xl">
                  <CheckCircle2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-bold">Focus Active</h4>
                  <p className="text-sm text-white/80 leading-tight">
                    You've completed {tasks?.find(t => t.id === parseInt(selectedTaskId))?.pomodoroSessions || 0} sessions today.
                  </p>
                </div>
              </motion.div>
            )}
          </div>

          <div className="p-8 rounded-[2rem] bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10">
            <h4 className="font-bold text-primary flex items-center gap-2 mb-3">
              <Timer className="w-4 h-4" />
              Focus Insight
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed font-medium">
              Short bursts of deep focus followed by intentional rest resets your cognitive capacity and keeps your creative energy flowing all day.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
