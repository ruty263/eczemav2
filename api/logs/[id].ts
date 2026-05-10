import type { VercelRequest, VercelResponse } from "@vercel/node";
import { eq } from "drizzle-orm";
import { db, logsTable } from "../_db";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const rawId = Array.isArray(req.query.id) ? req.query.id[0] : req.query.id;
  const id = parseInt(rawId ?? "", 10);

  if (isNaN(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const [log] = await db
    .select()
    .from(logsTable)
    .where(eq(logsTable.id, id));

  if (!log) {
    return res.status(404).json({ error: "Log not found" });
  }

  return res.json({ ...log, createdAt: log.createdAt.toISOString() });
}
