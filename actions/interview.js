"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from "next/cache";
import { parseAIJson, quizSchema } from "@/lib/ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export async function generateQuiz() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: {
      industry: true,
      skills: true,
      experience: true,
    },
  });

  if (!user) throw new Error("User not found");
  if (!user.industry) {
    throw new Error("Please complete onboarding to generate a tailored quiz.");
  }

  const prompt = `
Generate 10 technical interview questions for a ${user.industry} professional${
    user.experience !== null && user.experience !== undefined
      ? ` with ${user.experience} years of experience`
      : ""
  }${user.skills?.length ? ` specializing in ${user.skills.join(", ")}` : ""}.

Each question must be multiple choice with exactly 4 options. The "correctAnswer" must match one of the options verbatim.

Return ONLY valid JSON in this format (no markdown, no extra text):
{
  "questions": [
    {
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correctAnswer": "string",
      "explanation": "string"
    }
  ]
}
`;

  try {
    const result = await model.generateContent(prompt);
    const quiz = parseAIJson(result.response.text(), quizSchema);
    return quiz.questions;
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw new Error("Failed to generate quiz questions");
  }
}

export async function saveQuizResult(questions, answers) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error("Invalid quiz submission");
  }

  const safeAnswers = Array.isArray(answers) ? answers : [];

  // Recompute score authoritatively on the server (never trust client-sent score)
  const questionResults = questions.map((q, index) => {
    const userAnswer = safeAnswers[index] ?? null;
    return {
      question: q.question,
      answer: q.correctAnswer,
      userAnswer,
      isCorrect: q.correctAnswer === userAnswer,
      explanation: q.explanation || "",
    };
  });

  const correctCount = questionResults.filter((q) => q.isCorrect).length;
  const computedScore = (correctCount / questionResults.length) * 100;

  const wrongAnswers = questionResults.filter((q) => !q.isCorrect);

  let improvementTip = null;
  if (wrongAnswers.length > 0) {
    const wrongQuestionsText = wrongAnswers
      .map(
        (q) =>
          `Question: "${q.question}"\nCorrect Answer: "${q.answer}"\nUser Answer: "${q.userAnswer}"`
      )
      .join("\n\n");

    const improvementPrompt = `
The user got the following ${user.industry || "technical"} interview questions wrong:

${wrongQuestionsText}

Provide a concise, specific improvement tip focusing on the knowledge gaps revealed.
Keep it under 2 sentences and encouraging. Do not list the mistakes verbatim.
`;

    try {
      const tipResult = await model.generateContent(improvementPrompt);
      improvementTip = tipResult.response.text().trim();
    } catch (error) {
      console.error("Error generating improvement tip:", error);
    }
  }

  try {
    const assessment = await db.assessment.create({
      data: {
        userId: user.id,
        quizScore: computedScore,
        questions: questionResults,
        category: "Technical",
        improvementTip,
      },
    });

    revalidatePath("/interview");
    revalidatePath("/history");
    return assessment;
  } catch (error) {
    console.error("Error saving quiz result:", error);
    throw new Error("Failed to save quiz result");
  }
}

export async function getAssessments() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    return await db.assessment.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
    });
  } catch (error) {
    console.error("Error fetching assessments:", error);
    throw new Error("Failed to fetch assessments");
  }
}

export async function deleteAssessment(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const deleted = await db.assessment.delete({
    where: { id, userId: user.id },
  });

  revalidatePath("/interview");
  revalidatePath("/history");
  return deleted;
}
