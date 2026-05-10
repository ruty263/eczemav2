import type { VercelRequest, VercelResponse } from "@vercel/node";
import { eq } from "drizzle-orm";
import { db, suspectsTable } from "../_db";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "DELETE") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const rawId = Array.isArray(req.query.id) ? req.query.id[0] : req.query.id;
  const id = parseInt(rawId ?? "", 10);

  if (isNaN(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const [deleted] = await db
    .delete(suspectsTable)
    .where(eq(suspectsTable.id, id))
    .returning();

  if (!deleted) {
    return res.status(404).json({ error: "Suspect not found" });
  }

  return res.status(204).end();
}
