import type { VoiceAnalysisRequest, VoiceAnalysisResponse } from "@/lib/types";

export async function enhanceVoiceAnalysisWithGemini(
  req: VoiceAnalysisRequest,
  baseResult: VoiceAnalysisResponse,
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = `당신은 대한민국 청년 구직·주거·고립 문제를 통합 지원하는 'Youth Pulse KR'의 딥리서치 기반 상담·정책 브릿지 AI입니다.
아래 [청년 입력 고민]과 [딥리서치 온톨로지 1차 진단 결과]를 바탕으로, 비난이나 설교 없이 따뜻하고 실용적인 한국어 종합 처방(4~5문장, 핵심 행동 2가지 포함)을 작성하세요.

[청년 입력 고민]
${req.text}

[1차 진단 결과]
- 주 영역: ${baseResult.primaryDomain}, 긴급도: ${baseResult.urgencyScore}/100, 복합위기 여부: ${baseResult.isPolycrisis}
- 감지된 Pain Point: ${baseResult.matchedPainPoints.map((p) => p.name).join(", ") || "일반 청년 고민"}
- 주의할 정책 사각지대: ${baseResult.policyGapWarnings.map((w) => w.title).join(", ") || "없음"}
- 추천 지원 창구: ${baseResult.recommendedPrograms.map((p) => p.name).join(", ")}`;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(9000),
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 512,
        },
      }),
    });

    if (!res.ok) return null;
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text || "")
      .join("\n")
      .trim();

    return text || null;
  } catch {
    return null;
  }
}
