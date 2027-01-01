"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  Eye,
  FileText,
  GraduationCap,
  Loader2,
  Map,
  PenBox,
  Scan,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { deleteResumeAnalysis } from "@/actions/analyzeresume";
import { deleteCoverLetter } from "@/actions/cover-letter";
import { deleteResume } from "@/actions/resume";
import { deleteAssessment } from "@/actions/interview";

export default function HistoryView({ history }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [deletingKey, setDeletingKey] = useState(null);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();

    const roadmaps = (history?.roadmaps || []).map((r) => ({
      id: r.id,
      type: "roadmap",
      typeLabel: "Roadmap",
      title: r.roadmapData?.roadmapTitle || r.field,
      subtitle: `Topic: ${r.field}${r.roadmapData?.duration ? ` · ${r.roadmapData.duration}` : ""}`,
      description: r.roadmapData?.description || "",
      date: r.createdAt,
      href: `/roadmap/${r.id}`,
      canDelete: true,
    }));

    const analyses = (history?.resumeAnalyses || []).map((a) => ({
      id: a.id,
      type: "analysis",
      typeLabel: "Resume Analysis",
      title: `${a.jobTitle} at ${a.companyName}`,
      subtitle:
        a.atsScore !== null && a.atsScore !== undefined
          ? `ATS Score: ${a.atsScore}%`
          : "ATS Scan",
      description: a.analysis?.summary || "",
      date: a.createdAt,
      href: `/resume-analyzer/dashboard/${a.id}`,
      canDelete: true,
    }));

    const coverLetters = (history?.coverLetters || []).map((c) => ({
      id: c.id,
      type: "cover-letter",
      typeLabel: "Cover Letter",
      title: `${c.jobTitle} at ${c.companyName}`,
      subtitle: `Status: ${c.status}`,
      description: c.jobDescription || "",
      date: c.createdAt,
      href: `/ai-cover-letter/${c.id}`,
      canDelete: true,
    }));

    const resumes = (history?.resumes || []).map((res) => ({
      id: res.id,
      type: "resume",
      typeLabel: "Resume",
      title: res.title || "My Resume",
      subtitle: "Saved Resume",
      description: res.content?.replace(/[#*`<>]/g, " ").trim() || "",
      date: res.updatedAt,
      href: `/resume/${res.id}`,
      canDelete: true,
    }));

    const assessments = (history?.assessments || []).map((qItem, idx) => ({
      id: qItem.id,
      type: "interview",
      typeLabel: "Interview Quiz",
      title: `${qItem.category} Quiz #${history.assessments.length - idx}`,
      subtitle: `Score: ${qItem.quizScore.toFixed(1)}% · ${qItem.questions?.length || 0} questions`,
      description: qItem.improvementTip || "",
      date: qItem.createdAt,
      href: "/interview",
      canDelete: true,
    }));

    const all = [
      ...roadmaps,
      ...analyses,
      ...coverLetters,
      ...resumes,
      ...assessments,
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    const filterFn = (item) => {
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.typeLabel.toLowerCase().includes(q)
      );
    };

    return {
      all: all.filter(filterFn),
      roadmaps: roadmaps.filter(filterFn),
      analyses: analyses.filter(filterFn),
      coverLetters: coverLetters.filter(filterFn),
      resumes: resumes.filter(filterFn),
      assessments: assessments.filter(filterFn),
    };
  }, [history, query]);

  const handleDelete = async (item) => {
    const key = `${item.type}-${item.id}`;
    setDeletingKey(key);
    try {
      if (item.type === "roadmap") await deleteRoadmap(item.id);
      else if (item.type === "analysis") await deleteResumeAnalysis(item.id);
      else if (item.type === "cover-letter") await deleteCoverLetter(item.id);
      else if (item.type === "resume") await deleteResume(item.id);
      else if (item.type === "interview") await deleteAssessment(item.id);
      toast.success(`${item.typeLabel} deleted`);
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Failed to delete item");
    } finally {
      setDeletingKey(null);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "roadmap":
        return <Map className="h-4 w-4 text-blue-400" />;
      case "analysis":
        return <Scan className="h-4 w-4 text-emerald-400" />;
      case "cover-letter":
        return <PenBox className="h-4 w-4 text-purple-400" />;
      case "resume":
        return <FileText className="h-4 w-4 text-amber-400" />;
      default:
        return <GraduationCap className="h-4 w-4 text-cyan-400" />;
    }
  };

  const renderList = (list) => {
    if (!list.length) {
      return (
        <Card>
          <CardHeader className="text-center py-10">
            <CardTitle>No Previous Generations Found</CardTitle>
            <CardDescription>
              {query
                ? "Try clearing your search filter."
                : "Your generated roadmaps, resume analyses, cover letters, resumes, and quizzes will appear here."}
            </CardDescription>
          </CardHeader>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        {list.map((item) => (
          <Card key={`${item.type}-${item.id}`}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="gap-1.5">
                      {getTypeIcon(item.type)}
                      {item.typeLabel}
                    </Badge>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                  </div>
                  <CardDescription>
                    {item.subtitle} · {format(new Date(item.date), "PPP 'at' p")}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link href={item.href}>
                    <Button variant="outline" size="icon" title="Open">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                  {item.canDelete && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          title="Delete"
                          disabled={deletingKey === `${item.type}-${item.id}`}
                        >
                          {deletingKey === `${item.type}-${item.id}` ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Delete {item.typeLabel}?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete &ldquo;{item.title}&rdquo;. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(item)}>
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              </div>
            </CardHeader>
            {item.description && (
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {item.description}
                </p>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, company, topic..."
          className="pl-9"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="all">All ({items.all.length})</TabsTrigger>
          <TabsTrigger value="roadmaps">
            Roadmaps ({items.roadmaps.length})
          </TabsTrigger>
          <TabsTrigger value="analyses">
            Resume Analyses ({items.analyses.length})
          </TabsTrigger>
          <TabsTrigger value="resumes">
            Resumes ({items.resumes.length})
          </TabsTrigger>
          <TabsTrigger value="cover-letters">
            Cover Letters ({items.coverLetters.length})
          </TabsTrigger>
          <TabsTrigger value="interviews">
            Interviews ({items.assessments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4">
          {renderList(items.all)}
        </TabsContent>
        <TabsContent value="roadmaps" className="mt-4">
          {renderList(items.roadmaps)}
        </TabsContent>
        <TabsContent value="analyses" className="mt-4">
          {renderList(items.analyses)}
        </TabsContent>
        <TabsContent value="resumes" className="mt-4">
          {renderList(items.resumes)}
        </TabsContent>
        <TabsContent value="cover-letters" className="mt-4">
          {renderList(items.coverLetters)}
        </TabsContent>
        <TabsContent value="interviews" className="mt-4">
          {renderList(items.assessments)}
        </TabsContent>
      </Tabs>
    </div>
  );
}
