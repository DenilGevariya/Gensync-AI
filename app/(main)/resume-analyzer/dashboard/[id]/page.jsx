import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getResumeAnalysis } from "@/actions/analyzeresume";
import AnalysisView from "../_components/analysis-view";

const ResumeAnalysisDetailPage = async ({ params }) => {
  const { id } = await params;
  const analysis = await getResumeAnalysis(id);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <Link href="/resume-analyzer/dashboard">
          <Button variant="link" className="gap-2 pl-0">
            <ArrowLeft className="h-4 w-4" />
            Back to Resume Analyses
          </Button>
        </Link>
        <Link href="/resume-analyzer/upload">
          <Button variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Analysis
          </Button>
        </Link>
      </div>

      <AnalysisView analysis={analysis} />
    </div>
  );
};

export default ResumeAnalysisDetailPage;
