import fs from "node:fs";
import path from "node:path";
import structuredData from "../../research/deep-research-structured.json";
import type { DeepResearchStructured } from "@/lib/types";

export const DEEP_RESEARCH_STRUCTURED = structuredData as DeepResearchStructured;

let cachedMarkdown: string | null = null;

export function getDeepResearchMarkdown(): string {
  if (cachedMarkdown) return cachedMarkdown;

  const candidatePaths = [
    path.join(process.cwd(), "research", "gemini-deep-research-report.md"),
    path.resolve(process.cwd(), "research", "gemini-deep-research-report.md"),
  ];

  for (const filePath of candidatePaths) {
    try {
      if (fs.existsSync(filePath)) {
        cachedMarkdown = fs.readFileSync(filePath, "utf8");
        return cachedMarkdown;
      }
    } catch {
      // Fallback below
    }
  }

  // Fallback synthesized from static JSON if markdown file isn't traceable
  const chaptersMd = DEEP_RESEARCH_STRUCTURED.chapters
    .map(
      (c) =>
        `## 제${c.number}장. ${c.title}\n\n${c.summary}\n\n${c.keyFindings.map((f) => `- ${f}`).join("\n")}`,
    )
    .join("\n\n");

  cachedMarkdown = `# ${DEEP_RESEARCH_STRUCTURED.meta.title}\n\n${chaptersMd}`;
  return cachedMarkdown;
}
