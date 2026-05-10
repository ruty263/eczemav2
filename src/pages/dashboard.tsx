import React from "react";
import { format, parseISO } from "date-fns";
import { Loader2, TrendingUp, TrendingDown, Minus, AlertCircle } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useGetDashboardSummary, useGetDashboardCorrelations, useGetDetectiveInsights } from "@/lib/api-client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: correlations, isLoading: loadingCorrelations } = useGetDashboardCorrelations({ days: 30 });
  const { data: insights, isLoading: loadingInsights } = useGetDetectiveInsights();

  const isLoading = loadingSummary || loadingCorrelations || loadingInsights;

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const TrendIcon = summary?.recentTrend === "improving" ? TrendingUp : summary?.recentTrend === "declining" ? TrendingDown : Minus;
  const trendColor = summary?.recentTrend === "improving" ? "text-emerald-500" : summary?.recentTrend === "declining" ? "text-destructive" : "text-muted-foreground";

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-semibold text-primary">Dashboard</h1>
        <p className="text-muted-foreground">Your patterns and overall wellness trends.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-primary/20 shadow-sm bg-primary/5">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Avg Comfort</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-serif text-primary">{summary?.avgComfort?.toFixed(1) || "-"}</span>
              <span className="text-sm text-muted-foreground">/ 10</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/20 shadow-sm bg-primary/5">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Avg Sleep</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-serif text-primary">{summary?.avgSleep?.toFixed(1) || "-"}</span>
              <span className="text-sm text-muted-foreground">/ 10</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Total Logs</p>
            <p className="text-3xl font-serif">{summary?.totalLogs}</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Recent Trend</p>
            <div className="flex items-center gap-2 mt-2">
              <TrendIcon className={`h-6 w-6 ${trendColor}`} />
              <span className="capitalize font-medium">{summary?.recentTrend}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-primary/20 shadow-sm">
        <CardHeader>
          <CardTitle>Comfort & Environment</CardTitle>
          <CardDescription>Over the last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            {correlations && correlations.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={correlations} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorComfort" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(str) => format(parseISO(str), "MMM d")}
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 10]}
                  />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: "hsl(var(--card))", borderRadius: "8px", border: "1px solid hsl(var(--border))" }}
                    labelFormatter={(label) => format(parseISO(label), "MMMM d, yyyy")}
                  />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="comfortLevel"
                    name="Comfort"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorComfort)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
                Not enough data yet.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-accent/40 shadow-sm bg-accent/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-accent" />
            Pattern Alerts
          </CardTitle>
          <CardDescription>We noticed these suspects were active on days when comfort was low (below 5).</CardDescription>
        </CardHeader>
        <CardContent>
          {insights && insights.length > 0 ? (
            <div className="space-y-4">
              {insights.map((insight, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-card border border-accent/20 shadow-sm relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent"></div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-medium">{format(parseISO(insight.logDate), "EEEE, MMMM d")}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Comfort Level:</span>
                      <Badge variant="destructive" className="font-serif px-2 py-0">{insight.comfortLevel}/10</Badge>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {insight.activeSuspects.map(s => (
                      <Badge key={s.id} variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20">
                        {s.description} ({s.entryType})
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-muted-foreground bg-card rounded-xl border border-dashed border-border">
              No strong negative patterns detected yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
