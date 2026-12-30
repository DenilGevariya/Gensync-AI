"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function getUserHistory() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const [roadmaps, resumeAnalyses, coverLetters, assessments, resumes] =
    await Promise.all([
      db.roadmap.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      }),
      db.resumeAnalysis.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      }),
      db.coverLetter.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      }),
      db.assessment.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      }),
      db.resume.findMany({
        where: { userId: user.id },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

  return {
    roadmaps,
    resumeAnalyses,
    coverLetters,
    assessments,
    resumes,
  };
}
