export type ToolCategory =
  | "Developer" | "Data" | "Documents" | "AI / ML"
  | "Media" | "Security" | "Research";

export type ToolDefinition = {
  slug: string;
  name: string;
  description: string;
  category: ToolCategory;
  tags: string[];
  status: "ready" | "planned";
};

export const tools: ToolDefinition[] = [
  { slug: "json-formatter", name: "JSON Formatter", description: "Format, validate and compact JSON.", category: "Developer", tags: ["json", "format", "validate"], status: "ready" },
  { slug: "base64", name: "Base64 Encoder / Decoder", description: "Encode text to Base64 or decode it back.", category: "Developer", tags: ["encoding", "text"], status: "ready" },
  { slug: "uuid-generator", name: "UUID Generator", description: "Generate random UUID v4 identifiers.", category: "Developer", tags: ["uuid", "identifier"], status: "ready" },
  { slug: "timestamp", name: "Timestamp Converter", description: "Convert Unix timestamps and readable dates.", category: "Developer", tags: ["date", "unix", "time"], status: "ready" },
  { slug: "csv-analyzer", name: "CSV Analyzer", description: "Inspect rows, columns, missing values and duplicates locally.", category: "Data", tags: ["csv", "dataset", "analysis"], status: "ready" },
  { slug: "hash-generator", name: "Hash Generator", description: "Calculate SHA-256 hashes in your browser.", category: "Security", tags: ["sha256", "hash", "integrity"], status: "ready" },
  { slug: "pdf-tools", name: "PDF Utilities", description: "Merge, split and inspect PDF documents.", category: "Documents", tags: ["pdf", "document"], status: "planned" },
  { slug: "image-tools", name: "Image Utilities", description: "Resize, convert and compress images.", category: "Media", tags: ["image", "compress"], status: "planned" },
  { slug: "prompt-playground", name: "Prompt Playground", description: "Experiment with prompts and model settings.", category: "AI / ML", tags: ["ai", "prompt", "llm"], status: "planned" },
  { slug: "bibtex-helper", name: "BibTeX Helper", description: "Prepare and organize academic references.", category: "Research", tags: ["bibtex", "citation", "papers"], status: "planned" }
];

export const categories = ["All", "Developer", "Data", "Documents", "AI / ML", "Media", "Security", "Research"] as const;
