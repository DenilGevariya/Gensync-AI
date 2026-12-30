import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getResume } from "@/actions/resume";
import ResumeBuilder from "../_components/resume-builder";

export default async function EditResumePage({ params }) {
  const { id } = await params;
  const resume = await getResume(id);

  if (!resume) {
    return (
      <div className="container mx-auto py-12 text-center space-y-4">
        <p className="text-muted-foreground">Resume not found.</p>
        <Link href="/resume">
          <Button variant="outline">Back to Resumes</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-4">
      <Link href="/resume">
        <Button variant="link" className="gap-2 pl-0">
          <ArrowLeft className="h-4 w-4" />
          Back to Resumes
        </Button>
      </Link>
      <ResumeBuilder
        resumeId={resume.id}
        initialTitle={resume.title}
        initialContent={resume.content}
        initialFormData={resume.formData}
      />
    </div>
  );
}

