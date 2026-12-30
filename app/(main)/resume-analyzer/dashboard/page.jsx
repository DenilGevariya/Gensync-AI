import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getUserResumeAnalyses } from "@/actions/analyzeresume";
import AnalysisList from "./_components/analysis-list";

const ResumeAnalysisDashboard = async () => {
  const analyses = await getUserResumeAnalyses();

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between mb-6">
        <div>
          <h1 className="text-5xl md:text-6xl font-bold gradient-title">
            Resume Analyses
          </h1>
          <p className="text-muted-foreground mt-1">
            Review your past ATS resume scans and improvement suggestions.
          </p>
        </div>
        <Link href="/resume-analyzer/upload">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Analyze New Resume
          </Button>
        </Link>
      </div>

      <AnalysisList analyses={analyses} />
    </div>
  );
};

export default ResumeAnalysisDashboard;
