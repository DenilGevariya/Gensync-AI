"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from "next/cache";
import { openAnswerEvalSchema, parseAIJson, quizSchema } from "@/lib/ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const ALLOWED_CATEGORIES = ["Technical", "Behavioral", "System Design"];
const ALLOWED_DIFFICULTIES = ["Junior", "Mid-Level", "Senior"];
const ALLOWED_COUNTS = [5, 10, 15];

function sanitizeOptions(opts = {}) {
  const category = ALLOWED_CATEGORIES.includes(opts.category)
    ? opts.category
    : "Technical";
  const difficulty = ALLOWED_DIFFICULTIES.includes(opts.difficulty)
    ? opts.difficulty
    : "Mid-Level";
  const count = ALLOWED_COUNTS.includes(Number(opts.questionCount))
    ? Number(opts.questionCount)
    : 10;
  return { category, difficulty, count };
}

export async function generateQuiz(rawOptions = {}) {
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

  const { category, difficulty, count } = sanitizeOptions(rawOptions);

  const prompt = `
Generate ${count} ${difficulty}-level ${category} interview questions for a ${user.industry} professional${
    user.skills?.length ? ` specializing in ${user.skills.join(", ")}` : ""
  }.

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

export async function saveQuizResult(questions, answers, category = "Technical") {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error("Invalid quiz submission");
  }

  const safeCategory = ALLOWED_CATEGORIES.includes(category)
    ? category
    : "Technical";
  const safeAnswers = Array.isArray(answers) ? answers : [];

  // Recompute score authoritatively on the server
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
The user got the following ${user.industry || "technical"} (${safeCategory}) interview questions wrong:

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
        category: safeCategory,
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

/**
 * Generate a single realistic open-ended interview question (STAR / System Design / Technical)
 */
export async function generateOpenQuestion(rawOptions = {}) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: { industry: true, skills: true },
  });
  if (!user) throw new Error("User not found");
  if (!user.industry) {
    throw new Error("Please complete onboarding first.");
  }

  const { category, difficulty } = sanitizeOptions(rawOptions);

  const prompt = `
Generate ONE realistic, challenging ${difficulty}-level open-ended ${category} interview question for a ${user.industry} candidate${
    user.skills?.length ? ` experienced in ${user.skills.join(", ")}` : ""
  }.
Return ONLY the question text as a single concise paragraph (no preamble, no quotes).
`;

  const result = await model.generateContent(prompt);
  return {
    question: result.response.text().trim(),
    category,
    difficulty,
  };
}

/**
 * Evaluate an open-ended interview response using STAR/clarity/depth rubrics
 */
export async function evaluateOpenAnswer({ question, answer, category, difficulty }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) throw new Error("User not found");

  if (!question?.trim() || !answer?.trim() || answer.trim().length < 20) {
    throw new Error("Please write a slightly longer answer (at least 20 characters).");
  }

  const { category: safeCategory, difficulty: safeDifficulty } = sanitizeOptions({
    category,
    difficulty,
  });

  const prompt = `
You are a senior hiring manager coaching a ${safeDifficulty} ${user.industry || ""} candidate.
Evaluate their ${safeCategory} interview answer fairly and constructively.

QUESTION:
${question}

CANDIDATE ANSWER:
${answer}

Return ONLY valid JSON matching this schema (no markdown, no explanation):
{
  "overallScore": 0-100 number,
  "clarity": 0-10 number,
  "depth": 0-10 number,
  "structure": 0-10 number,
  "strengths": ["2-3 specific things done well"],
  "feedback": "2-3 concise sentences of actionable coaching advice",
  "strongerExample": "A tight, high-scoring 4-5 sentence example answer using concrete structure/metrics"
}
`;

  const result = await model.generateContent(prompt);
  const evaluation = parseAIJson(result.response.text(), openAnswerEvalSchema);

  const assessment = await db.assessment.create({
    data: {
      userId: user.id,
      quizScore: Math.round(evaluation.overallScore),
      category: `${safeCategory} (Open)`,
      improvementTip: evaluation.feedback,
      questions: [
        {
          question,
          userAnswer: answer.trim(),
          answer: evaluation.strongerExample,
          isCorrect: evaluation.overallScore >= 70,
          explanation: evaluation.feedback,
        },
      ],
    },
  });

  revalidatePath("/interview");
  revalidatePath("/history");

  return { evaluation, assessmentId: assessment.id };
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
