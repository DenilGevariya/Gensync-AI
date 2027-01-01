"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  Download,
  Edit,
  Loader2,
  Monitor,
  RefreshCw,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import MDEditor from "@uiw/react-md-editor";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { saveResume } from "@/actions/resume";
import { EntryForm } from "./entry-form";
import useFetch from "@/hooks/use-fetch";
import { useUser } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import { entriesToMarkdown } from "@/app/lib/helper";
import { resumeSchema } from "@/app/lib/schema";

export default function ResumeBuilder({
  resumeId = null,
  initialTitle = "My Resume",
  initialContent = "",
  initialFormData = null,
}) {
  const router = useRouter();
  const [currentResumeId, setCurrentResumeId] = useState(resumeId);
  const [title, setTitle] = useState(initialTitle || "My Resume");
  const [activeTab, setActiveTab] = useState(
    initialContent && !initialFormData ? "preview" : "edit"
  );
  const [previewContent, setPreviewContent] = useState(initialContent || "");
  const [hasCustomMarkdown, setHasCustomMarkdown] = useState(
    Boolean(initialContent && !initialFormData)
  );
  const { user } = useUser();
  const { resolvedTheme } = useTheme();
  const [resumeMode, setResumeMode] = useState("preview");

  const {
    control,
    register,
    handleSubmit,
    watch,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resumeSchema),
    defaultValues: {
      contactInfo: initialFormData?.contactInfo || {},
      summary: initialFormData?.summary || "",
      skills: initialFormData?.skills || "",
      experience: initialFormData?.experience || [],
      education: initialFormData?.education || [],
      projects: initialFormData?.projects || [],
    },
  });

  const {
    loading: isSaving,
    fn: saveResumeFn,
    data: saveResult,
  } = useFetch(saveResume);

  const formValues = watch();
  const serializedFormValues = JSON.stringify(formValues);

  const buildMarkdownFromForm = (values) => {
    const { contactInfo, summary, skills, experience, education, projects } =
      values;
    const parts = [];
    if (contactInfo?.email) parts.push(`📧 ${contactInfo.email}`);
    if (contactInfo?.mobile) parts.push(`📱 ${contactInfo.mobile}`);
    if (contactInfo?.linkedin)
      parts.push(`💼 [LinkedIn](${contactInfo.linkedin})`);
    if (contactInfo?.twitter)
      parts.push(`🐦 [Twitter](${contactInfo.twitter})`);

    const contactMarkdown =
      parts.length > 0
        ? `## <div align="center">${user?.fullName || ""}</div>\n\n<div align="center">\n\n${parts.join(" | ")}\n\n</div>`
        : "";

    return [
      contactMarkdown,
      summary && `## Professional Summary\n\n${summary}`,
      skills && `## Skills\n\n${skills}`,
      entriesToMarkdown(experience, "Work Experience"),
      entriesToMarkdown(education, "Education"),
      entriesToMarkdown(projects, "Projects"),
    ]
      .filter(Boolean)
      .join("\n\n");
  };

  useEffect(() => {
    // Do NOT silently overwrite user's custom markdown edits
    if (activeTab === "edit" && !hasCustomMarkdown) {
      const newContent = buildMarkdownFromForm(formValues);
      setPreviewContent(newContent || initialContent || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serializedFormValues, activeTab, initialContent, user?.fullName, hasCustomMarkdown]);

  useEffect(() => {
    if (saveResult && !isSaving) {
      toast.success("Resume saved successfully!");
      if (!currentResumeId && saveResult.id) {
        setCurrentResumeId(saveResult.id);
        router.replace(`/resume/${saveResult.id}`);
      } else {
        router.refresh();
      }
    }
  }, [saveResult, isSaving, currentResumeId, router]);

  const [isGenerating, setIsGenerating] = useState(false);

  const generatePDF = async () => {
    setIsGenerating(true);
    try {
      const html2pdf = (await import("html2pdf.js/dist/html2pdf.min.js"))
        .default;
      const element = document.getElementById("resume-pdf");
      if (!element) {
        throw new Error("Resume preview element not found");
      }
      const safeName = (title || "resume")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const opt = {
        margin: [15, 15],
        filename: `${safeName || "resume"}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  const persistResume = async (formDataPayload) => {
    const formattedContent = (previewContent || "")
      .replace(/\n/g, "\n")
      .replace(/\n\s*\n/g, "\n\n")
      .trim();

    await saveResumeFn({
      id: currentResumeId,
      title,
      content: formattedContent,
      formData: formDataPayload,
    });
  };

  const onSubmit = async (data) => {
    await persistResume(data);
  };

  const handleSaveClick = () => {
    if (activeTab === "preview") {
      if (!previewContent?.trim()) {
        toast.error("Resume content cannot be empty");
        return;
      }
      persistResume(getValues());
      return;
    }
    handleSubmit(onSubmit)();
  };

  const handleResetMarkdownFromForm = () => {
    const regenerated = buildMarkdownFromForm(getValues());
    setPreviewContent(regenerated);
    setHasCustomMarkdown(false);
    toast.success("Markdown synced from form");
  };

  return (
    <div
      data-color-mode={resolvedTheme === "light" ? "light" : "dark"}
      className="space-y-4"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="font-bold gradianet-title text-5xl md:text-6xl">
          Resume Builder
        </h1>
        <div className="space-x-2">
          <Button
            variant="destructive"
            onClick={handleSaveClick}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save
              </>
            )}
          </Button>
          <Button onClick={generatePDF} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating PDF...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download PDF
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Resume Title */}
      <div className="space-y-2 max-w-md">
        <label htmlFor="resume-title" className="text-sm font-medium">
          Resume Title
        </label>
        <Input
          id="resume-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Full Stack Engineer Resume"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="edit">Form</TabsTrigger>
          <TabsTrigger value="preview">Markdown</TabsTrigger>
        </TabsList>

        <TabsContent value="edit">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg bg-muted/50">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    {...register("contactInfo.email")}
                    type="email"
                    placeholder="your@email.com"
                  />
                  {errors.contactInfo?.email && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.email.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Mobile Number</label>
                  <Input
                    {...register("contactInfo.mobile")}
                    type="tel"
                    placeholder="+1 234 567 8900"
                  />
                  {errors.contactInfo?.mobile && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.mobile.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">LinkedIn URL</label>
                  <Input
                    {...register("contactInfo.linkedin")}
                    type="url"
                    placeholder="https://linkedin.com/in/your-profile"
                  />
                  {errors.contactInfo?.linkedin && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.linkedin.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Twitter/X Profile
                  </label>
                  <Input
                    {...register("contactInfo.twitter")}
                    type="url"
                    placeholder="https://twitter.com/your-handle"
                  />
                  {errors.contactInfo?.twitter && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.twitter.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Professional Summary</h3>
              <Controller
                name="summary"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    className="h-32"
                    placeholder="Write a compelling professional summary..."
                  />
                )}
              />
              {errors.summary && (
                <p className="text-sm text-red-500">{errors.summary.message}</p>
              )}
            </div>

            {/* Skills */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Skills</h3>
              <Controller
                name="skills"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    className="h-32"
                    placeholder="List your key skills..."
                  />
                )}
              />
              {errors.skills && (
                <p className="text-sm text-red-500">{errors.skills.message}</p>
              )}
            </div>

            {/* Experience */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Work Experience</h3>
              <Controller
                name="experience"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Experience"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.experience && (
                <p className="text-sm text-red-500">
                  {errors.experience.message}
                </p>
              )}
            </div>

            {/* Education */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Education</h3>
              <Controller
                name="education"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Education"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.education && (
                <p className="text-sm text-red-500">
                  {errors.education.message}
                </p>
              )}
            </div>

            {/* Projects */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Projects</h3>
              <Controller
                name="projects"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Project"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.projects && (
                <p className="text-sm text-red-500">
                  {errors.projects.message}
                </p>
              )}
            </div>
          </form>
        </TabsContent>

        <TabsContent value="preview">
          {activeTab === "preview" && (
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Button
                variant="link"
                type="button"
                className="pl-0"
                onClick={() =>
                  setResumeMode(resumeMode === "preview" ? "edit" : "preview")
                }
              >
                {resumeMode === "preview" ? (
                  <>
                    <Edit className="h-4 w-4" />
                    Edit Resume
                  </>
                ) : (
                  <>
                    <Monitor className="h-4 w-4" />
                    Show Preview
                  </>
                )}
              </Button>
              {hasCustomMarkdown && (
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={handleResetMarkdownFromForm}
                >
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                  Sync from Form
                </Button>
              )}
            </div>
          )}

          {activeTab === "preview" && hasCustomMarkdown && (
            <div className="mb-2 flex items-center gap-2 rounded border border-yellow-600/60 bg-yellow-500/10 p-3 text-yellow-700 dark:text-yellow-400">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span className="text-sm">
                Custom markdown edits are preserved. Click &ldquo;Sync from Form&rdquo; anytime to overwrite from form fields.
              </span>
            </div>
          )}
          <div className="border rounded-lg">
            <MDEditor
              value={previewContent}
              onChange={(val) => {
                setPreviewContent(val || "");
                setHasCustomMarkdown(true);
              }}
              height={800}
              preview={resumeMode}
            />
          </div>
          {/* Render offscreen (not display:none) so html2canvas reliably captures the PDF */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed left-[-9999px] top-0 w-[210mm] bg-white p-8 text-black"
            data-color-mode="light"
          >
            <div id="resume-pdf">
              <MDEditor.Markdown
                source={previewContent}
                style={{
                  background: "white",
                  color: "black",
                }}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
