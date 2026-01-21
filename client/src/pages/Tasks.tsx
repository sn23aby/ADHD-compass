import { useTasks } from "@/hooks/use-tasks";
import { TaskCard } from "@/components/TaskCard";
import { CreateTaskDialog } from "@/components/CreateTaskDialog";
import { CheckSquare, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export default function Tasks() {
  const { data: tasks, isLoading, error } = useTasks();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground font-medium">Loading your tasks...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
        <div className="bg-destructive/10 p-4 rounded-full mb-4">
          <CheckSquare className="w-8 h-8 text-destructive" />
        </div>
        <h2 className="text-xl font-bold text-destructive mb-2">Something went wrong</h2>
        <p className="text-muted-foreground">We couldn't load your tasks. Please try again.</p>
      </div>
    );
  }

  const activeTasks = tasks?.filter(t => !t.isCompleted) || [];
  const completedTasks = tasks?.filter(t => t.isCompleted) || [];

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-display font-bold text-foreground mb-2">My Tasks</h1>
          <p className="text-muted-foreground">
            Manage your daily goals and stay organized.
          </p>
        </div>
        <CreateTaskDialog />
      </div>

      <div className="space-y-8">
        {/* Active Tasks Section */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg font-semibold text-foreground/80">To Do</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold">
              {activeTasks.length}
            </span>
          </div>
          
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {activeTasks.length > 0 ? (
                activeTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }}
                  className="text-center py-12 bg-white/50 dark:bg-card/50 rounded-2xl border border-dashed border-border"
                >
                  <p className="text-muted-foreground">No pending tasks. Great job!</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Completed Tasks Section */}
        {completedTasks.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-lg font-semibold text-foreground/80">Completed</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 text-xs font-bold">
                {completedTasks.length}
              </span>
            </div>
            
            <div className="space-y-3 opacity-80">
              <AnimatePresence mode="popLayout">
                {completedTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </AnimatePresence>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
