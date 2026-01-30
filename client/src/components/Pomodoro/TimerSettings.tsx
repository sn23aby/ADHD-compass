import { Timer, Brain, CheckCircle2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type Task } from "@shared/schema";

interface TimerSettingsProps {
  focusDuration: number;
  breakDuration: number;
  onFocusChange: (val: number) => void;
  onBreakChange: (val: number) => void;
  isActive: boolean;
  selectedTaskId: string | null;
  onTaskChange: (id: string) => void;
  tasks: Task[] | undefined;
}

export function TimerSettings({
  focusDuration,
  breakDuration,
  onFocusChange,
  onBreakChange,
  isActive,
  selectedTaskId,
  onTaskChange,
  tasks,
}: TimerSettingsProps) {
  return (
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
              onValueChange={(val) => onFocusChange(parseInt(val))}
              disabled={isActive}
            >
              <SelectTrigger className="rounded-2xl border-none bg-transparent hover:bg-primary/5 transition-colors h-14 px-6 font-bold text-lg">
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
              onValueChange={(val) => onBreakChange(parseInt(val))}
              disabled={isActive}
            >
              <SelectTrigger className="rounded-2xl border-none bg-transparent hover:bg-primary/5 transition-colors h-14 px-6 font-bold text-lg">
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
        <Select onValueChange={onTaskChange} value={selectedTaskId || undefined}>
          <SelectTrigger className="w-full h-14 rounded-2xl border-none bg-transparent hover:bg-primary/5 transition-colors px-6 font-medium text-lg">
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
          <div className="p-6 rounded-3xl bg-primary text-white shadow-xl shadow-primary/20 flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-2xl">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-bold">Focus Active</h4>
              <p className="text-sm text-white/80 leading-tight">
                You've completed {tasks?.find(t => t.id === parseInt(selectedTaskId))?.pomodoroSessions || 0} sessions today.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 rounded-[2rem] border border-primary/10">
        <h4 className="font-bold text-primary flex items-center gap-2 mb-3">
          <Timer className="w-4 h-4" />
          Focus Insight
        </h4>
        <p className="text-sm text-muted-foreground leading-relaxed font-medium">
          Short bursts of deep focus followed by intentional rest resets your cognitive capacity and keeps your creative energy flowing all day.
        </p>
      </div>
    </div>
  );
}
