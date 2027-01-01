"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from "next/cache";
import { parseAIJson, roadmapSchema, sanitizeHttpUrl } from "@/lib/ai";
import { autoLayoutRoadmap } from "@/lib/roadmap-layout";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

/**
 * Generate roadmap JSON using Gemini
 */
export const generateAIRoadmap = async (field) => {
  const prompt = `
Generate a roadmap in JSON for the ${field} user’s chosen skill/position. 
The roadmap should follow a vertical tree structure similar to roadmap.sh with spacious node placement.

Requirements:
- Roadmap metadata: title, description (3-5 lines), estimated duration.
- Steps ordered from fundamentals to advanced.
- Branching for specializations if applicable.
- Each node must have:
   - unique id
   - type (e.g., "turbo", "branch")
   - position (spacious: x=0, ±300, y increments of 350)
   - data {title, description (≤2 lines), link}
- Each edge must have:
   - unique id
   - source node id
   - target node id
   - (optional) animated:true, type:"smoothstep"

Return response strictly in this valid JSON format (with double-quoted property names):
{
  "roadmapTitle": "",
  "description": "",
  "duration": "",
  "initialNodes": [],
  "initialEdges": []
}
    Rules:
  - Steps must go from fundamentals -> intermediate -> advanced.
  - Include branching if there are specializations.
  - Use unique IDs for all nodes/edges.
  - Spread nodes with meaningful x/y positions so they form a readable tree (vertical like roadmap.sh).
  - Provide 10-15 steps minimum.
  - Return ONLY JSON (no markdown, no explanation).

  `;

  const result = await model.generateContent(prompt);
  const parsed = parseAIJson(result.response.text(), roadmapSchema);

  // Sanitize AI-generated external URLs (allow only http/https)
  const sanitizedNodes = parsed.initialNodes.map((node) => ({
    ...node,
    data: {
      ...node.data,
      link: sanitizeHttpUrl(node.data.link) || null,
    },
  }));

  const layoutNodes = autoLayoutRoadmap(sanitizedNodes, parsed.initialEdges);

  return {
    ...parsed,
    initialNodes: layoutNodes,
    completedNodeIds: [],
  };
};

/**
 * Save roadmap to database for logged-in user
 */
export async function createRoadmap(field) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    include: {
      industryInsight: true,
    },
  });

  if (!user) throw new Error("User not found");
  // Generate roadmap JSON
  const roadmapJson = await generateAIRoadmap(field);

  // Save to DB
  const roadmap = await db.roadmap.create({
    data: {
      userId: user.id,
      field,
      roadmapData: roadmapJson,
    },
  });

  revalidatePath("/roadmap");
  revalidatePath("/history");

  return roadmap;
}

/**
 * Get all roadmaps of current user
 */
export async function getUserRoadmaps() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });
  if (!user) throw new Error("User Not Found");

  return await db.roadmap.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

/**
 * Get a single roadmap owned by current user
 */
export async function getUserRoadmap(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });
  if (!user) throw new Error("User Not Found");

  return await db.roadmap.findUnique({
    where: {
      id,
      userId: user.id,
    },
  });
}

/**
 * Persist completed milestone node IDs inside roadmapData JSON
 */
export async function updateRoadmapProgress(id, completedNodeIds) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const user = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) throw new Error("User Not Found");

  const existing = await db.roadmap.findUnique({
    where: { id, userId: user.id },
  });
  if (!existing) throw new Error("Roadmap not found");

  const safeIds = Array.isArray(completedNodeIds)
    ? Array.from(new Set(completedNodeIds.filter((v) => typeof v === "string")))
    : [];

  const updated = await db.roadmap.update({
    where: { id, userId: user.id },
    data: {
      roadmapData: {
        ...(existing.roadmapData || {}),
        completedNodeIds: safeIds,
      },
    },
  });

  revalidatePath(`/roadmap/${id}`);
  return updated;
}

/**
 * Delete a roadmap owned by current user
 */
export async function deleteRoadmap(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });
  if (!user) throw new Error("User Not Found");

  const deleted = await db.roadmap.delete({
    where: {
      id,
      userId: user.id,
    },
  });

  revalidatePath("/roadmap");
  revalidatePath("/history");

  return deleted;
}
