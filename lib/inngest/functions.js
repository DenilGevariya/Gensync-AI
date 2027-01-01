import { db } from "@/lib/prisma";
import { inngest } from "./client";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { industryInsightSchema, parseAIJson } from "@/lib/ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export const generateIndustryInsights = inngest.createFunction(
  { name: "Generate Industry Insights" },
  { cron: "0 0 * * 0" }, // Run every Sunday at midnight
  async ({ step }) => {
    const industries = await step.run("Fetch industries", async () => {
      return await db.industryInsight.findMany({
        select: { industry: true },
      });
    });

    const results = [];

    for (const { industry } of industries) {
      try {
        const prompt = `
Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations:
{
  "salaryRanges": [
    { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
  ],
  "growthRate": number,
  "demandLevel": "HIGH" | "MEDIUM" | "LOW",
  "topSkills": ["skill1", "skill2"],
  "marketOutlook": "POSITIVE" | "NEUTRAL" | "NEGATIVE",
  "keyTrends": ["trend1", "trend2"],
  "recommendedSkills": ["skill1", "skill2"]
}

IMPORTANT:
- Return ONLY the JSON. No markdown or extra text.
- Include at least 5 common roles for salary ranges (annual USD numbers).
- growthRate must be a percentage number (e.g. 12.5).
- Include at least 5 skills and trends.
`;

        const res = await step.ai.wrap(
          `gemini-${industry}`,
          async (p) => await model.generateContent(p),
          prompt
        );

        const text =
          res?.response?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const insights = parseAIJson(text, industryInsightSchema);

        await step.run(`Update ${industry} insights`, async () => {
          await db.industryInsight.update({
            where: { industry },
            data: {
              ...insights,
              lastUpdated: new Date(),
              nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
          });
        });

        results.push({ industry, status: "updated" });
      } catch (error) {
        // Isolate failures per industry so one bad AI response never breaks the batch
        console.error(`Failed refreshing insights for ${industry}:`, error.message);
        results.push({ industry, status: "failed", error: error.message });
      }
    }

    return { processed: industries.length, results };
  }
);
