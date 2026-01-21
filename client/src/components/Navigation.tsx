import { Link, useLocation } from "wouter";
import { CheckSquare, Activity, Brain, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Navigation() {
  const [location] = useLocation();

  const NavItem = ({ href, icon: Icon, label }: { href: string; icon: any; label: string }) => {
    const isActive = location === href;
    return (
      <Link 
        href={href} 
        className={cn(
          "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
          isActive 
            ? "bg-primary/10 text-primary font-semibold" 
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        <Icon className={cn(
          "w-5 h-5 transition-transform duration-200",
          isActive ? "scale-110" : "group-hover:scale-110"
        )} />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <nav className="hidden lg:flex flex-col w-64 h-screen sticky top-0 p-6 border-r border-border/40 bg-white/50 dark:bg-black/50 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-12 px-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Brain className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            MindFocus
          </h1>
        </div>
        <ThemeToggle />
      </div>

      <div className="space-y-2">
        <NavItem href="/" icon={Activity} label="Assessment" />
        <NavItem href="/tasks" icon={CheckSquare} label="Task Manager" />
        <NavItem href="/pomodoro" icon={Timer} label="Pomodoro" />
      </div>

      <div className="mt-auto p-4 rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10">
        <h4 className="font-semibold text-primary text-sm mb-1">Daily Tip</h4>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Break large tasks into smaller, manageable chunks to maintain momentum.
        </p>
      </div>
    </nav>
  );
}

export function MobileNav() {
  const [location] = useLocation();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-black border-t border-border p-4 flex justify-around z-50 pb-safe">
      <Link href="/" className={cn(
        "flex flex-col items-center gap-1",
        location === "/" ? "text-primary" : "text-muted-foreground"
      )}>
        <Activity className="w-6 h-6" />
        <span className="text-xs font-medium">Test</span>
      </Link>
      <Link href="/tasks" className={cn(
        "flex flex-col items-center gap-1",
        location === "/tasks" ? "text-primary" : "text-muted-foreground"
      )}>
        <CheckSquare className="w-6 h-6" />
        <span className="text-xs font-medium">Tasks</span>
      </Link>
      <Link href="/pomodoro" className={cn(
        "flex flex-col items-center gap-1",
        location === "/pomodoro" ? "text-primary" : "text-muted-foreground"
      )}>
        <Timer className="w-6 h-6" />
        <span className="text-xs font-medium">Timer</span>
      </Link>
      <div className="flex flex-col items-center gap-1">
        <ThemeToggle />
        <span className="text-xs font-medium text-muted-foreground">Mode</span>
      </div>
    </nav>
  );
}
