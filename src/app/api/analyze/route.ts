import { NextRequest, NextResponse } from "next/server";
import { analyzeYouthVoiceText } from "@/lib/cross-analyzer";
import { enhanceVoiceAnalysisWithGemini } from "@/lib/gemini-enhancer";
import type { VoiceAnalysisRequest } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<VoiceAnalysisRequest>;
    const text = typeof body?.text === "string" ? body.text.trim() : "";

    if (text.length < 5) {
      return NextResponse.json(
        { error: "분석할 청년 고민 또는 현장 텍스트를 5자 이상 입력해 주세요." },
        { status: 400 },
      );
    }

    if (text.length > 5000) {
      return NextResponse.json(
        { error: "입력 텍스트는 5,000자 이하로 입력해 주세요." },
        { status: 400 },
      );
    }

    const reqPayload: VoiceAnalysisRequest = {
      text,
      ageGroup: typeof body.ageGroup === "string" ? body.ageGroup : undefined,
      housingType: typeof body.housingType === "string" ? body.housingType : undefined,
      employmentStatus: typeof body.employmentStatus === "string" ? body.employmentStatus : undefined,
    };

    const baseResult = analyzeYouthVoiceText(reqPayload);
    const geminiSynthesis = await enhanceVoiceAnalysisWithGemini(reqPayload, baseResult);

    return NextResponse.json({
      ...baseResult,
      engineMode: geminiSynthesis ? "gemini-live+deep-research" : "deep-research-ontology",
      geminiSynthesis,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "텍스트 분석 처리 중 오류가 발생했습니다.",
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
