import { Link, useLocation } from "wouter";
import { CheckSquare, User, Brain, Timer, MessageCircle, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";

export function Navigation() {
  const [location] = useLocation();

  const NavItem = ({ href, icon: Icon, label }: { href: string; icon: any; label: string }) => {
    const isActive = location === href;
    return (
      <Link 
        href={href} 
        className={cn(
          "flex items-center gap-3 px-4 py-3 rounded-xl group",
          isActive 
            ? "bg-primary/10 text-primary font-semibold" 
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        <Icon className={cn(
          "w-5 h-5",
          isActive ? "scale-110" : "group-hover:scale-110"
        )} />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <nav className="hidden lg:flex flex-col w-64 h-screen sticky top-0 p-6 border-r border-border/40 bg-transparent">
      <div className="flex items-center justify-between mb-12 px-2">
        <ThemeToggle />
      </div>

      <div className="space-y-2 flex-1">
        <NavItem href="/" icon={User} label="Home" />
        <NavItem href="/tasks" icon={CheckSquare} label="Task Manager" />
        <NavItem href="/pomodoro" icon={Timer} label="Pomodoro" />
        <NavItem href="/chat" icon={MessageCircle} label="ADHD Coach" />
      </div>

      <div className="mt-auto pt-6 border-t border-border/40">
        <Link href="/login" className="block">
          <Button variant="outline" className="w-full justify-start gap-3">
            <LogIn className="w-5 h-5" />
            Log In
          </Button>
        </Link>
      </div>
    </nav>
  );
}

export function MobileNav() {
  const [location] = useLocation();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t border-border p-4 flex justify-around z-50 pb-safe">
      <Link href="/" className={cn(
        "flex flex-col items-center gap-1",
        location === "/" ? "text-primary" : "text-muted-foreground"
      )}>
        <User className="w-6 h-6" />
        <span className="text-xs font-medium">Home</span>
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
      <Link href="/chat" className={cn(
        "flex flex-col items-center gap-1",
        location === "/chat" ? "text-primary" : "text-muted-foreground"
      )}>
        <MessageCircle className="w-6 h-6" />
        <span className="text-xs font-medium">Coach</span>
      </Link>
      <Link href="/login" className={cn(
        "flex flex-col items-center gap-1",
        location === "/login" ? "text-primary" : "text-muted-foreground"
      )}>
        <LogIn className="w-6 h-6" />
        <span className="text-xs font-medium">Login</span>
      </Link>
    </nav>
  );
}
