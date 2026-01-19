import { storage } from "./storage";

async function seed() {
  try {
    const tasks = await storage.getTasks();
    if (tasks.length === 0) {
      await storage.createTask({ title: "Complete ADHD assessment", description: "Take the 20 question quiz to check symptoms.", isCompleted: false });
      await storage.createTask({ title: "Review results", description: "Read the summary of the assessment.", isCompleted: false });
      await storage.createTask({ title: "Organize desk", description: "Clear clutter to improve focus.", isCompleted: false });
      console.log("Seeded database");
    } else {
      console.log("Database already seeded");
    }
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

seed();
