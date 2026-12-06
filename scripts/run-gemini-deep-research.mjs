#!/usr/bin/env node
/**
 * Gemini Deep Research 리포트 자동 갱신 스크립트
 *
 * 사용법:
 *   GEMINI_API_KEY=... node scripts/run-gemini-deep-research.mjs
 *   GEMINI_API_KEY=... node scripts/run-gemini-deep-research.mjs --interactions
 *
 * - 기본 모드: Gemini GenerateContent + Google Search Grounding (gemini-2.5-pro / gemini-2.5-flash)
 * - --interactions 모드: Gemini Deep Research Agent Interactions API (deep-research-pro-preview-12-2025)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outPath = path.join(rootDir, "research", "gemini-deep-research-live-refresh.md");

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const useInteractions = process.argv.includes("--interactions");

const RESEARCH_PROMPT = `당신은 대한민국 청년정책 및 사회구조 리서치 애널리스트입니다.
2025~2026년 최신 한국 데이터를 바탕으로 다음 4가지를 근거 수치·출처와 함께 심층 리포트로 작성하세요.
1. 청년 구직 위기('쉬었음' 청년 규모, 기취업 이탈자 비중, 수시채용/중고신입, AI 직무 변화, 번아웃)
2. 청년 주거 위기(자가점유율, 2030 전세사기, 월세 및 정액 관리비 꼼수, 원가구 소득 기준 사각지대)
3. 청년 고립·은둔 위기(규모 추산, 취업 실패 계기 비중, AI 정서 의존, 청년미래센터 및 2026년 3월 시행 위기청년지원법)
4. 3개 영역 악순환을 끊는 3-Horizon 통합 해결 솔루션(디지털 MVP, 커뮤니티/시장, 제도 개혁)과 해외 벤치마크(핀란드 오흐야모, 영국 사회적 처방, EU 청년보장제 등).`;

if (!apiKey) {
  console.log("==========================================================");
  console.log("[Youth Pulse KR] GEMINI_API_KEY가 설정되어 있지 않습니다.");
  console.log("기본 리서치 파일은 이미 research/gemini-deep-research-report.md 및");
  console.log("research/deep-research-structured.json 에 포함되어 있습니다.");
  console.log("");
  console.log("최신 웹 그라운딩으로 리포트를 재생성하려면 다음처럼 실행하세요:");
  console.log("  PowerShell: $env:GEMINI_API_KEY='YOUR_KEY'; npm run research:refresh");
  console.log("  Deep Research Agent 모드: $env:GEMINI_API_KEY='YOUR_KEY'; node scripts/run-gemini-deep-research.mjs --interactions");
  console.log("==========================================================");
  process.exit(0);
}

async function runGroundedGenerateContent() {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: RESEARCH_PROMPT }] }],
      tools: [{ google_search: {} }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 8192,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API HTTP ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || "")
    .join("\n")
    .trim();

  if (!text) {
    throw new Error("Gemini API가 빈 응답을 반환했습니다.");
  }

  const chunks = data?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const sourcesSection = chunks.length
    ? "\n\n---\n\n## Google Search Grounding 참고 링크\n" +
      chunks
        .filter((c) => c?.web?.uri)
        .map((c, idx) => `${idx + 1}. [${c.web.title || c.web.uri}](${c.web.uri})`)
        .join("\n")
    : "";

  return `# Gemini Deep Research 실시간 갱신 리포트 (${new Date().toISOString()})\n\n> 생성 모델: \`${model}\` (Google Search Grounding 활성)\n\n${text}${sourcesSection}\n`;
}

async function runInteractionsDeepResearch() {
  const endpoint = "https://generativelanguage.googleapis.com/v1beta/interactions";
  const createRes = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      input: RESEARCH_PROMPT,
      agent: "deep-research-pro-preview-12-2025",
      background: true,
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Interactions API HTTP ${createRes.status}: ${errText}`);
  }

  const created = await createRes.json();
  const interactionId = created.id;
  console.log(`Deep Research 백그라운드 작업 시작: ${interactionId}`);

  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 10000));
    const pollRes = await fetch(`${endpoint}/${encodeURIComponent(interactionId)}`, {
      headers: { "x-goog-api-key": apiKey },
    });
    if (!pollRes.ok) continue;
    const poll = await pollRes.json();
    console.log(`[폴링 ${i + 1}] 상태: ${poll.status}`);
    if (poll.status === "completed") {
      const output = poll?.outputs?.[poll.outputs.length - 1]?.text || "";
      return `# Gemini Deep Research Agent 리포트 (${new Date().toISOString()})\n\n> 에이전트: \`deep-research-pro-preview-12-2025\`\n\n${output}\n`;
    }
    if (poll.status === "failed") {
      throw new Error(`Deep Research 실패: ${JSON.stringify(poll.error || poll)}`);
    }
  }
  throw new Error("Deep Research 폴링 시간 초과 (10분)");
}

try {
  const markdown = useInteractions
    ? await runInteractionsDeepResearch()
    : await runGroundedGenerateContent();
  fs.writeFileSync(outPath, markdown, "utf8");
  console.log(`완료: ${outPath}`);
} catch (error) {
  console.error("리포트 생성 실패:", error instanceof Error ? error.message : error);
  process.exit(1);
}
