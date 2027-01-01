"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from "next/cache";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const TONE_GUIDE = {
  professional: "Use a crisp, polished, executive business tone.",
  confident: "Use a bold, results-forward, assertive tone backed by achievements.",
  concise: "Use a tight, punchy, direct tone with zero fluff.",
  story: "Use a warm, authentic narrative tone connecting motivation to the role.",
};

const LENGTH_GUIDE = {
  short: "Keep it very concise (180–240 words, 3 tight paragraphs).",
  standard: "Keep it balanced (280–360 words, 3–4 paragraphs).",
  detailed: "Provide rich context and evidence (380–480 words, 4–5 paragraphs).",
};

export async function generateCoverLetter(data) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  let resumeContext = "";
  if (data.resumeId && data.resumeId !== "none") {
    const resume = await db.resume.findUnique({
      where: { id: data.resumeId, userId: user.id },
      select: { content: true, title: true },
    });
    if (resume?.content) {
      resumeContext = `\nCandidate Resume ("${resume.title}"):\n${resume.content.slice(0, 6000)}\n`;
    }
  }

  const toneNote = TONE_GUIDE[data.tone] || TONE_GUIDE.professional;
  const lengthNote = LENGTH_GUIDE[data.length] || LENGTH_GUIDE.standard;

  const prompt = `
Write a tailored cover letter for a ${data.jobTitle} position at ${data.companyName}.

About the candidate:
- Industry: ${user.industry || "General"}
- Years of Experience: ${user.experience ?? "Not specified"}
- Skills: ${user.skills?.length ? user.skills.join(", ") : "Not specified"}
- Professional Background: ${user.bio || "Not specified"}
${resumeContext}

Job Description:
${(data.jobDescription || "").slice(0, 4500)}

Requirements:
1. ${toneNote}
2. ${lengthNote}
3. Cite real achievements and metrics directly from the candidate's resume/background when available.
4. Connect the candidate's experience explicitly to the job description's needs.
5. Do NOT invent fake metrics or companies.
6. Format cleanly in markdown with proper business letter structure.
`;

  try {
    const result = await model.generateContent(prompt);
    const content = result.response.text().trim();

    const coverLetter = await db.coverLetter.create({
      data: {
        content,
        jobDescription: data.jobDescription,
        companyName: data.companyName,
        jobTitle: data.jobTitle,
        status: "completed",
        userId: user.id,
      },
    });

    revalidatePath("/ai-cover-letter");
    revalidatePath("/history");
    return coverLetter;
  } catch (error) {
    console.error("Error generating cover letter:", error.message);
    throw new Error("Failed to generate cover letter");
  }
}

export async function updateCoverLetter(id, { content, status }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) throw new Error("User not found");

  const data = {};
  if (typeof content === "string") data.content = content;
  if (status === "draft" || status === "completed") data.status = status;

  const updated = await db.coverLetter.update({
    where: { id, userId: user.id },
    data,
  });

  revalidatePath("/ai-cover-letter");
  revalidatePath(`/ai-cover-letter/${id}`);
  revalidatePath("/history");
  return updated;
}

export async function rewriteCoverLetter({ content, instruction }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  if (!content?.trim()) throw new Error("Cover letter content is empty");

  const instructions = {
    shorter: "Make it ~30% tighter and punchier while keeping every key metric and role fit.",
    confident: "Rewrite with a bolder, more persuasive and achievement-focused voice.",
    technical: "Sharpen technical specificity, systems language, and measurable engineering outcomes.",
  };

  const directive = instructions[instruction] || instructions.shorter;

  const prompt = `
Revise the following cover letter in markdown.
Instruction: ${directive}
Preserve truthfulness — do not invent facts, companies, or metrics.
Return ONLY the revised markdown cover letter.

Original letter:
${content.slice(0, 6000)}
`;

  const result = await model.generateContent(prompt);
  return result.response.text().trim();
}

export async function getCoverLetters() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return await db.coverLetter.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
}

export async function getCoverLetter(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return await db.coverLetter.findUnique({
    where: { id, userId: user.id },
  });
}

export async function deleteCoverLetter(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const deleted = await db.coverLetter.delete({
    where: { id, userId: user.id },
  });

  revalidatePath("/ai-cover-letter");
  revalidatePath("/history");
  return deleted;
}
