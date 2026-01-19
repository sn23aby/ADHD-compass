import { useMutation } from "@tanstack/react-query";
import { api, type QuizInput } from "@shared/routes";

export function useSubmitQuiz() {
  return useMutation({
    mutationFn: async (data: QuizInput) => {
      const res = await fetch(api.quiz.submit.path, {
        method: api.quiz.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to submit quiz");
      return api.quiz.submit.responses[201].parse(await res.json());
    },
  });
}
