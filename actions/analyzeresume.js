"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from "next/cache";
import { parseAIJson, resumeAnalysisResultSchema } from "@/lib/ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

const MAX_PDF_BYTES = 5 * 1024 * 1024;
const MIN_EXTRACTED_CHARS = 80;

function isValidPdfBuffer(buffer) {
  if (!buffer || buffer.length < 5) return false;
  // Standard PDF files begin with "%PDF-" (25 50 44 46 2D)
  return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
}

// Enhanced PDF text extraction
async function extractTextFromPDF(buffer) {
  let resumeText = "";
  let method = "failed";

  // Method 1: pdf-parse (import lib directly to avoid index.js test-file read bug)
  try {
    const pdf = (await import("pdf-parse/lib/pdf-parse.js")).default;
    const pdfData = await pdf(buffer, { max: 0 });
    resumeText = pdfData.text?.trim() || "";
    method = "pdf-parse";
  } catch (pdfParseError) {
    console.warn("pdf-parse failed, trying pdf2json:", pdfParseError.message);
    // Method 2: pdf2json (fallback)
    try {
      const PDFParser = (await import("pdf2json")).default;
      resumeText = await new Promise((resolve, reject) => {
        const pdfParser = new PDFParser(null, 1);
        const timeoutHandle = setTimeout(() => {
          reject(new Error("PDF parsing timeout"));
        }, 15000);

        pdfParser.on("pdfParser_dataError", () => {
          clearTimeout(timeoutHandle);
          reject(new Error("PDF2JSON parsing failed"));
        });
        pdfParser.on("pdfParser_dataReady", (pdfData) => {
          clearTimeout(timeoutHandle);
          try {
            let extractedText = "";
            if (Array.isArray(pdfData?.Pages)) {
              for (const page of pdfData.Pages) {
                for (const textItem of page.Texts || []) {
                  for (const textRun of textItem.R || []) {
                    if (textRun.T) {
                      try {
                        extractedText += decodeURIComponent(textRun.T) + " ";
                      } catch {
                        extractedText += textRun.T + " ";
                      }
                    }
                  }
                }
                extractedText += "\n";
              }
            }
            resolve(extractedText.trim());
          } catch (parseError) {
            reject(parseError);
          }
        });

        pdfParser.parseBuffer(buffer);
      });
      method = "pdf2json";
    } catch (pdf2jsonError) {
      console.warn("pdf2json also failed:", pdf2jsonError.message);
      method = "failed";
    }
  }

  return { text: resumeText, method };
}

export async function analyzeResume(formData) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });
  if (!user) throw new Error("User not found");

  const companyName = String(formData.get("companyName") || "").trim();
  const jobTitle = String(formData.get("jobTitle") || "").trim();
  const jobDescription = String(formData.get("jobDescription") || "").trim();
  const resumeFile = formData.get("resumeFile");

  if (!companyName || !jobTitle || !jobDescription) {
    throw new Error("Please fill in company name, job title, and job description");
  }

  if (!resumeFile || typeof resumeFile === "string" || resumeFile.size === 0) {
    throw new Error("Please upload a PDF resume file");
  }

  if (resumeFile.size > MAX_PDF_BYTES) {
    throw new Error("Resume file must be smaller than 5 MB");
  }

  const originalName = String(resumeFile.name || "resume.pdf").toLowerCase();
  if (!originalName.endsWith(".pdf")) {
    throw new Error("Only PDF files are supported");
  }

  const bytes = await resumeFile.arrayBuffer();
  const buffer = Buffer.from(bytes);

  if (!isValidPdfBuffer(buffer)) {
    throw new Error("Invalid PDF file. Please upload a valid, non-corrupted PDF.");
  }

  const { text: resumeText, method } = await extractTextFromPDF(buffer);

  if (resumeText.length < MIN_EXTRACTED_CHARS) {
    throw new Error(
      "Could not read enough text from this PDF. It may be scanned or image-based — please export a text-based PDF and try again."
    );
  }

  // Never write private resumes into /public (which would expose them without auth).
  const safeRefName = originalName
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  const resumeUrl = `parsed://${safeRefName || "resume.pdf"}`;

  try {
    const analysis = await generateUnifiedAnalysis(
      resumeText,
      jobDescription,
      jobTitle,
      companyName,
      method
    );

    const resumeAnalysis = await db.resumeAnalysis.create({
      data: {
        userId: user.id,
        companyName,
        jobTitle,
        jobDescription,
        resumeUrl,
        atsScore: analysis.atsScore,
        analysis,
      },
    });

    revalidatePath("/resume-analyzer/dashboard");
    revalidatePath("/history");

    return { success: true, id: resumeAnalysis.id };
  } catch (error) {
    console.error("Resume analysis error:", error);
    throw new Error(error.message || "Failed to analyze resume");
  }
}

