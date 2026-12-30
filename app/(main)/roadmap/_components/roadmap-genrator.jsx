"use client";
import React, { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import Link from "next/link";
import { LineSquiggle, Loader2, SparkleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createRoadmap } from "@/actions/roadmap";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const RoadmapDialouge = ({ alwaysShowTrigger = false }) => {
  const [field, setField] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false); // control dialog
  const router = useRouter();

  const handleGenerate = async () => {
    if (!field.trim()) return;
    setLoading(true);
    try {
      const res = await createRoadmap(field); //
      console.log("Roadmap created:", res);
      router.push(`/roadmap/${res.id}`);
      setOpen(false); // ✅ close the dialog
      //   later you can redirect, show toast, or update UI with roadmap
    } catch (err) {
      console.error("Error generating roadmap:", err);
      toast.error(err.message || "Failed to generate roadmap");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant={alwaysShowTrigger ? "default" : "outline"}
          className={
            alwaysShowTrigger
              ? "inline-flex items-center gap-2"
              : "hidden md:inline-flex items-center gap-2"
          }
        >
          <LineSquiggle className="h-4 w-4" />
          Generate Roadmap
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enter Position/Skill to Generate Roadmap</DialogTitle>
          <DialogDescription asChild>
            <div className="mt-2">
              <Input
                placeholder="e.g Full Stack Developer"
                value={field}
                disabled={loading}
                onChange={(e) => setField(e.target.value)}
              />
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col sm:flex-row sm:justify-between gap-2">
          <Link
            href="/roadmap"
            onClick={() => setOpen(false)}
            className="text-sm text-muted-foreground hover:text-foreground underline self-center"
          >
            View past roadmaps
          </Link>
          <Button onClick={handleGenerate} disabled={loading || !field.trim()}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <SparkleIcon className="h-4 w-4" />
                Generate
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RoadmapDialouge;
