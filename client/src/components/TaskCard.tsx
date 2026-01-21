import { type Task } from "@shared/schema";
import { useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { Trash2, Circle, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import canvasConfetti from "canvas-confetti";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const handleToggle = () => {
    if (!task.isCompleted) {
      canvasConfetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8b5cf6', '#ec4899', '#14b8a6']
      });
    }
    updateTask.mutate({ id: task.id, isCompleted: !task.isCompleted });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "group flex items-start gap-4 p-5 rounded-2xl border transition-all duration-300",
        task.isCompleted 
          ? "bg-secondary/20 dark:bg-secondary/10 border-transparent" 
          : "bg-card dark:bg-card border-border/50 dark:border-border shadow-sm hover:shadow-md hover:border-primary/20"
      )}
    >
      <button
        onClick={handleToggle}
        className={cn(
          "mt-0.5 flex-shrink-0 transition-colors duration-200",
          task.isCompleted ? "text-primary" : "text-muted-foreground hover:text-primary"
        )}
      >
        {task.isCompleted ? (
          <CheckCircle2 className="w-6 h-6" />
        ) : (
          <Circle className="w-6 h-6" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <h3 className={cn(
          "font-medium text-lg leading-snug transition-all duration-200",
          task.isCompleted ? "text-muted-foreground line-through" : "text-foreground"
        )}>
          {task.title}
        </h3>
        {task.description && (
          <p className={cn(
            "mt-1 text-sm transition-all duration-200",
            task.isCompleted ? "text-muted-foreground/60 line-through" : "text-muted-foreground"
          )}>
            {task.description}
          </p>
        )}
      </div>

      <button
        onClick={() => deleteTask.mutate(task.id)}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
