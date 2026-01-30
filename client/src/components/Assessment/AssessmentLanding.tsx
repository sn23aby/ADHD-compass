import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface AssessmentLandingProps {
  onStart: () => void;
}

export function AssessmentLanding({ onStart }: AssessmentLandingProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] max-w-3xl mx-auto text-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-6">
          ADHD Self-Assessment
        </span>
        <h1 className="text-5xl md:text-6xl font-display font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-br from-foreground to-foreground/60">
          Understand your mind better.
        </h1>
        <p className="text-xl text-muted-foreground mb-10 max-w-xl mx-auto leading-relaxed">
          Take our 20-question assessment to screen for common ADHD symptoms. 
          It takes less than 3 minutes.
        </p>
        
        <button 
          onClick={onStart}
          className="group relative px-8 py-4 bg-primary text-primary-foreground text-lg font-bold rounded-2xl shadow-xl shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 hover:-translate-y-1 transition-all overflow-hidden"
        >
          <span className="relative z-10 flex items-center gap-2">
            Start Assessment
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
        
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {[
            { title: "Scientifically based", desc: "Based on ASRS v1.1 symptom checklist." },
            { title: "Quick & Easy", desc: "20 simple questions about daily life." },
            { title: "Private", desc: "Results are yours alone." }
          ].map((item, i) => (
            <div key={i} className="p-5 rounded-xl bg-white/60 dark:bg-card/60 border border-white/40 dark:border-card-border/40">
              <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
