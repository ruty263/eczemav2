import type { VercelRequest, VercelResponse } from "@vercel/node";
import { and, gte, lte, desc } from "drizzle-orm";
import { z } from "zod";
import PDFDocument from "pdfkit";
import { db, logsTable, suspectsTable } from "../_db";

const ExportPdfSchema = z.object({
  startDate: z.string().min(1),
  endDate: z.string().min(1),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const parsed = ExportPdfSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.message });
  }

  const { startDate, endDate } = parsed.data;

  const logs = await db
    .select()
    .from(logsTable)
    .where(and(gte(logsTable.date, startDate), lte(logsTable.date, endDate)))
    .orderBy(logsTable.date);

  const suspects = await db
    .select()
    .from(suspectsTable)
    .orderBy(desc(suspectsTable.createdAt));

  if (logs.length === 0) {
    return res.status(400).json({ error: "No logs found for the selected date range" });
  }

  const avgComfort = logs.reduce((s, l) => s + l.comfortLevel, 0) / logs.length;
  const avgSleep = logs.reduce((s, l) => s + l.sleepRestfulness, 0) / logs.length;

  const withHumidity = logs.filter((l) => l.humidity != null);
  const avgHumidity =
    withHumidity.length > 0
      ? withHumidity.reduce((s, l) => s + (l.humidity ?? 0), 0) / withHumidity.length
      : null;

  const withPollen = logs.filter((l) => l.pollen != null);
  const avgPollen =
    withPollen.length > 0
      ? withPollen.reduce((s, l) => s + (l.pollen ?? 0), 0) / withPollen.length
      : null;

  const suspectPeriods = suspects.filter((s) => {
    const created = s.createdAt.toISOString().split("T")[0];
    const flagged = s.flaggedUntil.toISOString().split("T")[0];
    return created <= endDate && flagged >= startDate;
  });

  const doc = new PDFDocument({ margin: 50, size: "A4" });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="element-journal-${startDate}-to-${endDate}.pdf"`,
  );

  doc.pipe(res);

  const teal = "#1a6b6b";
  const slate = "#475569";
  const lightGray = "#f1f5f9";
  const darkText = "#1e293b";

  doc.fillColor(teal).fontSize(24).font("Helvetica-Bold").text("Element Journal", 50, 50);
  doc.fillColor(slate).fontSize(12).font("Helvetica").text("Personal Lifestyle Report", 50, 80);
  doc.fillColor(slate).fontSize(10).text(`Period: ${startDate} to ${endDate}`, 50, 100);

  doc.moveTo(50, 120).lineTo(545, 120).strokeColor(teal).lineWidth(2).stroke();
  doc.moveDown(2);

  doc.fillColor(darkText).fontSize(14).font("Helvetica-Bold").text("Summary", 50, 135);
  doc.rect(50, 155, 495, 90).fillColor(lightGray).fill();
  doc.fillColor(darkText).fontSize(11).font("Helvetica");

  const summaryY = 165;
  doc.text(`Total Check-ins: ${logs.length}`, 65, summaryY);
  doc.text(`Average Comfort Level: ${avgComfort.toFixed(1)} / 10`, 65, summaryY + 18);
  doc.text(`Average Sleep Restfulness: ${avgSleep.toFixed(1)} / 10`, 65, summaryY + 36);
  if (avgHumidity != null) doc.text(`Average Humidity: ${avgHumidity.toFixed(1)}%`, 300, summaryY);
  if (avgPollen != null) doc.text(`Average Pollen Index: ${avgPollen.toFixed(1)}`, 300, summaryY + 18);

  doc.fillColor(darkText).fontSize(14).font("Helvetica-Bold").text("Daily Logs", 50, 260);
  doc.moveTo(50, 278).lineTo(545, 278).strokeColor(teal).lineWidth(1).stroke();

  let y = 285;

  for (const log of logs) {
    if (y > 720) {
      doc.addPage();
      y = 50;
    }

    doc.fillColor(darkText).fontSize(11).font("Helvetica-Bold").text(log.date, 50, y);

    const toggles = [];
    if (log.intenseSweat) toggles.push("Intense Sweat");
    if (log.swimming) toggles.push("Swimming");
    if (log.hardWaterArea) toggles.push("Hard Water Area");
    if (log.highStress) toggles.push("High Stress");

    doc.fillColor(slate).fontSize(10).font("Helvetica");
    doc.text(
      `Comfort: ${log.comfortLevel}/10  |  Sleep: ${log.sleepRestfulness}/10${toggles.length > 0 ? "  |  " + toggles.join(", ") : ""}`,
      50,
      y + 14,
    );

    if (log.humidity != null || log.pollen != null || log.uvIndex != null || log.airQuality != null) {
      const envParts = [];
      if (log.humidity != null) envParts.push(`Humidity: ${log.humidity.toFixed(0)}%`);
      if (log.pollen != null) envParts.push(`Pollen: ${log.pollen.toFixed(1)}`);
      if (log.uvIndex != null) envParts.push(`UV: ${log.uvIndex.toFixed(1)}`);
      if (log.airQuality != null) envParts.push(`AQI: ${log.airQuality.toFixed(0)}`);
      doc.text(`Env: ${envParts.join("  |  ")}`, 50, y + 26);
    }

    if (log.notes) {
      doc.text(`Notes: ${log.notes}`, 50, y + 38, { width: 495 });
      y += 55;
    } else {
      y += 45;
    }

    doc.moveTo(50, y - 5).lineTo(545, y - 5).strokeColor("#e2e8f0").lineWidth(0.5).stroke();
  }

  if (suspectPeriods.length > 0) {
    if (y > 650) {
      doc.addPage();
      y = 50;
    } else {
      y += 10;
    }

    doc.fillColor(darkText).fontSize(14).font("Helvetica-Bold").text("Suspects & Routine Changes", 50, y);
    doc.moveTo(50, y + 18).lineTo(545, y + 18).strokeColor(teal).lineWidth(1).stroke();
    y += 25;

    for (const s of suspectPeriods) {
      if (y > 720) {
        doc.addPage();
        y = 50;
      }

      const typeLabel = s.entryType === "suspect" ? "Suspect" : "Routine Change";
      const flaggedUntilStr = s.flaggedUntil.toISOString().split("T")[0];

      doc.fillColor(darkText).fontSize(11).font("Helvetica-Bold").text(typeLabel, 50, y);
      doc.fillColor(slate).fontSize(10).font("Helvetica").text(s.description, 50, y + 14);
      doc.text(`Added: ${s.createdAt.toISOString().split("T")[0]}  |  Flagged until: ${flaggedUntilStr}`, 50, y + 26);

      y += 42;
      doc.moveTo(50, y - 5).lineTo(545, y - 5).strokeColor("#e2e8f0").lineWidth(0.5).stroke();
    }
  }

  doc.moveTo(50, doc.page.height - 60).lineTo(545, doc.page.height - 60).strokeColor("#cbd5e1").lineWidth(0.5).stroke();
  doc
    .fillColor(slate)
    .fontSize(8)
    .font("Helvetica")
    .text(
      "Personal lifestyle journal. No medical advice or clinical monitoring provided.",
      50,
      doc.page.height - 45,
      { align: "center", width: 495 },
    );

  doc.end();
}
