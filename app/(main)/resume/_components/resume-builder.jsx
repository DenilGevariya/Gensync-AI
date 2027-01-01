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
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import MDEditor from "@uiw/react-md-editor";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { improveWithAI, saveResume } from "@/actions/resume";
import { EntryForm } from "./entry-form";
import useFetch from "@/hooks/use-fetch";
import { useUser } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import { entriesToMarkdown } from "@/app/lib/helper";
import { resumeSchema } from "@/app/lib/schema";

const TEMPLATES = [
  {
    id: "modern",
    label: "Modern",
    wrapper: "border-t-4 border-sky-600 font-sans",
    heading: "text-sky-700 border-b border-sky-200 pb-1 uppercase tracking-wider text-xs",
    name: "text-2xl font-bold text-slate-900",
  },
  {
    id: "classic",
    label: "Classic",
    wrapper: "border-t-2 border-slate-900 font-serif",
    heading: "text-slate-900 border-b border-slate-400 pb-0.5 uppercase tracking-widest text-xs",
    name: "text-2xl font-bold text-slate-950 tracking-tight",
  },
  {
    id: "minimal",
    label: "Minimal",
    wrapper: "font-sans",
    heading: "text-slate-500 uppercase tracking-[0.2em] text-[10px]",
    name: "text-2xl font-semibold text-slate-900 tracking-tight",
  },
];

