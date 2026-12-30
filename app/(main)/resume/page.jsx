import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getResumes } from "@/actions/resume";
import ResumeList from "./_components/resume-list";

export default async function ResumePage() {
  const resumes = await getResumes();

  return (
    <div className="container mx-auto py-6">
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between mb-6">
        <div>
          <h1 className="text-5xl md:text-6xl font-bold gradient-title">
            My Resumes
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your tailored resumes or build a new ATS-ready version.
          </p>
        </div>
        <Link href="/resume/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create New Resume
          </Button>
        </Link>
      </div>

      <ResumeList resumes={resumes} />
    </div>
  );
}
