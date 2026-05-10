import type { VercelRequest, VercelResponse } from "@vercel/node";
import { sql, desc } from "drizzle-orm";
import { db, logsTable, suspectsTable } from "../_db";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  const logs = await db
    .select()
    .from(logsTable)
    .where(sql`${logsTable.comfortLevel} <= 5`)
    .orderBy(desc(logsTable.date));

  const suspects = await db.select().from(suspectsTable);
  const now = new Date();

  const insights = logs
    .map((log) => {
      const logDate = new Date(log.date);
      const windowStart = new Date(log.date);
      windowStart.setHours(windowStart.getHours() - 72);

      const activeSuspects = suspects
        .filter((s) => {
          const created = new Date(s.createdAt);
          return created >= windowStart && created <= logDate;
        })
        .map((s) => ({
          ...s,
          flaggedUntil: s.flaggedUntil.toISOString(),
          createdAt: s.createdAt.toISOString(),
          isActive: s.flaggedUntil > now,
        }));

      return {
        logDate: log.date,
        comfortLevel: log.comfortLevel,
        activeSuspects,
      };
    })
    .filter((i) => i.activeSuspects.length > 0);

  return res.json(insights);
}
