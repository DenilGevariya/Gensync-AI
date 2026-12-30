import React from "react";
import Link from "next/link";
import { History } from "lucide-react";
import { Button } from "@/components/ui/button";
import UploadForm from "./_components/upload-form";

const ResumeUploadPage = () => {
  return (
    <main className="max-w-2xl mx-auto px-2">
      <div className="flex justify-end pt-4">
        <Link href="/resume-analyzer/dashboard">
          <Button variant="outline" size="sm" className="gap-2">
            <History className="h-4 w-4" />
            View Past Analyses
          </Button>
        </Link>
      </div>
      <UploadForm />
    </main>
  );
};

export default ResumeUploadPage;
