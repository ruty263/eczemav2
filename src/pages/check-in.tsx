import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { MapPin, Loader2, Info } from "lucide-react";
import { useLocation } from "wouter";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useCreateLog, getGetLogsQueryKey } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";

import { getEnvironmentalData } from "@/lib/location";

const checkInSchema = z.object({
  comfortLevel: z.number().min(1).max(10),
  sleepRestfulness: z.number().min(1).max(10),
  intenseSweat: z.boolean().default(false),
  swimming: z.boolean().default(false),
  hardWaterArea: z.boolean().default(false),
  highStress: z.boolean().default(false),
  notes: z.string().optional(),
});

type CheckInFormValues = z.infer<typeof checkInSchema>;

export default function CheckIn() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const createLog = useCreateLog();

  const [envData, setEnvData] = useState<{
    humidity: number | null;
    uvIndex: number | null;
    airQuality: number | null;
    latitude: number | null;
    longitude: number | null;
  }>({
    humidity: null,
    uvIndex: null,
    airQuality: null,
    latitude: null,
    longitude: null,
  });
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);

  const form = useForm<CheckInFormValues>({
    resolver: zodResolver(checkInSchema),
    defaultValues: {
      comfortLevel: 5,
      sleepRestfulness: 5,
      intenseSweat: false,
      swimming: false,
      hardWaterArea: false,
      highStress: false,
      notes: "",
    },
  });

  const fetchLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation not supported",
        description: "Your browser doesn't support geolocation.",
        variant: "destructive",
      });
      return;
    }

    setIsFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const data = await getEnvironmentalData(latitude, longitude);
        setEnvData({
          ...data,
          latitude,
          longitude,
        });
        setIsFetchingLocation(false);
        toast({
          title: "Location detected",
          description: "Environmental data fetched successfully.",
        });
      },
      (error) => {
        console.error(error);
        setIsFetchingLocation(false);
        toast({
          title: "Location access denied",
          description: "You can still submit your log without environmental data.",
          variant: "destructive",
        });
      }
    );
  };

  const onSubmit = (data: CheckInFormValues) => {
    createLog.mutate(
      {
        data: {
          date: new Date().toISOString(),
          comfortLevel: data.comfortLevel,
          sleepRestfulness: data.sleepRestfulness,
          intenseSweat: data.intenseSweat,
          swimming: data.swimming,
          hardWaterArea: data.hardWaterArea,
          highStress: data.highStress,
          notes: data.notes || null,
          humidity: envData.humidity,
          uvIndex: envData.uvIndex,
          airQuality: envData.airQuality,
          latitude: envData.latitude,
          longitude: envData.longitude,
          pollen: null,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetLogsQueryKey() });
          toast({
            title: "Check-in complete",
            description: "Your daily log has been saved.",
          });
          setLocation("/dashboard");
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to save your log. Please try again.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-semibold text-primary">Daily Check-in</h1>
        <p className="text-muted-foreground">Record your comfort and notice what surrounds you today.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card className="border-primary/20 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-medium flex items-center justify-between">
                Core Tracking
                <span className="text-sm font-normal text-muted-foreground">{format(new Date(), "EEEE, MMMM d")}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <FormField
                control={form.control}
                name="comfortLevel"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-end mb-2">
                      <FormLabel className="text-base">Overall Comfort</FormLabel>
                      <span className="font-serif text-2xl text-primary">{field.value}</span>
                    </div>
                    <FormControl>
                      <Slider
                        min={1}
                        max={10}
                        step={1}
                        value={[field.value]}
                        onValueChange={(vals) => field.onChange(vals[0])}
                        className="py-4"
                      />
                    </FormControl>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Uncomfortable</span>
                      <span>Very Comfortable</span>
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sleepRestfulness"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-end mb-2">
                      <FormLabel className="text-base">Sleep Quality</FormLabel>
                      <span className="font-serif text-2xl text-primary">{field.value}</span>
                    </div>
                    <FormControl>
                      <Slider
                        min={1}
                        max={10}
                        step={1}
                        value={[field.value]}
                        onValueChange={(vals) => field.onChange(vals[0])}
                        className="py-4"
                      />
                    </FormControl>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Restless</span>
                      <span>Deeply Rested</span>
                    </div>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="border-primary/20 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-medium">Environmental Factors</CardTitle>
              <CardDescription>Get local weather data to help identify patterns.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center p-4 bg-muted/50 rounded-lg">
                <Button
                  type="button"
                  variant="outline"
                  onClick={fetchLocation}
                  disabled={isFetchingLocation || envData.latitude !== null}
                  className="shrink-0"
                >
                  {isFetchingLocation ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <MapPin className="mr-2 h-4 w-4" />
                  )}
                  {envData.latitude !== null ? "Location Set" : "Get Current Location"}
                </Button>

                <div className="flex-1 text-sm text-muted-foreground flex items-center">
                  <Info className="mr-2 h-4 w-4 text-primary" />
                  {envData.latitude !== null ? (
                    <span className="flex gap-4">
                      {envData.humidity !== null && <span>Humidity: {envData.humidity}%</span>}
                      {envData.uvIndex !== null && <span>UV: {envData.uvIndex}</span>}
                      {envData.airQuality !== null && <span>AQI: {envData.airQuality}</span>}
                    </span>
                  ) : (
                    "Optional: captures humidity, UV, and air quality"
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                <FormField
                  control={form.control}
                  name="intenseSweat"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Intense Activity</FormLabel>
                        <FormDescription>Heavy sweating today</FormDescription>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="swimming"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Swimming</FormLabel>
                        <FormDescription>Pool or ocean water</FormDescription>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hardWaterArea"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Hard Water</FormLabel>
                        <FormDescription>Showered in hard water</FormDescription>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="highStress"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">High Stress</FormLabel>
                        <FormDescription>Unusual tension or anxiety</FormDescription>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-medium">Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        placeholder="Any additional thoughts about today's comfort..."
                        className="resize-none h-24"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Button type="submit" size="lg" className="w-full text-lg h-14" disabled={createLog.isPending}>
            {createLog.isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
            Save Daily Log
          </Button>
        </form>
      </Form>
    </div>
  );
}
