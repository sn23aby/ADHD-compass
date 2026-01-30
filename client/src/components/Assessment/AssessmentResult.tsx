import { motion } from "framer-motion";
import { Brain, AlertCircle, RefreshCcw, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { QUESTIONS } from "./constants";

interface AssessmentResultProps {
  result: number;
  onReset: () => void;
}

export function AssessmentResult({ result, onReset }: AssessmentResultProps) {
  const percentage = (result / (QUESTIONS.length * 4)) * 100;
  let message = "Few symptoms reported";
  let color = "text-primary/80";
  let bg = "bg-primary/5 border-primary/10";
  
  if (percentage > 60) {
    message = "Symptoms consistent with ADHD likely";
    color = "text-primary";
    bg = "bg-primary/10 border-primary/20";
  } else if (percentage > 30) {
    message = "Some symptoms reported";
    color = "text-primary/70";
    bg = "bg-primary/5 border-primary/10";
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] max-w-2xl mx-auto text-center px-6">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass-card p-12 rounded-3xl w-full dark:bg-card dark:border-card-border"
      >
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-primary to-accent mx-auto mb-6 flex items-center justify-center text-white shadow-xl shadow-primary/30">
          <Brain className="w-10 h-10" />
        </div>
        
        <h2 className="text-3xl font-display font-bold mb-2 text-foreground">Assessment Complete</h2>
        <p className="text-muted-foreground mb-8">Thank you for completing the self-assessment.</p>

        <div className={cn("inline-flex flex-col items-center gap-2 px-8 py-6 rounded-2xl mb-8 border", bg)}>
          <span className="text-5xl font-bold font-display tracking-tight text-foreground">{result}</span>
          <span className={cn("font-semibold text-lg", color)}>{message}</span>
        </div>

        <div className="bg-primary/5 dark:bg-primary/10 border border-primary/10 p-4 rounded-xl text-primary/80 dark:text-primary/90 text-sm mb-8 flex gap-3 text-left">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p>This is a screening tool, not a medical diagnosis. If you have concerns about your symptoms, please consult a healthcare professional.</p>
        </div>

        <div className="flex gap-4 justify-center">
          <button onClick={onReset} className="btn-outline flex items-center gap-2">
            <RefreshCcw className="w-4 h-4" />
            Retake Test
          </button>
          <a href="/tasks" className="btn-primary flex items-center gap-2">
            Go to Tasks
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </motion.div>
    </div>
  );
}
