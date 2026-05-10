import type { VercelRequest, VercelResponse } from "@vercel/node";
import { desc } from "drizzle-orm";
import { z } from "zod";
import { db, suspectsTable } from "../_db";
import type { Suspect } from "../_schema";

const CreateSuspectSchema = z.object({
  entryType: z.enum(["suspect", "routine"]),
  description: z.string().min(1),
});

function formatSuspect(s: Suspect) {
  const now = new Date();
  return {
    ...s,
    flaggedUntil: s.flaggedUntil.toISOString(),
    createdAt: s.createdAt.toISOString(),
    isActive: s.flaggedUntil > now,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "GET") {
    const suspects = await db
      .select()
      .from(suspectsTable)
      .orderBy(suspectsTable.createdAt);

    return res.json(suspects.map(formatSuspect));
  }

  if (req.method === "POST") {
    const parsed = CreateSuspectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.message });
    }

    const flaggedUntil = new Date();
    flaggedUntil.setHours(flaggedUntil.getHours() + 72);

    const [suspect] = await db
      .insert(suspectsTable)
      .values({
        entryType: parsed.data.entryType,
        description: parsed.data.description,
        flaggedUntil,
      })
      .returning();

    return res.status(201).json(formatSuspect(suspect));
  }

  return res.status(405).json({ error: "Method not allowed" });
}
