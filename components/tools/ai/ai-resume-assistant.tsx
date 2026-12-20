
"use client";

import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Trash2,
  UserRound,
  GraduationCap,
  BriefcaseBusiness,
  FolderKanban,
  Award,
  Wrench,
  Sparkles,
} from "lucide-react";

type Education = {
  id: number;
  institution: string;
  degree: string;
  year: string;
  details: string;
};

type Project = {
  id: number;
  name: string;
  description: string;
  technologies: string;
};

type Experience = {
  id: number;
  company: string;
  role: string;
  duration: string;
  description: string;
};

type Certification = {
  id: number;
  name: string;
  issuer: string;
  year: string;
};

type ResumeData = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  summary: string;
  skills: string;
  education: Education[];
  projects: Project[];
  experience: Experience[];
  certifications: Certification[];
};
type ResumeTemplate = "professional" | "modern" | "executive";

type AIAction =
  | "generate_summary"
  | "improve_summary"
  | "improve_project"
  | "improve_experience"
  | "suggest_skills";

type AITarget =
  | { type: "summary" }
  | { type: "skills" }
  | { type: "project"; itemId: number }
  | { type: "experience"; itemId: number };

type AISuggestion = {
  target: AITarget;
  action: AIAction;
  content: string;
  suggestion: string;
};

const initialData: ResumeData = {
  fullName: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  summary: "",
  skills: "",
  education: [],
  projects: [],
  experience: [],
  certifications: [],
};

const inputClass =
  "w-full rounded-lg border border-white/10 bg-[#100d18] px-3 py-2.5 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-violet-400/50";

const sectionClass =
  "rounded-2xl border border-white/10 bg-white/[.025] p-5";

