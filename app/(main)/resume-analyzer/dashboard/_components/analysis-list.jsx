"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Eye, FileText, Loader2, Trash2 } from "lucide-react";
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
import { deleteResumeAnalysis } from "@/actions/analyzeresume";

const getScoreBadgeClass = (score) => {
  if (score >= 80) return "bg-green-500/15 text-green-400 border-green-500/30";
  if (score >= 60) return "bg-yellow-500/15 text-yellow-400 border-yellow-500/30";
  return "bg-red-500/15 text-red-400 border-red-500/30";
};

export default function AnalysisList({ analyses }) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteResumeAnalysis(id);
      toast.success("Resume analysis deleted successfully!");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Failed to delete resume analysis");
    } finally {
      setDeletingId(null);
    }
  };

  if (!analyses?.length) {
    return (
      <Card>
        <CardHeader className="text-center py-10">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <CardTitle>No Resume Analyses Yet</CardTitle>
          <CardDescription>
            Upload your resume against a job description to get an ATS score and
            tailored recommendations.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {analyses.map((item) => (
        <Card key={item.id} className="group relative">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-xl gradient-title">
                    {item.jobTitle} at {item.companyName}
                  </CardTitle>
                  {item.atsScore !== null && item.atsScore !== undefined && (
                    <Badge
                      variant="outline"
                      className={getScoreBadgeClass(item.atsScore)}
                    >
                      ATS: {item.atsScore}%
                    </Badge>
                  )}
                </div>
                <CardDescription>
                  Analyzed {format(new Date(item.createdAt), "PPP 'at' p")}
                </CardDescription>
              </div>
              <div className="flex space-x-2 shrink-0">
                <Button variant="outline" size="icon" asChild>
                  <Link
                    href={`/resume-analyzer/dashboard/${item.id}`}
                    title="View Analysis"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={deletingId === item.id}
                      title="Delete Analysis"
                    >
                      {deletingId === item.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Resume Analysis?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently
                        delete your analysis for {item.jobTitle} at{" "}
                        {item.companyName}.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(item.id)}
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
          {item.analysis?.summary && (
            <CardContent>
              <p className="text-muted-foreground text-sm line-clamp-2">
                {item.analysis.summary}
              </p>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}
