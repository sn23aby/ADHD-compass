import { useState, useEffect, useRef } from "react";
import { useTasks } from "@/hooks/use-tasks";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { TimerDisplay } from "@/components/Pomodoro/TimerDisplay";
import { SoundControls } from "@/components/Pomodoro/SoundControls";
import { TimerSettings } from "@/components/Pomodoro/TimerSettings";

const AUDIO_SOURCES = {
  rain: "/assets/rain.mp3",
  fire: "/assets/fire.mp3",
  wind: "/assets/wind.mp3",
  water: "/assets/water.mp3",
} as const;

export default function Pomodoro() {
  const { data: tasks } = useTasks();
  const { toast } = useToast();
  const [focusDuration, setFocusDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [activeSound, setActiveSound] = useState<keyof typeof AUDIO_SOURCES | null>(null);
  const [volume, setVolume] = useState(0.5);
  const [showCelebration, setShowCelebration] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isActive && (timeLeft === focusDuration * 60 || timeLeft === breakDuration * 60)) {
      setTimeLeft((mode === "focus" ? focusDuration : breakDuration) * 60);
    }
  }, [focusDuration, breakDuration, mode, isActive]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const playAudio = async () => {
      if (activeSound && isActive) {
        try {
          const source = AUDIO_SOURCES[activeSound];
          if (audio.src !== source) {
            audio.src = source;
            audio.load();
          }
          await audio.play();
        } catch (err) {
          console.error("Audio playback failed:", err);
        }
      } else {
        audio.pause();
      }
    };

    playAudio();
    return () => audio.pause();
  }, [activeSound, isActive]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0) {
      handleComplete();
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isActive, timeLeft]);

  const handleComplete = async () => {
    setIsActive(false);
    playBeep();
    if (mode === "focus") {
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
            toast({ title: "Session Complete!", description: "Your focus session has been recorded. Time for a break!" });
          } catch (e) {
            toast({ variant: "destructive", title: "Error", description: "Could not save session progress." });
          }
        }
      } else {
        toast({ title: "Great job!", description: "Focus session complete. Enjoy your break!" });
      }
      setMode("break");
      setTimeLeft(breakDuration * 60);
    } else {
      toast({ title: "Break over!", description: "Ready to focus again?" });
      setMode("focus");
      setTimeLeft(focusDuration * 60);
    }
  };

  const playBeep = () => {
    try {
      const context = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, context.currentTime);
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

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 relative overflow-hidden">
      {showCelebration && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden bg-primary/10 backdrop-blur-sm">
          <div className="bg-white dark:bg-card p-12 rounded-3xl border border-primary shadow-2xl">
            <h2 className="text-4xl font-black text-primary">SESSION COMPLETE!</h2>
          </div>
        </div>
      )}
      <audio ref={audioRef} loop hidden />
      
      <div className="mb-10 text-center lg:text-left flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-display font-bold text-foreground mb-2">Pomodoro Timer</h1>
          <p className="text-muted-foreground">Use the 25/5 technique to maintain high focus and avoid burnout.</p>
        </div>
        <SoundControls 
          activeSound={activeSound} 
          onSoundToggle={(s) => setActiveSound(activeSound === s ? null : s)}
          volume={volume}
          onVolumeToggle={() => setVolume(v => v === 0 ? 0.5 : 0)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <TimerDisplay 
          minutes={minutes}
          seconds={seconds}
          timeLeft={timeLeft}
          mode={mode}
          focusDuration={focusDuration}
          breakDuration={breakDuration}
          isActive={isActive}
          onToggle={() => setIsActive(!isActive)}
          onReset={() => {
            setIsActive(false);
            setTimeLeft((mode === "focus" ? focusDuration : breakDuration) * 60);
          }}
          onDurationChange={(val) => {
            if (mode === "focus") setFocusDuration(val);
            else setBreakDuration(val);
            setTimeLeft(val * 60);
          }}
        />
        <TimerSettings 
          focusDuration={focusDuration}
          breakDuration={breakDuration}
          onFocusChange={setFocusDuration}
          onBreakChange={setBreakDuration}
          isActive={isActive}
          selectedTaskId={selectedTaskId}
          onTaskChange={setSelectedTaskId}
          tasks={tasks}
        />
      </div>
    </div>
  );
}
