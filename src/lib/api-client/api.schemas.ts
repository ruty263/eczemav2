export interface HealthStatus {
  status: string;
}

export interface Log {
  id: number;
  date: string;
  comfortLevel: number;
  sleepRestfulness: number;
  intenseSweat: boolean;
  swimming: boolean;
  hardWaterArea: boolean;
  highStress: boolean;
  humidity: number | null;
  pollen: number | null;
  uvIndex: number | null;
  airQuality: number | null;
  latitude: number | null;
  longitude: number | null;
  locationName: string | null;
  notes: string | null;
  createdAt: string;
}

export interface CreateLogBody {
  date: string;
  comfortLevel: number;
  sleepRestfulness: number;
  intenseSweat: boolean;
  swimming: boolean;
  hardWaterArea: boolean;
  highStress: boolean;
  humidity?: number | null;
  pollen?: number | null;
  uvIndex?: number | null;
  airQuality?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  locationName?: string | null;
  notes?: string | null;
}

export type SuspectEntryType =
  (typeof SuspectEntryType)[keyof typeof SuspectEntryType];

export const SuspectEntryType = {
  suspect: "suspect",
  routine: "routine",
} as const;

export interface Suspect {
  id: number;
  entryType: SuspectEntryType;
  description: string;
  flaggedUntil: string;
  isActive: boolean;
  createdAt: string;
}

export type CreateSuspectBodyEntryType =
  (typeof CreateSuspectBodyEntryType)[keyof typeof CreateSuspectBodyEntryType];

export const CreateSuspectBodyEntryType = {
  suspect: "suspect",
  routine: "routine",
} as const;

export interface CreateSuspectBody {
  entryType: CreateSuspectBodyEntryType;
  description: string;
}

export type DashboardSummaryRecentTrend =
  (typeof DashboardSummaryRecentTrend)[keyof typeof DashboardSummaryRecentTrend];

export const DashboardSummaryRecentTrend = {
  improving: "improving",
  declining: "declining",
  stable: "stable",
} as const;

export interface DashboardSummary {
  avgComfort: number | null;
  avgSleep: number | null;
  totalLogs: number;
  activeSuspects: number;
  recentTrend: DashboardSummaryRecentTrend;
  avgHumidity: number | null;
  avgPollen: number | null;
  avgUvIndex: number | null;
  avgAirQuality: number | null;
}

export interface CorrelationPoint {
  date: string;
  comfortLevel: number;
  sleepRestfulness: number;
  humidity: number | null;
  pollen: number | null;
  uvIndex: number | null;
  airQuality: number | null;
  hasSuspect: boolean;
}

export interface DetectiveInsight {
  logDate: string;
  comfortLevel: number;
  activeSuspects: Suspect[];
}

export interface ExportPdfBody {
  startDate: string;
  endDate: string;
}

export type GetLogsParams = {
  startDate?: string | null;
  endDate?: string | null;
};

export type GetDashboardCorrelationsParams = {
  days?: number | null;
};