async function generateUnifiedAnalysis(
  resumeText,
  jobDescription,
  jobTitle,
  companyName,
  extractionMethod
) {
  const prompt = `
You are an expert ATS resume analyzer. Compare the candidate's resume strictly against the job description and return an objective, actionable JSON evaluation.

RESUME CONTENT:
${resumeText.slice(0, 14000)}

EXTRACTION METHOD: ${extractionMethod}

JOB DETAILS:
Company: ${companyName}
Position: ${jobTitle}
Job Description: ${jobDescription.slice(0, 5000)}

Return ONLY valid JSON matching this exact structure (no markdown, no explanation):
{
  "summary": "2-3 concise sentences evaluating exact fit between the resume and the role.",
  "atsScore": 0-100 number grounded strictly in keyword coverage, relevant experience, and measurable impact,
  "strengths": ["3-4 specific strengths drawn directly from the resume"],
  "weaknesses": ["2-4 specific gaps between the resume and the job description"],
  "keywordMatches": {
    "matched": ["keywords present in both resume and job description"],
    "missing": ["6-10 important keywords/skills from the job description missing from the resume"]
  },
  "suggestions": ["5-6 concrete, role-specific rewrite or content improvements"],
  "skillsAnalysis": {
    "present": ["6-10 skills evidenced in the resume"],
    "recommended": ["8-12 skills requested by the job description"]
  }
}
`;

  const result = await model.generateContent(prompt);
  const parsed = parseAIJson(result.response.text(), resumeAnalysisResultSchema);

  return {
    summary:
      parsed.summary ||
      `Analysis completed for ${jobTitle} position at ${companyName}.`,
    atsScore: Math.max(0, Math.min(100, Math.round(parsed.atsScore ?? 50))),
    strengths: parsed.strengths.filter((s) => s && s.trim().length > 3),
    weaknesses: parsed.weaknesses.filter((w) => w && w.trim().length > 3),
    keywordMatches: {
      matched: parsed.keywordMatches.matched.filter((k) => k && k.trim().length > 1),
      missing: parsed.keywordMatches.missing.filter((k) => k && k.trim().length > 1),
    },
    suggestions: parsed.suggestions.filter((s) => s && s.trim().length > 8),
    skillsAnalysis: {
      present: parsed.skillsAnalysis.present.filter((s) => s && s.trim().length > 1),
      recommended: parsed.skillsAnalysis.recommended.filter(
        (s) => s && s.trim().length > 1
      ),
    },
  };
}

export async function getUserResumeAnalyses() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });
  if (!user) throw new Error("User not found");

  return await db.resumeAnalysis.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
}

export async function getResumeAnalysis(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });
  if (!user) throw new Error("User not found");

  return await db.resumeAnalysis.findUnique({
    where: { id, userId: user.id },
  });
}

export async function deleteResumeAnalysis(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });
  if (!user) throw new Error("User not found");

  const deleted = await db.resumeAnalysis.delete({
    where: { id, userId: user.id },
  });

  revalidatePath("/resume-analyzer/dashboard");
  revalidatePath("/history");

  return deleted;
}

/**
 * Create a pre-populated Resume Builder draft directly from an ATS analysis
 */
export async function createDraftFromAnalysis(analysisId) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });
  if (!user) throw new Error("User not found");

  const record = await db.resumeAnalysis.findUnique({
    where: { id: analysisId, userId: user.id },
  });
  if (!record) throw new Error("Resume analysis not found");

  const a = record.analysis || {};
  const skillsList = Array.from(
    new Set([
      ...(a.skillsAnalysis?.present || []),
      ...(a.keywordMatches?.missing || []).slice(0, 6),
    ])
  );
  const suggestions = a.suggestions || [];

  const summary = `Results-driven ${record.jobTitle} targeting ${record.companyName}. ${a.summary || ""}`.trim();
  const skills = skillsList.join(", ");

  const markdown = [
    `## <div align="center">${user.name || "Your Name"}</div>`,
    user.email ? `<div align="center">\n\n📧 ${user.email}\n\n</div>` : "",
    `## Professional Summary\n\n${summary}`,
    skills ? `## Skills\n\n${skills}` : "",
    `## Work Experience\n\n### ${record.jobTitle} @ Company Name\n*Start Date – Present*\n\n${
      suggestions.slice(0, 3).map((s) => `- ${s}`).join("\n") ||
      "- Quantify your biggest impact using metrics and role keywords."
    }`,
    `## Education\n\n### Degree @ University\n*Year – Year*`,
  ]
    .filter(Boolean)
    .join("\n\n");

  const draft = await db.resume.create({
    data: {
      userId: user.id,
      title: `${record.jobTitle} — ${record.companyName} Draft`,
      content: markdown,
      atsScore: record.atsScore ?? null,
      feedback: suggestions.join("\n"),
      formData: {
        contactInfo: {
          email: user.email || "",
          mobile: "",
          linkedin: "",
          twitter: "",
        },
        summary,
        skills,
        experience: [],
        education: [],
        projects: [],
      },
    },
  });

  revalidatePath("/resume");
  revalidatePath("/history");
  return { id: draft.id };
}
