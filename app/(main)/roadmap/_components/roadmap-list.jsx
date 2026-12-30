"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Clock, Eye, Loader2, Map, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteRoadmap } from "@/actions/roadmap";

export default function RoadmapList({ roadmaps }) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteRoadmap(id);
      toast.success("Roadmap deleted successfully!");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Failed to delete roadmap");
    } finally {
      setDeletingId(null);
    }
  };

  if (!roadmaps?.length) {
    return (
      <Card>
        <CardHeader className="text-center py-10">
          <Map className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <CardTitle>No Roadmaps Yet</CardTitle>
          <CardDescription>
            Generate your first personalized learning roadmap to get started.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {roadmaps.map((roadmap) => {
        const data = roadmap.roadmapData || {};
        return (
          <Card key={roadmap.id} className="group relative">
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-xl gradient-title">
                      {data.roadmapTitle || roadmap.field}
                    </CardTitle>
                    {data.duration && (
                      <Badge variant="secondary" className="gap-1">
                        <Clock className="h-3 w-3" />
                        {data.duration}
                      </Badge>
                    )}
                  </div>
                  <CardDescription>
                    Topic: {roadmap.field} · Created{" "}
                    {format(new Date(roadmap.createdAt), "PPP")}
                  </CardDescription>
                </div>
                <div className="flex space-x-2 shrink-0">
                  <Button variant="outline" size="icon" asChild>
                    <Link href={`/roadmap/${roadmap.id}`} title="View Roadmap">
                      <Eye className="h-4 w-4" />
                    </Link>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        disabled={deletingId === roadmap.id}
                        title="Delete Roadmap"
                      >
                        {deletingId === roadmap.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Roadmap?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently
                          delete your roadmap for{" "}
                          {data.roadmapTitle || roadmap.field}.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(roadmap.id)}
                          className="bg-destructive text-white hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardHeader>
            {data.description && (
              <CardContent>
                <p className="text-muted-foreground text-sm line-clamp-2">
                  {data.description}
                </p>
              </CardContent>
            )}
          </Card>
        );
      })}
    </div>
  );
}