function LiveResumeSheet({ values, userName, template, markdownFallback, useMarkdown }) {
  const tpl = TEMPLATES.find((t) => t.id === template) || TEMPLATES[0];

  if (useMarkdown) {
    return (
      <div
        id="resume-pdf"
        data-color-mode="light"
        className={`min-h-[680px] rounded-xl border border-slate-200 bg-white p-7 text-slate-900 shadow-sm sm:p-9 ${tpl.wrapper}`}
      >
        <MDEditor.Markdown
          source={markdownFallback || "*Start editing to preview your resume.*"}
          style={{ background: "white", color: "#0f172a", fontSize: "10.5pt" }}
        />
      </div>
    );
  }

  const {
    contactInfo = {},
    summary = "",
    skills = "",
    experience = [],
    education = [],
    projects = [],
  } = values || {};

  const contacts = [
    contactInfo.email,
    contactInfo.mobile,
    contactInfo.linkedin ? "LinkedIn" : "",
    contactInfo.twitter ? "Twitter" : "",
  ].filter(Boolean);

  const renderSection = (label, list) => {
    if (!list?.length) return null;
    return (
      <section className="space-y-2.5">
        <h3 className={`font-semibold ${tpl.heading}`}>{label}</h3>
        <div className="space-y-3">
          {list.map((item, idx) => (
            <div key={idx} className="space-y-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[13.5px] font-semibold text-slate-900">
                  {item.title}
                  {item.organization ? ` — ${item.organization}` : ""}
                </p>
                <span className="text-[11px] text-slate-500">
                  {item.current
                    ? `${item.startDate} – Present`
                    : `${item.startDate}${item.endDate ? ` – ${item.endDate}` : ""}`}
                </span>
              </div>
              <p className="whitespace-pre-wrap text-[12px] leading-relaxed text-slate-700">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div
      id="resume-pdf"
      className={`min-h-[680px] space-y-5 rounded-xl border border-slate-200 bg-white p-7 text-slate-900 shadow-sm sm:p-9 ${tpl.wrapper}`}
    >
      {/* Header */}
      <header className="space-y-1 text-center">
        <h2 className={tpl.name}>{userName || "Your Name"}</h2>
        {contacts.length > 0 && (
          <p className="text-[11.5px] text-slate-600">{contacts.join("  ·  ")}</p>
        )}
      </header>

      {summary && (
        <section className="space-y-1.5">
          <h3 className={`font-semibold ${tpl.heading}`}>Summary</h3>
          <p className="whitespace-pre-wrap text-[12px] leading-relaxed text-slate-700">
            {summary}
          </p>
        </section>
      )}

      {skills && (
        <section className="space-y-1.5">
          <h3 className={`font-semibold ${tpl.heading}`}>Skills</h3>
          <p className="text-[12px] leading-relaxed text-slate-700">{skills}</p>
        </section>
      )}

      {renderSection("Experience", experience)}
      {renderSection("Projects", projects)}
      {renderSection("Education", education)}

      {!summary && !skills && !experience.length && !education.length && !projects.length && (
        <p className="py-20 text-center text-sm text-slate-400">
          Fill in the form on the left to watch your formatted resume update live.
        </p>
      )}
    </div>
  );
}

export default function ResumeBuilder({
  resumeId = null,
  initialTitle = "My Resume",
  initialContent = "",
  initialFormData = null,
}) {
  const router = useRouter();
  const [currentResumeId, setCurrentResumeId] = useState(resumeId);
  const [title, setTitle] = useState(initialTitle || "My Resume");
  const [template, setTemplate] = useState("modern");
  const [activeTab, setActiveTab] = useState(
    initialContent && !initialFormData ? "preview" : "edit"
  );
  const [previewContent, setPreviewContent] = useState(initialContent || "");
  const [hasCustomMarkdown, setHasCustomMarkdown] = useState(
    Boolean(initialContent && !initialFormData)
  );
  const { user } = useUser();
  const { resolvedTheme } = useTheme();
  const [resumeMode, setResumeMode] = useState("live");

  const {
    control,
    register,
    handleSubmit,
    watch,
    getValues,
    setValue,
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

  const {
    loading: isImprovingSummary,
    fn: improveSummaryFn,
    data: improvedSummary,
  } = useFetch(improveWithAI);

  useEffect(() => {
    if (improvedSummary && !isImprovingSummary) {
      setValue("summary", improvedSummary);
      toast.success("Summary improved with AI!");
    }
  }, [improvedSummary, isImprovingSummary, setValue]);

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
      if (!element) throw new Error("Resume preview element not found");

      const safeName = (title || "resume")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const opt = {
        margin: [10, 10],
        filename: `${safeName || "resume"}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, backgroundColor: "#ffffff" },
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
    setPreviewContent(buildMarkdownFromForm(getValues()));
    setHasCustomMarkdown(false);
    toast.success("Markdown synced from form");
  };

  return (
    <div
      data-color-mode={resolvedTheme === "light" ? "light" : "dark"}
      className="space-y-6"
    >
      {/* Header Toolbar */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <h1 className="text-4xl font-bold gradianet-title sm:text-5xl">
          Resume Builder
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          {/* Template Selector */}
          <div className="inline-flex rounded-full border border-border bg-card p-1">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setTemplate(tpl.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  template === tpl.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tpl.label}
              </button>
            ))}
          </div>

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
                <Save className="mr-1.5 h-4 w-4" />
                Save
              </>
            )}
          </Button>
          <Button onClick={generatePDF} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                PDF...
              </>
            ) : (
              <>
                <Download className="mr-1.5 h-4 w-4" />
                Download PDF
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Resume Title */}
      <div className="max-w-md space-y-2">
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

      {/* Split Workspace: Editor Left + Live A4 Preview Right */}
      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="edit">Form</TabsTrigger>
              <TabsTrigger value="preview">Markdown</TabsTrigger>
            </TabsList>

            <TabsContent value="edit" className="mt-4">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* Contact Info */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Contact Information</h3>
                  <div className="grid grid-cols-1 gap-4 rounded-lg border bg-muted/40 p-4 sm:grid-cols-2">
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
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">LinkedIn URL</label>
                      <Input
                        {...register("contactInfo.linkedin")}
                        type="url"
                        placeholder="https://linkedin.com/in/your-profile"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Twitter/X</label>
                      <Input
                        {...register("contactInfo.twitter")}
                        type="url"
                        placeholder="https://twitter.com/your-handle"
                      />
                    </div>
                  </div>
                </div>

                {/* Summary with inline AI Improve */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">Professional Summary</h3>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isImprovingSummary || !formValues.summary}
                      onClick={() =>
                        improveSummaryFn({
                          current: formValues.summary,
                          type: "professional summary",
                        })
                      }
                    >
                      {isImprovingSummary ? (
                        <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                      ) : (
                        <Sparkles className="mr-1.5 h-4 w-4" />
                      )}
                      Improve with AI
                    </Button>
                  </div>
                  <Controller
                    name="summary"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        className="h-28"
                        placeholder="Write a compelling professional summary..."
                      />
                    )}
                  />
                  {errors.summary && (
                    <p className="text-sm text-red-500">{errors.summary.message}</p>
                  )}
                </div>

                {/* Skills */}
                <div className="space-y-3">
                  <h3 className="text-lg font-medium">Skills</h3>
                  <Controller
                    name="skills"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        className="h-24"
                        placeholder="React, TypeScript, Next.js, PostgreSQL..."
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
                </div>
              </form>
            </TabsContent>

            <TabsContent value="preview" className="mt-4">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() =>
                    setResumeMode(resumeMode === "preview" ? "live" : "preview")
                  }
                >
                  {resumeMode === "preview" ? (
                    <>
                      <Edit className="mr-1.5 h-3.5 w-3.5" />
                      Edit Markdown
                    </>
                  ) : (
                    <>
                      <Monitor className="mr-1.5 h-3.5 w-3.5" />
                      Preview Only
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

              {hasCustomMarkdown && (
                <div className="mb-3 flex items-center gap-2 rounded border border-yellow-600/60 bg-yellow-500/10 p-3 text-yellow-700 dark:text-yellow-400">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span className="text-xs">
                    Custom markdown edits are preserved. Click &ldquo;Sync from Form&rdquo; to overwrite from form fields.
                  </span>
                </div>
              )}

              <div className="overflow-hidden rounded-lg border">
                <MDEditor
                  value={previewContent}
                  onChange={(val) => {
                    setPreviewContent(val || "");
                    setHasCustomMarkdown(true);
                  }}
                  height={680}
                  preview={resumeMode}
                />
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sticky Live A4 Resume Preview (also serves directly as PDF export target!) */}
        <div className="xl:col-span-6 xl:sticky xl:top-24">
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium uppercase tracking-[0.14em]">
              Live Preview · {TEMPLATES.find((t) => t.id === template)?.label} Template
            </span>
            <span>A4 Export Ready</span>
          </div>
          <LiveResumeSheet
            values={formValues}
            userName={user?.fullName || ""}
            template={template}
            markdownFallback={previewContent}
            useMarkdown={activeTab === "preview" || hasCustomMarkdown}
          />
        </div>
      </div>
    </div>
  );
}
