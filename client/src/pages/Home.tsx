import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSubmitQuiz } from "@/hooks/use-quiz";
import { ArrowRight, Check, RefreshCcw, Brain, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const QUESTIONS = [
  "How often do you have trouble wrapping up the final details of a project, once the challenging parts have been done?",
  "How often do you have difficulty getting things in order when you have to do a task that requires organization?",
  "How often do you have problems remembering appointments or obligations?",
  "When you have a task that requires a lot of thought, how often do you avoid or delay getting started?",
  "How often do you fidget or squirm with your hands or feet when you have to sit down for a long time?",
  "How often do you feel overly active and compelled to do things, like you were driven by a motor?",
  "How often do you make careless mistakes when you have to work on a boring or difficult project?",
  "How often do you have difficulty keeping your attention when you are doing boring or repetitive work?",
  "How often do you have difficulty concentrating on what people are saying to you, even when they are speaking directly to you?",
  "How often do you misplace or have difficulty finding things at home or at work?",
  "How often are you distracted by activity or noise around you?",
  "How often do you leave your seat in meetings or other situations in which you are expected to remain seated?",
  "How often do you feel restless or fidgety?",
  "How often do you have difficulty unwinding and relaxing when you have time to yourself?",
  "How often do you find yourself talking too much when you are in social situations?",
  "When you’re in a conversation, how often do you find yourself finishing the sentences of the people you are talking to, before they can finish them themselves?",
  "How often do you have difficulty waiting your turn in situations when turn taking is required?",
  "How often do you interrupt others when they are busy?",
  "How often do you make decisions impulsively?",
  "How often do you struggle to manage your time effectively?"
];

const OPTIONS = [
  { label: "Never", value: 0 },
  { label: "Rarely", value: 1 },
  { label: "Sometimes", value: 2 },
  { label: "Often", value: 3 },
  { label: "Very Often", value: 4 },
];

export default function Home() {
  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<number | null>(null);
  
  const submitQuiz = useSubmitQuiz();

  const handleAnswer = (value: number) => {
    const newAnswers = [...answers, value];
    setAnswers(newAnswers);

    if (currentQuestion < QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQuestion(curr => curr + 1), 250);
    } else {
      finishQuiz(newAnswers);
    }
  };

  const finishQuiz = (finalAnswers: number[]) => {
    const score = finalAnswers.reduce((a, b) => a + b, 0);
    submitQuiz.mutate(
      { answers: finalAnswers, score },
      {
        onSuccess: () => setResult(score)
      }
    );
  };

  const resetQuiz = () => {
    setStarted(false);
    setCurrentQuestion(0);
    setAnswers([]);
    setResult(null);
  };

  const progress = ((currentQuestion + 1) / QUESTIONS.length) * 100;

  if (result !== null) {
    // Result Screen
    const percentage = (result / (QUESTIONS.length * 4)) * 100;
    let message = "Few symptoms reported";
    let color = "text-green-600";
    let bg = "bg-green-100";
    
    if (percentage > 60) {
      message = "Symptoms consistent with ADHD likely";
      color = "text-primary";
      bg = "bg-primary/10 border-primary/20";
    } else if (percentage > 30) {
      message = "Some symptoms reported";
      color = "text-orange-600 dark:text-orange-400";
      bg = "bg-orange-100 dark:bg-orange-950/30 border-orange-200 dark:border-orange-900/50";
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

          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50 p-4 rounded-xl text-amber-800 dark:text-amber-200 text-sm mb-8 flex gap-3 text-left">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p>This is a screening tool, not a medical diagnosis. If you have concerns about your symptoms, please consult a healthcare professional.</p>
          </div>

          <div className="flex gap-4 justify-center">
            <button onClick={resetQuiz} className="btn-outline flex items-center gap-2">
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

  if (!started) {
    // Landing Screen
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
            onClick={() => setStarted(true)}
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

  // Quiz Interface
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
          className="glass-card p-8 md:p-10 rounded-3xl"
        >
          <h2 className="text-2xl md:text-3xl font-display font-semibold mb-8 text-foreground leading-tight">
            {QUESTIONS[currentQuestion]}
          </h2>

          <div className="space-y-3">
            {OPTIONS.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(option.value)}
                className="w-full text-left p-4 rounded-xl border border-border bg-white/50 dark:bg-card/50 hover:bg-primary/5 dark:hover:bg-primary/10 hover:border-primary/50 hover:shadow-md transition-all duration-200 group flex items-center justify-between"
              >
                <span className="font-medium text-lg text-foreground/80 group-hover:text-primary transition-colors">
                  {option.label}
                </span>
                <div className="w-6 h-6 rounded-full border-2 border-muted-foreground/30 group-hover:border-primary flex items-center justify-center">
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
