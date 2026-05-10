import React, { useState } from "react";
import { format, isBefore, parseISO } from "date-fns";
import { Loader2, Plus, Clock, History, Trash2 } from "lucide-react";

import { useGetSuspects, useCreateSuspect, useDeleteSuspect, getGetSuspectsQueryKey } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Suspects() {
  const { data: suspects, isLoading } = useGetSuspects();
  const createSuspect = useCreateSuspect();
  const deleteSuspect = useDeleteSuspect();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [newSuspect, setNewSuspect] = useState("");
  const [newRoutine, setNewRoutine] = useState("");

  const handleAdd = (entryType: "suspect" | "routine", description: string, clearInput: () => void) => {
    if (!description.trim()) return;

    createSuspect.mutate(
      {
        data: {
          entryType,
          description: description.trim(),
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSuspectsQueryKey() });
          clearInput();
          toast({
            title: "Added",
            description: `New ${entryType} tracked. It will be flagged for 72 hours.`,
          });
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteSuspect.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSuspectsQueryKey() });
          toast({
            title: "Deleted",
            description: "Entry removed.",
          });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const now = new Date();
  const activeEntries = suspects?.filter((s) => s.isActive && isBefore(now, parseISO(s.flaggedUntil))) || [];
  const pastEntries = suspects?.filter((s) => !s.isActive || !isBefore(now, parseISO(s.flaggedUntil))) || [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-semibold text-primary">Suspects & Routine</h1>
        <p className="text-muted-foreground">
          Track new elements introduced into your environment or daily rhythm. Items are actively flagged for 72 hours.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-primary/20 shadow-sm bg-accent/5 border-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Add a New Suspect</CardTitle>
            <CardDescription>e.g., new food, pet exposure, hormonal shifts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-2">
              <Input
                placeholder="What's new?"
                value={newSuspect}
                onChange={(e) => setNewSuspect(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd("suspect", newSuspect, () => setNewSuspect(""))}
                className="bg-background"
              />
              <Button
                onClick={() => handleAdd("suspect", newSuspect, () => setNewSuspect(""))}
                disabled={createSuspect.isPending || !newSuspect.trim()}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/20 shadow-sm bg-secondary/20 border-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Update Routine</CardTitle>
            <CardDescription>e.g., new laundry detergent, different shower schedule</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-2">
              <Input
                placeholder="What changed?"
                value={newRoutine}
                onChange={(e) => setNewRoutine(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd("routine", newRoutine, () => setNewRoutine(""))}
                className="bg-background"
              />
              <Button
                variant="secondary"
                onClick={() => handleAdd("routine", newRoutine, () => setNewRoutine(""))}
                disabled={createSuspect.isPending || !newRoutine.trim()}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="active" className="w-full mt-8">
        <TabsList className="grid w-full grid-cols-2 bg-muted/50 p-1 rounded-lg">
          <TabsTrigger value="active" className="rounded-md">
            <Clock className="mr-2 h-4 w-4" /> Active ({activeEntries.length})
          </TabsTrigger>
          <TabsTrigger value="past" className="rounded-md">
            <History className="mr-2 h-4 w-4" /> Past ({pastEntries.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-6 space-y-4">
          {activeEntries.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl border border-dashed border-border">
              <p>No active suspects right now.</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {activeEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 rounded-xl border border-primary/20 bg-card shadow-sm transition-all hover:shadow-md"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={entry.entryType === "suspect" ? "default" : "secondary"}>
                        {entry.entryType}
                      </Badge>
                      <span className="font-medium text-card-foreground">{entry.description}</span>
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center">
                      <Clock className="mr-1 h-3 w-3" />
                      Active until {format(parseISO(entry.flaggedUntil), "MMM d, h:mm a")}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(entry.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="past" className="mt-6 space-y-4">
          {pastEntries.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl border border-dashed border-border">
              <p>No past entries.</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {pastEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/30 opacity-75"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-muted-foreground">
                        {entry.entryType}
                      </Badge>
                      <span className="font-medium text-muted-foreground line-through decoration-muted-foreground/30">
                        {entry.description}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Expired {format(parseISO(entry.flaggedUntil), "MMM d, yyyy")}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(entry.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
