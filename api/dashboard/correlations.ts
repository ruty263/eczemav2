import type { VercelRequest, VercelResponse } from "@vercel/node";
import { gte } from "drizzle-orm";
import { z } from "zod";
import { db, logsTable, suspectsTable } from "../_db";

const QuerySchema = z.object({
  days: z.coerce.number().optional().nullable(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const query = QuerySchema.safeParse(req.query);
  if (!query.success) {
    return res.status(400).json({ error: query.error.message });
  }

  const days = query.data.days ?? 30;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().split("T")[0];

  const logs = await db
    .select()
    .from(logsTable)
    .where(gte(logsTable.date, cutoffStr))
    .orderBy(logsTable.date);

  const suspects = await db.select().from(suspectsTable);

  const points = logs.map((l) => {
    const logDate = new Date(l.date);
    const hasSuspect = suspects.some((s) => {
      const created = new Date(s.createdAt);
      const flagged = new Date(s.flaggedUntil);
      return created <= logDate && flagged >= logDate;
    });

    return {
      date: l.date,
      comfortLevel: l.comfortLevel,
      sleepRestfulness: l.sleepRestfulness,
      humidity: l.humidity ?? null,
      pollen: l.pollen ?? null,
      uvIndex: l.uvIndex ?? null,
      airQuality: l.airQuality ?? null,
      hasSuspect,
    };
  });

  return res.json(points);
}
