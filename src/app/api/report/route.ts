import { NextRequest, NextResponse } from "next/server";
import { DEEP_RESEARCH_STRUCTURED, getDeepResearchMarkdown } from "@/data/report-loader";
import { generateUnifiedMarkdownReport } from "@/lib/cross-analyzer";
import { getSignalsSnapshot } from "@/lib/signals-service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const format = request.nextUrl.searchParams.get("format") || "json";

  try {
    if (format === "md") {
      const markdown = getDeepResearchMarkdown();
      return new NextResponse(markdown, {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "Content-Disposition": 'attachment; filename="gemini-deep-research-report.md"',
          "Cache-Control": "no-store",
        },
      });
    }

    if (format === "unified-md") {
      const snapshot = await getSignalsSnapshot(false);
      const unified = generateUnifiedMarkdownReport(snapshot);
      return new NextResponse(unified, {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "Content-Disposition": 'attachment; filename="youth-pulse-unified-report.md"',
          "Cache-Control": "no-store",
        },
      });
    }

    return NextResponse.json({
      structured: DEEP_RESEARCH_STRUCTURED,
      markdown: getDeepResearchMarkdown(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "리포트 로드 중 오류가 발생했습니다.",
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
