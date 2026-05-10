import type { VercelRequest, VercelResponse } from "@vercel/node";
import { desc } from "drizzle-orm";
import { db, logsTable, suspectsTable } from "../_db";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  const logs = await db.select().from(logsTable).orderBy(desc(logsTable.date));
  const suspects = await db.select().from(suspectsTable);

  const now = new Date();
  const activeSuspects = suspects.filter((s) => s.flaggedUntil > now).length;

  if (logs.length === 0) {
    return res.json({
      avgComfort: null,
      avgSleep: null,
      totalLogs: 0,
      activeSuspects,
      recentTrend: "stable",
      avgHumidity: null,
      avgPollen: null,
      avgUvIndex: null,
      avgAirQuality: null,
    });
  }

  const avgComfort = logs.reduce((sum, l) => sum + l.comfortLevel, 0) / logs.length;
  const avgSleep = logs.reduce((sum, l) => sum + l.sleepRestfulness, 0) / logs.length;

  const withHumidity = logs.filter((l) => l.humidity != null);
  const withPollen = logs.filter((l) => l.pollen != null);
  const withUv = logs.filter((l) => l.uvIndex != null);
  const withAq = logs.filter((l) => l.airQuality != null);

  const avgHumidity =
    withHumidity.length > 0
      ? withHumidity.reduce((sum, l) => sum + (l.humidity ?? 0), 0) / withHumidity.length
      : null;
  const avgPollen =
    withPollen.length > 0
      ? withPollen.reduce((sum, l) => sum + (l.pollen ?? 0), 0) / withPollen.length
      : null;
  const avgUvIndex =
    withUv.length > 0
      ? withUv.reduce((sum, l) => sum + (l.uvIndex ?? 0), 0) / withUv.length
      : null;
  const avgAirQuality =
    withAq.length > 0
      ? withAq.reduce((sum, l) => sum + (l.airQuality ?? 0), 0) / withAq.length
      : null;

  let recentTrend: "improving" | "declining" | "stable" = "stable";
  if (logs.length >= 4) {
    const recent = logs.slice(0, 3);
    const older = logs.slice(3, 6);
    const recentAvg = recent.reduce((s, l) => s + l.comfortLevel, 0) / recent.length;
    const olderAvg = older.reduce((s, l) => s + l.comfortLevel, 0) / older.length;
    if (recentAvg - olderAvg > 0.5) recentTrend = "improving";
    else if (olderAvg - recentAvg > 0.5) recentTrend = "declining";
  }

  return res.json({
    avgComfort: Math.round(avgComfort * 10) / 10,
    avgSleep: Math.round(avgSleep * 10) / 10,
    totalLogs: logs.length,
    activeSuspects,
    recentTrend,
    avgHumidity: avgHumidity != null ? Math.round(avgHumidity * 10) / 10 : null,
    avgPollen: avgPollen != null ? Math.round(avgPollen * 10) / 10 : null,
    avgUvIndex: avgUvIndex != null ? Math.round(avgUvIndex * 10) / 10 : null,
    avgAirQuality: avgAirQuality != null ? Math.round(avgAirQuality * 10) / 10 : null,
  });
}
