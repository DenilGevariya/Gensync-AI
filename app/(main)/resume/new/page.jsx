import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import ResumeBuilder from "../_components/resume-builder";

export default function NewResumePage() {
  return (
    <div className="container mx-auto py-6 space-y-4">
      <Link href="/resume">
        <Button variant="link" className="gap-2 pl-0">
          <ArrowLeft className="h-4 w-4" />
          Back to Resumes
        </Button>
      </Link>
      <ResumeBuilder />
    </div>
  );
}

