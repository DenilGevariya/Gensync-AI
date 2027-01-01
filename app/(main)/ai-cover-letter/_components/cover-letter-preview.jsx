"use client";

import React, { useState } from "react";
import MDEditor from "@uiw/react-md-editor";
import { useTheme } from "next-themes";
import {
  Copy,
  Check,
  Download,
  Edit,
  Loader2,
  Monitor,
  Save,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { rewriteCoverLetter, updateCoverLetter } from "@/actions/cover-letter";

const CoverLetterPreview = ({
  coverLetterId,
  content: initialContent = "",
  initialStatus = "completed",
  fileName = "cover-letter",
}) => {
  const { resolvedTheme } = useTheme();
  const [content, setContent] = useState(initialContent || "");
  const [status, setStatus] = useState(initialStatus || "completed");
  const [mode, setMode] = useState("preview");
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [rewriting, setRewriting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success("Copied cover letter to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Failed to copy text");
    }
  };

  const handleSave = async (nextStatus = status) => {
    if (!coverLetterId) return;
    setSaving(true);
    try {
      await updateCoverLetter(coverLetterId, { content, status: nextStatus });
      setStatus(nextStatus);
      toast.success("Cover letter saved");
    } catch (err) {
      toast.error(err.message || "Failed to save cover letter");
    } finally {
      setSaving(false);
    }
  };

  const handleRewrite = async (instruction) => {
    setRewriting(true);
    try {
      const updated = await rewriteCoverLetter({ content, instruction });
      setContent(updated);
      setMode("preview");
      toast.success("Cover letter updated — remember to save!");
    } catch (err) {
      toast.error(err.message || "Failed to rewrite cover letter");
    } finally {
      setRewriting(false);
    }
  };

  const handleDownloadPdf = async () => {
    setExporting(true);
    try {
      const html2pdf = (await import("html2pdf.js/dist/html2pdf.min.js"))
        .default;
      const el = document.getElementById("cover-letter-pdf");
      if (!el) throw new Error("Preview not found");
      const safe = (fileName || "cover-letter")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      await html2pdf()
        .set({
          margin: [16, 16],
          filename: `${safe || "cover-letter"}.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2 },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(el)
        .save();
    } catch (err) {
      console.error(err);
      toast.error("Failed to export PDF");
    } finally {
      setExporting(false);
    }
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div
      data-color-mode={resolvedTheme === "light" ? "light" : "dark"}
      className="space-y-4 py-2"
    >
      {/* Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMode(mode === "preview" ? "live" : "preview")}
          >
            {mode === "preview" ? (
              <>
                <Edit className="mr-1.5 h-3.5 w-3.5" />
                Edit
              </>
            ) : (
              <>
                <Monitor className="mr-1.5 h-3.5 w-3.5" />
                Preview
              </>
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={rewriting}
              >
                {rewriting ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    Rewriting...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-1.5 h-3.5 w-3.5 text-sky-500" />
                    Rewrite with AI
                  </>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={() => handleRewrite("shorter")}>
                Make it shorter &amp; punchier
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleRewrite("confident")}>
                Make it bolder &amp; more confident
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleRewrite("technical")}>
                Make it more technical
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Badge
            variant="outline"
            onClick={() =>
              handleSave(status === "draft" ? "completed" : "draft")
            }
            className="cursor-pointer capitalize"
            title="Click to toggle status"
          >
            {status}
          </Badge>
          <span className="text-xs text-muted-foreground tabular-nums">
            {wordCount} words
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-500" />
                Copied
              </>
            ) : (
              <>
                <Copy className="mr-1.5 h-3.5 w-3.5" />
                Copy
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadPdf}
            disabled={exporting}
          >
            {exporting ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="mr-1.5 h-3.5 w-3.5" />
            )}
            PDF
          </Button>

          {coverLetterId && (
            <Button
              type="button"
              size="sm"
              onClick={() => handleSave(status)}
              disabled={saving}
            >
              {saving ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="mr-1.5 h-3.5 w-3.5" />
              )}
              Save
            </Button>
          )}
        </div>
      </div>

      {/* Editor / Preview */}
      <div className="overflow-hidden rounded-xl border border-border">
        <MDEditor
          value={content}
          onChange={(val) => setContent(val || "")}
          preview={mode}
          height={640}
        />
      </div>

      {/* Offscreen printable A4 target */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-9999px] top-0 w-[210mm] bg-white p-10 text-black"
        data-color-mode="light"
      >
        <div id="cover-letter-pdf" className="leading-relaxed">
          <MDEditor.Markdown
            source={content}
            style={{ background: "white", color: "black", fontSize: "11pt" }}
          />
        </div>
      </div>
    </div>
  );
};

export default CoverLetterPreview;
