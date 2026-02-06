import { useState } from "react";
import { useSubmitQuiz } from "@/hooks/use-quiz";
import { QUESTIONS } from "@/components/Assessment/constants";
import { AssessmentLanding } from "@/components/Assessment/AssessmentLanding";
import { AssessmentQuiz } from "@/components/Assessment/AssessmentQuiz";
import { AssessmentResult } from "@/components/Assessment/AssessmentResult";

export default function Home() {
  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<number | null>(null);
  
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const submitQuiz = useSubmitQuiz();

  const handleAnswer = (value: number) => {
    if (isTransitioning || result !== null) return;

    const newAnswers = [...answers, value];
    setAnswers(newAnswers);

    if (currentQuestion < QUESTIONS.length - 1) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentQuestion(curr => curr + 1);
        setIsTransitioning(false);
      }, 250);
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
    return <AssessmentResult result={result} onReset={resetQuiz} />;
  }

  if (!started) {
    return <AssessmentLanding onStart={() => setStarted(true)} />;
  }

  return (
    <AssessmentQuiz 
      currentQuestion={currentQuestion} 
      progress={progress} 
      handleAnswer={handleAnswer} 
    />
  );
}
