export type ToolCategory =
  | "PDF & Documents"
  | "Data & Spreadsheets"
  | "Image & Media"
  | "Everyday Utilities"
  | "AI & Research";

export type ToolDefinition = {
  slug: string;
  name: string;
  description: string;
  category: ToolCategory;
  tags: string[];
  status: "ready" | "planned";
};

export const tools: ToolDefinition[] = [
  // Everyday Utilities
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    description: "Format, validate and compact JSON.",
    category: "Everyday Utilities",
    tags: ["json", "format", "validate", "developer"],
    status: "ready",
  },
  {
    slug: "base64",
    name: "Base64 Encoder / Decoder",
    description: "Encode text to Base64 or decode it back.",
    category: "Everyday Utilities",
    tags: ["encoding", "text", "developer"],
    status: "ready",
  },
  {
    slug: "uuid-generator",
    name: "UUID Generator",
    description: "Generate random UUID v4 identifiers.",
    category: "Everyday Utilities",
    tags: ["uuid", "identifier", "developer"],
    status: "ready",
  },
  {
    slug: "timestamp",
    name: "Timestamp Converter",
    description: "Convert Unix timestamps and readable dates.",
    category: "Everyday Utilities",
    tags: ["date", "unix", "time", "developer"],
    status: "ready",
  },
  {
    slug: "hash-generator",
    name: "Hash Generator",
    description: "Calculate SHA-256 hashes in your browser.",
    category: "Everyday Utilities",
    tags: ["sha256", "hash", "integrity", "security"],
    status: "ready",
  },

  // Data & Spreadsheets
  {
    slug: "csv-analyzer",
    name: "CSV Analyzer",
    description: "Inspect rows, columns, missing values and duplicates locally.",
    category: "Data & Spreadsheets",
    tags: ["csv", "dataset", "analysis", "spreadsheet"],
    status: "ready",
  },

  // PDF & Documents
  {
    slug: "pdf-tools",
    name: "PDF Utilities",
    description: "Merge, split, organize and inspect PDF documents.",
    category: "PDF & Documents",
    tags: ["pdf", "document", "merge", "split"],
    status: "ready",
  },

  {
  slug: "image-to-pdf",
  name: "Image to PDF",
  description: "Convert and combine multiple images into a single PDF document.",
  category: "PDF & Documents",
  tags: ["image", "jpg", "jpeg", "png", "pdf", "convert"],
  status: "ready"
},

  // Image & Media
  {
    slug: "image-tools",
    name: "Image Utilities",
    description: "Resize, convert and compress images.",
    category: "Image & Media",
    tags: ["image", "compress", "resize", "convert"],
    status: "planned",
  },

  // AI & Research

  {
  slug: "ai-resume-assistant",
  name: "AI Resume Assistant",
  description: "Build professional resumes with AI-powered writing assistance and career-focused suggestions.",
  category: "AI & Research",
  tags: [
    "resume",
    "cv",
    "career",
    "ai",
    "ats",
    "job",
    "professional"
  ],
  status: "ready",
  },

  {
    slug: "prompt-playground",
    name: "Prompt Playground",
    description: "Experiment with prompts and model settings.",
    category: "AI & Research",
    tags: ["ai", "prompt", "llm"],
    status: "planned",
  },
  {
    slug: "bibtex-helper",
    name: "BibTeX Helper",
    description: "Prepare and organize academic references.",
    category: "AI & Research",
    tags: ["bibtex", "citation", "papers", "research"],
    status: "planned",
  },
];

export const categories = [
  "All",
  "PDF & Documents",
  "Data & Spreadsheets",
  "Image & Media",
  "Everyday Utilities",
  "AI & Research",
] as const;