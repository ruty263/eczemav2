import { pgTable, text, serial, timestamp, integer, boolean, real } from "drizzle-orm/pg-core";

export const logsTable = pgTable("logs", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  comfortLevel: integer("comfort_level").notNull(),
  sleepRestfulness: integer("sleep_restfulness").notNull(),
  intenseSweat: boolean("intense_sweat").notNull().default(false),
  swimming: boolean("swimming").notNull().default(false),
  hardWaterArea: boolean("hard_water_area").notNull().default(false),
  highStress: boolean("high_stress").notNull().default(false),
  humidity: real("humidity"),
  pollen: real("pollen"),
  uvIndex: real("uv_index"),
  airQuality: real("air_quality"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  locationName: text("location_name"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const suspectsTable = pgTable("suspects", {
  id: serial("id").primaryKey(),
  entryType: text("entry_type").notNull(),
  description: text("description").notNull(),
  flaggedUntil: timestamp("flagged_until", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Log = typeof logsTable.$inferSelect;
export type Suspect = typeof suspectsTable.$inferSelect;
