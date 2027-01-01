import { z } from "zod";

/**
 * Safely extract and parse JSON from an AI model response.
 * Strips markdown code fences and surrounding prose before JSON.parse.
 */
export function parseAIJson(rawText, schema = null) {
  if (typeof rawText !== "string" || !rawText.trim()) {
    throw new Error("AI returned an empty response");
  }

  let cleaned = rawText
    .replace(/```(?:json)?\s*/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new Error("AI response did not contain valid JSON");
  }

  cleaned = cleaned.slice(start, end + 1);
  const parsed = JSON.parse(cleaned);

  if (schema) {
    const result = schema.safeParse(parsed);
    if (!result.success) {
      throw new Error(
        `AI response validation failed: ${result.error.issues
          .slice(0, 3)
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join(", ")}`
      );
    }
    return result.data;
  }

  return parsed;
}

/**
 * Allow only http/https external URLs on AI-generated links.
 */
export function sanitizeHttpUrl(url) {
  if (!url || typeof url !== "string") return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const industryInsightSchema = z.object({
  salaryRanges: z
    .array(
      z.object({
        role: z.string().min(1),
        min: z.number().finite().nonnegative(),
        max: z.number().finite().nonnegative(),
        median: z.number().finite().nonnegative(),
        location: z.string().optional().default("Global"),
      })
    )
    .min(1),
  growthRate: z.number().finite(),
  demandLevel: z
    .string()
    .transform((v) => v.toUpperCase())
    .transform((v) => (["HIGH", "MEDIUM", "LOW"].includes(v) ? v : "MEDIUM")),
  topSkills: z.array(z.string()).default([]),
  marketOutlook: z
    .string()
    .transform((v) => v.toUpperCase())
    .transform((v) =>
      ["POSITIVE", "NEUTRAL", "NEGATIVE"].includes(v) ? v : "NEUTRAL"
    ),
  keyTrends: z.array(z.string()).default([]),
  recommendedSkills: z.array(z.string()).default([]),
});

export const quizSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string().min(1),
        options: z.array(z.string()).min(2),
        correctAnswer: z.string().min(1),
        explanation: z.string().default(""),
      })
    )
    .min(1),
});

export const roadmapSchema = z.object({
  roadmapTitle: z.string().default("Career Roadmap"),
  description: z.string().default(""),
  duration: z.string().default(""),
  initialNodes: z
    .array(
      z.object({
        id: z.string().min(1),
        type: z.string().optional().default("turbo"),
        position: z.object({
          x: z.number().finite(),
          y: z.number().finite(),
        }),
        data: z.object({
          title: z.string().min(1),
          description: z.string().optional().default(""),
          link: z.string().optional().nullable(),
        }),
      })
    )
    .min(1),
  initialEdges: z
    .array(
      z.object({
        id: z.string().min(1),
        source: z.string().min(1),
        target: z.string().min(1),
        animated: z.boolean().optional(),
        type: z.string().optional(),
      })
    )
    .default([]),
});

export const resumeAnalysisResultSchema = z.object({
  summary: z.string().optional(),
  atsScore: z.number().finite().min(0).max(100).optional(),
  strengths: z.array(z.string()).optional().default([]),
  weaknesses: z.array(z.string()).optional().default([]),
  keywordMatches: z
    .object({
      matched: z.array(z.string()).optional().default([]),
      missing: z.array(z.string()).optional().default([]),
    })
    .optional()
    .default({ matched: [], missing: [] }),
  suggestions: z.array(z.string()).optional().default([]),
  skillsAnalysis: z
    .object({
      present: z.array(z.string()).optional().default([]),
      recommended: z.array(z.string()).optional().default([]),
    })
    .optional()
    .default({ present: [], recommended: [] }),
});

export const openAnswerEvalSchema = z.object({
  overallScore: z.number().finite().min(0).max(100),
  clarity: z.number().finite().min(0).max(10),
  depth: z.number().finite().min(0).max(10),
  structure: z.number().finite().min(0).max(10),
  strengths: z.array(z.string()).optional().default([]),
  feedback: z.string().min(1),
  strongerExample: z.string().optional().default(""),
});
