import { motion, AnimatePresence } from "framer-motion";
import { QUESTIONS, OPTIONS } from "./constants";

interface AssessmentQuizProps {
  currentQuestion: number;
  progress: number;
  handleAnswer: (value: number) => void;
}

export function AssessmentQuiz({ currentQuestion, progress, handleAnswer }: AssessmentQuizProps) {
  return (
    <div className="max-w-2xl mx-auto pt-12 px-6">
      <div className="mb-8">
        <div className="flex justify-between text-sm font-medium text-muted-foreground mb-2">
          <span>Question {currentQuestion + 1} of {QUESTIONS.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white/50 dark:bg-card/50 backdrop-blur-sm border border-primary/5 p-8 md:p-12 rounded-[2.5rem] shadow-sm"
        >
          <h2 className="text-2xl md:text-4xl font-display font-bold mb-10 text-primary/90 leading-tight">
            {QUESTIONS[currentQuestion]}
          </h2>

          <div className="space-y-3">
            {OPTIONS.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(option.value)}
                className="w-full text-left p-5 rounded-2xl border border-primary/10 bg-primary/5 dark:bg-primary/5 hover:bg-primary/10 dark:hover:bg-primary/10 hover:border-primary/30 hover:shadow-md transition-all duration-200 group flex items-center justify-between"
              >
                <span className="font-semibold text-lg text-primary/80 group-hover:text-primary transition-colors">
                  {option.label}
                </span>
                <div className="w-6 h-6 rounded-full border-2 border-primary/20 group-hover:border-primary flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