export default function AIResumeAssistant() {
  const [resume, setResume] = useState<ResumeData>(initialData);
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const resumeContentRef = useRef<HTMLDivElement>(null);
  const [template, setTemplate] = useState<ResumeTemplate>("professional");

  const [aiLoadingTarget, setAiLoadingTarget] = useState<string | null>(null);
  const [aiError, setAiError] = useState("");
  const [aiErrorTarget, setAiErrorTarget] = useState<string | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<AISuggestion | null>(null);

const exportResumePDF = async () => {
  if (!resumeContentRef.current) return;

  const printWindow = window.open("", "_blank", "width=900,height=700");

  if (!printWindow) {
    alert("Please allow pop-ups to export your resume.");
    return;
  }

  const printDocument = printWindow.document;

  printDocument.open();
  printDocument.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Resume</title>
      </head>
      <body></body>
    </html>
  `);

  const stylesheetPromises: Promise<void>[] = [];

  // Copy the application's stylesheets so Tailwind styling remains intact.
  Array.from(document.head.children).forEach((element) => {
    if (element.tagName === "LINK") {
      const original = element as HTMLLinkElement;

      if (original.rel !== "stylesheet") return;

      const link = printDocument.createElement("link");
      link.rel = "stylesheet";
      link.href = original.href;

      stylesheetPromises.push(
        new Promise((resolve) => {
          link.onload = () => resolve();
          link.onerror = () => resolve();
        })
      );

      printDocument.head.appendChild(link);
    } else if (element.tagName === "STYLE") {
      printDocument.head.appendChild(element.cloneNode(true));
    }
  });

  // Print-specific styling.
  const printStyles = printDocument.createElement("style");

  printStyles.textContent = `
    @page {
      size: A4;
      margin: 14mm;
    }

    * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: white;
      color: #0f172a;
      font-family: Arial, Helvetica, sans-serif;
    }

    body {
      width: 100%;
    }

    .resume-print-root {
      width: 100%;
      min-height: 0 !important;
      overflow: visible !important;
      background: white;
    }

    a {
      color: inherit;
      text-decoration: none;
    }

    @media print {
      body {
        margin: 0;
      }
    }
  `;

  printDocument.head.appendChild(printStyles);

  // Only the resume content is transferred.
  const resume = resumeContentRef.current.cloneNode(true) as HTMLDivElement;
  resume.classList.add("resume-print-root");

  printDocument.body.appendChild(resume);

  printWindow.onafterprint = () => {
    printWindow.close();
  };

  printDocument.close();

  // Wait for copied stylesheets before opening the print dialog.
  await Promise.all(stylesheetPromises);

  printWindow.focus();
  printWindow.print();
};

   // Load saved resume and template
  useEffect(() => {
    try {
      const stored = localStorage.getItem("purplehut-resume-draft");

      if (stored) {
        setResume({ ...initialData, ...JSON.parse(stored) });
      }
    } catch {
      localStorage.removeItem("purplehut-resume-draft");
    }

    const savedTemplate = localStorage.getItem(
      "purplehut-resume-template"
    );

    if (
      savedTemplate === "professional" ||
      savedTemplate === "modern" ||
      savedTemplate === "executive"
    ) {
      setTemplate(savedTemplate);
    }

    setLoaded(true);
  }, []);

  // Autosave resume
  useEffect(() => {
    if (!loaded) return;

    setSaved(false);

    const timer = setTimeout(() => {
      localStorage.setItem(
        "purplehut-resume-draft",
        JSON.stringify(resume)
      );

      setSaved(true);
    }, 500);

    return () => clearTimeout(timer);
  }, [resume, loaded]);

  // Save selected template
  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem("purplehut-resume-template", template);
  }, [template, loaded]);

  const update = (field: keyof ResumeData, value: string) => {
    setResume((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const addItem = (
    field: "education" | "projects" | "experience" | "certifications"
  ) => {
    const id = Date.now() + Math.random();

    setResume((previous) => {
      if (field === "education") {
        return {
          ...previous,
          education: [
            ...previous.education,
            { id, institution: "", degree: "", year: "", details: "" },
          ],
        };
      }

      if (field === "projects") {
        return {
          ...previous,
          projects: [
            ...previous.projects,
            { id, name: "", description: "", technologies: "" },
          ],
        };
      }

      if (field === "experience") {
        return {
          ...previous,
          experience: [
            ...previous.experience,
            { id, company: "", role: "", duration: "", description: "" },
          ],
        };
      }

      return {
        ...previous,
        certifications: [
          ...previous.certifications,
          { id, name: "", issuer: "", year: "" },
        ],
      };
    });
  };

  const removeItem = (
    field: "education" | "projects" | "experience" | "certifications",
    id: number
  ) => {
    setResume((previous) => ({
      ...previous,
      [field]: previous[field].filter((item) => item.id !== id),
    }));
  };

  const updateItem = (
    field: "education" | "projects" | "experience" | "certifications",
    id: number,
    key: string,
    value: string
  ) => {
    setResume((previous) => ({
      ...previous,
      [field]: previous[field].map((item) =>
        item.id === id ? { ...item, [key]: value } : item
      ) as never,
    }));
  };

    const getAITargetKey = (target: AITarget) => {
    return target.type === "project" || target.type === "experience"
      ? `${target.type}-${target.itemId}`
      : target.type;
  };

  const requestAI = async (
    action: AIAction,
    target: AITarget,
    content: string
  ) => {
    const targetKey = getAITargetKey(target);

    setAiLoadingTarget(targetKey);
    setAiError("");
    setAiErrorTarget(null);
    setAiSuggestion(null);

    const resumeContext = {
      skills: resume.skills,
      education: resume.education.map(
        ({ institution, degree, year, details }) => ({
          institution,
          degree,
          year,
          details,
        })
      ),
      projects: resume.projects.map(
        ({ name, description, technologies }) => ({
          name,
          description,
          technologies,
        })
      ),
      experience: resume.experience.map(
        ({ company, role, duration, description }) => ({
          company,
          role,
          duration,
          description,
        })
      ),
      certifications: resume.certifications.map(
        ({ name, issuer, year }) => ({
          name,
          issuer,
          year,
        })
      ),
    };

    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

      const response = await fetch(
        `${apiBase}/api/ai/resume-assistant`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action,
            content,
            resume_context: JSON.stringify(resumeContext),
            target_role: "",
            tone: "professional",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to generate AI suggestions."
        );
      }

      if (!data.suggestion) {
        throw new Error("The AI returned an empty suggestion.");
      }

      setAiSuggestion({
        target,
        action,
        content,
        suggestion: data.suggestion,
      });
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

      setAiErrorTarget(targetKey);
    } finally {
      setAiLoadingTarget(null);
    }
  };

  const applyAISuggestion = () => {
    if (!aiSuggestion) return;

    const { target, suggestion } = aiSuggestion;

    if (target.type === "summary") {
      update("summary", suggestion);
    } else if (target.type === "skills") {
      update("skills", suggestion);
    } else if (target.type === "project") {
      updateItem(
        "projects",
        target.itemId,
        "description",
        suggestion
      );
    } else if (target.type === "experience") {
      updateItem(
        "experience",
        target.itemId,
        "description",
        suggestion
      );
    }

    setAiSuggestion(null);
    setAiError("");
  };

  const renderAIControls = (
    target: AITarget,
    action: AIAction,
    content: string,
    label: string
  ) => {
    const targetKey = getAITargetKey(target);

    const isLoading = aiLoadingTarget === targetKey;

    const isPending =
      aiSuggestion !== null &&
      getAITargetKey(aiSuggestion.target) === targetKey;

    return (
      <div className="mt-3 space-y-3 print:hidden">
        <button
          type="button"
          disabled={aiLoadingTarget !== null}
          onClick={() => requestAI(action, target, content)}
          className="inline-flex items-center gap-2 rounded-lg border border-violet-400/25 bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-300 transition hover:bg-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Sparkles size={14} />
          {isLoading ? "Generating..." : label}
        </button>

        {aiErrorTarget === targetKey && (
          <p className="text-xs text-red-400">
            {aiError}
          </p>
        )}

        {isPending && aiSuggestion && (
          <div className="space-y-3 rounded-xl border border-violet-400/20 bg-violet-500/[.05] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
              <Sparkles size={14} />
              AI Suggestion
            </div>

            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
              {aiSuggestion.suggestion}
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={applyAISuggestion}
                className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
              >
                Apply
              </button>

              <button
                type="button"
                disabled={aiLoadingTarget !== null}
                onClick={() =>
                  requestAI(
                    aiSuggestion.action,
                    aiSuggestion.target,
                    aiSuggestion.content
                  )
                }
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
              >
                Regenerate
              </button>

              <button
                type="button"
                onClick={() => setAiSuggestion(null)}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 transition hover:bg-white/5"
              >
                Discard
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const SectionTitle = ({
    icon: Icon,
    title,
    description,
  }: {
    icon: typeof UserRound;
    title: string;
    description: string;
  }) => (
    <div className="mb-5 flex items-start gap-3">
      <div className="rounded-lg bg-violet-500/10 p-2 text-violet-300">
        <Icon size={19} />
      </div>
      <div>
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
    </div>
  );

  const AddButton = ({
    onClick,
    label,
  }: {
    onClick: () => void;
    label: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className="mt-4 inline-flex items-center gap-2 rounded-lg border border-violet-400/20 px-3 py-2 text-xs font-medium text-violet-300 transition hover:bg-violet-500/10"
    >
      <Plus size={14} /> {label}
    </button>
  );
  const templateStyles = {
  professional: {
    content: "font-sans",
    header: "border-b-2 border-slate-800 pb-4 text-center",
    name: "text-2xl font-bold uppercase tracking-wide text-slate-900",
    heading:
      "mb-2 border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900",
  },

  modern: {
    content: "font-sans",
    header: "border-l-4 border-violet-600 pb-4 pl-4 text-left",
    name: "text-3xl font-bold tracking-tight text-slate-900",
    heading:
      "mb-2 border-b-2 border-violet-500 pb-1 text-xs font-bold uppercase tracking-wider text-violet-800",
  },

  executive: {
    content: "font-serif",
    header: "border-b-4 border-slate-800 pb-5 text-center",
    name: "text-3xl font-bold tracking-wide text-slate-950",
    heading:
      "mb-2 border-b border-slate-500 pb-1 text-xs font-bold uppercase tracking-widest text-slate-900",
  },
};

const activeStyle = templateStyles[template];

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.85fr)] print:block">

      {/* Top banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-400/15 bg-violet-500/[.05] p-4 lg:col-span-2 print:hidden">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Build your professional resume
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Add your information. You can edit it anytime.
          </p>
        </div>
        <span className="text-xs text-emerald-400">
          {!loaded ? "Loading draft..." : saved ? "Draft saved locally" : "Saving..."}
        </span>
      </div>

      {/* Resume editor */}
      <div className="space-y-5 print:hidden">

        {/* Personal information */}
        <section className={sectionClass}>
          <SectionTitle
            icon={UserRound}
            title="Personal Information"
            description="Your contact and professional details."
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <input className={inputClass} placeholder="Full name" value={resume.fullName} onChange={(e) => update("fullName", e.target.value)} />
            <input className={inputClass} placeholder="Email address" type="email" value={resume.email} onChange={(e) => update("email", e.target.value)} />
            <input className={inputClass} placeholder="Phone number" value={resume.phone} onChange={(e) => update("phone", e.target.value)} />
            <input className={inputClass} placeholder="City, Country" value={resume.location} onChange={(e) => update("location", e.target.value)} />
            <input className={inputClass} placeholder="LinkedIn URL (optional)" value={resume.linkedin} onChange={(e) => update("linkedin", e.target.value)} />
            <input className={inputClass} placeholder="GitHub / Portfolio URL (optional)" value={resume.github} onChange={(e) => update("github", e.target.value)} />
          </div>
        </section>

        {/* Professional summary */}
        <section className={sectionClass}>
          <SectionTitle
            icon={UserRound}
            title="Professional Summary"
            description="A short introduction highlighting your professional profile."
          />
          <textarea
            className={inputClass + " min-h-28 resize-y"}
            placeholder="Write a brief professional introduction..."
            value={resume.summary}
            onChange={(e) => update("summary", e.target.value)}
            />
            {renderAIControls(
              { type: "summary" },
              resume.summary.trim() ? "improve_summary" : "generate_summary",
              resume.summary,
              resume.summary.trim() ? "Improve with AI" : "Generate with AI"
            )}
          
        </section>

        {/* Education */}
        <section className={sectionClass}>
          <SectionTitle
            icon={GraduationCap}
            title="Education"
            description="Your academic qualifications."
          />

          {resume.education.map((item) => (
            <div key={item.id} className="mb-4 space-y-3 rounded-xl border border-white/10 p-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => removeItem("education", item.id)} className="text-slate-500 hover:text-red-400">
                  <Trash2 size={16} />
                </button>
              </div>
              <input className={inputClass} placeholder="Institution / University" value={item.institution} onChange={(e) => updateItem("education", item.id, "institution", e.target.value)} />
              <div className="grid gap-3 sm:grid-cols-2">
                <input className={inputClass} placeholder="Degree / Qualification" value={item.degree} onChange={(e) => updateItem("education", item.id, "degree", e.target.value)} />
                <input className={inputClass} placeholder="Year / Duration" value={item.year} onChange={(e) => updateItem("education", item.id, "year", e.target.value)} />
              </div>
              <textarea className={inputClass} placeholder="Relevant details (optional)" value={item.details} onChange={(e) => updateItem("education", item.id, "details", e.target.value)} />
            </div>
          ))}

          <AddButton onClick={() => addItem("education")} label="Add education" />
        </section>

        {/* Skills */}
        <section className={sectionClass}>
          <SectionTitle
            icon={Wrench}
            title="Skills"
            description="Technical skills, tools and professional competencies."
          />
          <textarea
            className={inputClass + " min-h-24"}
            placeholder="Python, Java, React, Machine Learning, SQL..."
            value={resume.skills}
            onChange={(e) => update("skills", e.target.value)}
          />
          <p className="mt-2 text-xs text-slate-600">
            Separate skills using commas.
          </p>
          {renderAIControls(
          { type: "skills" },
          "suggest_skills",
          resume.skills,
          "Suggest skills with AI")}
        </section>

        {/* Projects */}
        <section className={sectionClass}>
          <SectionTitle
            icon={FolderKanban}
            title="Projects"
            description="Showcase relevant academic and personal projects."
          />

          {resume.projects.map((item) => (
            <div key={item.id} className="mb-4 space-y-3 rounded-xl border border-white/10 p-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => removeItem("projects", item.id)} className="text-slate-500 hover:text-red-400">
                  <Trash2 size={16} />
                </button>
              </div>
              <input className={inputClass} placeholder="Project name" value={item.name} onChange={(e) => updateItem("projects", item.id, "name", e.target.value)} />
              <textarea className={inputClass} placeholder="Describe your contribution and results..." value={item.description} onChange={(e) => updateItem("projects", item.id, "description", e.target.value)} />
              {renderAIControls(
              { type: "project", itemId: item.id },
              "improve_project",
              `Project: ${item.name}\nDescription: ${item.description}\nTechnologies: ${item.technologies}`,
              "Improve description with AI"
              )}
              <input className={inputClass} placeholder="Technologies used" value={item.technologies} onChange={(e) => updateItem("projects", item.id, "technologies", e.target.value)} />
            </div>
          ))}

          <AddButton onClick={() => addItem("projects")} label="Add project" />
        </section>

        {/* Work experience */}
        <section className={sectionClass}>
          <SectionTitle
            icon={BriefcaseBusiness}
            title="Work Experience"
            description="Employment, internships and relevant professional experience."
          />

          {resume.experience.map((item) => (
            <div key={item.id} className="mb-4 space-y-3 rounded-xl border border-white/10 p-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => removeItem("experience", item.id)} className="text-slate-500 hover:text-red-400">
                  <Trash2 size={16} />
                </button>
              </div>
              <input className={inputClass} placeholder="Company / Organization" value={item.company} onChange={(e) => updateItem("experience", item.id, "company", e.target.value)} />
              <div className="grid gap-3 sm:grid-cols-2">
                <input className={inputClass} placeholder="Job title" value={item.role} onChange={(e) => updateItem("experience", item.id, "role", e.target.value)} />
                <input className={inputClass} placeholder="Duration" value={item.duration} onChange={(e) => updateItem("experience", item.id, "duration", e.target.value)} />
              </div>
              <textarea className={inputClass} placeholder="Responsibilities and achievements..." value={item.description} onChange={(e) => updateItem("experience", item.id, "description", e.target.value)} />
                {renderAIControls(
                { type: "experience", itemId: item.id },
                "improve_experience",
                `Company: ${item.company}\nRole: ${item.role}\nDuration: ${item.duration}\nDescription: ${item.description}`,
                "Improve description with AI"
                )}
            </div>
          ))}

          <AddButton onClick={() => addItem("experience")} label="Add experience" />
        </section>

        {/* Certifications */}
        <section className={sectionClass}>
          <SectionTitle
            icon={Award}
            title="Certifications"
            description="Professional certifications, courses and credentials."
          />

          {resume.certifications.map((item) => (
            <div key={item.id} className="mb-4 space-y-3 rounded-xl border border-white/10 p-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => removeItem("certifications", item.id)} className="text-slate-500 hover:text-red-400">
                  <Trash2 size={16} />
                </button>
              </div>
              <input className={inputClass} placeholder="Certification name" value={item.name} onChange={(e) => updateItem("certifications", item.id, "name", e.target.value)} />
              <div className="grid gap-3 sm:grid-cols-2">
                <input className={inputClass} placeholder="Issuing organization" value={item.issuer} onChange={(e) => updateItem("certifications", item.id, "issuer", e.target.value)} />
                <input className={inputClass} placeholder="Year" value={item.year} onChange={(e) => updateItem("certifications", item.id, "year", e.target.value)} />
              </div>
            </div>
          ))}

          <AddButton onClick={() => addItem("certifications")} label="Add certification" />
        </section>

        {/* Clear resume */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-4">
          <p className="text-xs text-slate-500">
            Your draft is stored locally in this browser.
          </p>
          <button
            type="button"
            onClick={() => {
              if (confirm("Clear your entire resume draft?")) {
                setResume(initialData);
                localStorage.removeItem("purplehut-resume-draft");
              }
            }}
            className="rounded-lg border border-red-400/20 px-3 py-2 text-xs text-red-300 hover:bg-red-400/5"
          >
            Clear resume
          </button>
        </div>
      </div>

      {/* Live resume preview */}
            {/* Live resume preview */}
      <section className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 print:hidden">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Live Resume Preview
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Updates automatically as you edit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700">
              LIVE
            </span>

            <select
              value={template}
              onChange={(e) =>
                setTemplate(e.target.value as ResumeTemplate)
              }
              className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-700 outline-none focus:border-violet-400"
              aria-label="Choose resume template"
            >
              <option value="professional">Professional</option>
              <option value="modern">Modern</option>
              <option value="executive">Executive</option>
            </select>

            <button
              type="button"
              onClick={exportResumePDF}
              className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
            >
              Save as PDF
            </button>
          </div>
        </div>

        <div
        ref={resumeContentRef}
          className={`resume-print-root min-h-[650px] space-y-5 bg-white text-[11px] leading-relaxed ${activeStyle.content}`}>
          <header className={activeStyle.header}>
            <h1 className={`break-words ${activeStyle.name}`}>
              {resume.fullName || "YOUR NAME"}
            </h1>

            <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[10px] text-slate-600">
              {resume.email && <span>{resume.email}</span>}
              {resume.phone && <span>{resume.phone}</span>}
              {resume.location && <span>{resume.location}</span>}
            </div>

            <div className="mt-1 flex flex-wrap justify-center gap-x-3 text-[10px] text-blue-700">
              {resume.linkedin && (
                <a href={resume.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              )}
              {resume.github && (
                <a href={resume.github} target="_blank" rel="noreferrer">
                  GitHub / Portfolio
                </a>
              )}
            </div>
          </header>

          {resume.summary.trim() && (
            <section>
              <h3 className={activeStyle.heading}>
                Professional Summary
              </h3>
              <p className="whitespace-pre-wrap text-slate-700">
                {resume.summary}
              </p>
            </section>
          )}

          {resume.experience.some((item) => item.company || item.role || item.description) && (
            <section>
              <h3 className={activeStyle.heading}>
                Work Experience
              </h3>
              {resume.experience.map((item) => (
                <div key={item.id} className="mb-3">
                  <div className="flex flex-wrap justify-between gap-1">
                    <strong>
                      {item.role}
                      {item.company && ` | ${item.company}`}
                    </strong>
                    <span className="text-slate-500">{item.duration}</span>
                  </div>
                  {item.description && (
                    <p className="mt-1 whitespace-pre-wrap text-slate-700">
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}

          {resume.projects.some((item) => item.name || item.description) && (
            <section>
              <h3 className={activeStyle.heading}>
                Projects
              </h3>
              {resume.projects.map((item) => (
                <div key={item.id} className="mb-3">
                  {item.name && <strong>{item.name}</strong>}
                  {item.description && (
                    <p className="mt-1 whitespace-pre-wrap text-slate-700">
                      {item.description}
                    </p>
                  )}
                  {item.technologies && (
                    <p className="mt-1 text-slate-600">
                      <strong>Technologies:</strong> {item.technologies}
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}

          {resume.education.some((item) => item.institution || item.degree) && (
            <section>
              <h3 className={activeStyle.heading}>
                Education
              </h3>
              {resume.education.map((item) => (
                <div key={item.id} className="mb-3">
                  <div className="flex flex-wrap justify-between gap-1">
                    <strong>{item.degree}</strong>
                    <span className="text-slate-500">{item.year}</span>
                  </div>
                  {item.institution && (
                    <p className="text-slate-700">{item.institution}</p>
                  )}
                  {item.details && (
                    <p className="mt-1 whitespace-pre-wrap text-slate-600">
                      {item.details}
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}

          {resume.skills.trim() && (
            <section>
              <h3 className={activeStyle.heading}>
                Skills
              </h3>
              <p className="whitespace-pre-wrap text-slate-700">
                {resume.skills
                  .split(",")
                  .map((skill) => skill.trim())
                  .filter(Boolean)
                  .join("  •  ")}
              </p>
            </section>
          )}

          {resume.certifications.some((item) => item.name || item.issuer) && (
            <section>
              <h3 className={activeStyle.heading}>
                Certifications
              </h3>
              {resume.certifications.map((item) => (
                <div key={item.id} className="mb-2">
                  <strong>{item.name}</strong>
                  {(item.issuer || item.year) && (
                    <span className="text-slate-600">
                      {" "}— {[item.issuer, item.year].filter(Boolean).join(", ")}
                    </span>
                  )}
                </div>
              ))}
            </section>
          )}

          {!resume.fullName &&
            !resume.summary &&
            !resume.education.length &&
            !resume.projects.length &&
            !resume.experience.length &&
            !resume.skills &&
            !resume.certifications.length && (
              <p className="py-20 text-center text-slate-400">
                Your resume preview will appear here as you add information.
              </p>
            )}
      </div>

      <p className="mt-5 border-t border-slate-200 pt-3 text-center text-[10px] text-slate-400 print:hidden">
        ATS-friendly single-column resume layout
      </p>
    </section>
  </div>
  );
}