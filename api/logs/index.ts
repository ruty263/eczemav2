import type { VercelRequest, VercelResponse } from "@vercel/node";
import { eq, gte, lte, and, desc } from "drizzle-orm";
import { z } from "zod";
import { db, logsTable } from "../_db";

const GetLogsQuerySchema = z.object({
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
});

const CreateLogSchema = z.object({
  date: z.string(),
  comfortLevel: z.number().int().min(1).max(10),
  sleepRestfulness: z.number().int().min(1).max(10),
  intenseSweat: z.boolean().default(false),
  swimming: z.boolean().default(false),
  hardWaterArea: z.boolean().default(false),
  highStress: z.boolean().default(false),
  humidity: z.number().nullable().optional(),
  pollen: z.number().nullable().optional(),
  uvIndex: z.number().nullable().optional(),
  airQuality: z.number().nullable().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  locationName: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "GET") {
    const query = GetLogsQuerySchema.safeParse(req.query);
    if (!query.success) {
      return res.status(400).json({ error: query.error.message });
    }

    const conditions = [];
    if (query.data.startDate) {
      conditions.push(gte(logsTable.date, query.data.startDate));
    }
    if (query.data.endDate) {
      conditions.push(lte(logsTable.date, query.data.endDate));
    }

    const logs = await db
      .select()
      .from(logsTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(logsTable.date));

    return res.json(
      logs.map((l) => ({ ...l, createdAt: l.createdAt.toISOString() }))
    );
  }

  if (req.method === "POST") {
    const parsed = CreateLogSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.message });
    }

    const [log] = await db.insert(logsTable).values(parsed.data).returning();
    return res.status(201).json({ ...log, createdAt: log.createdAt.toISOString() });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
