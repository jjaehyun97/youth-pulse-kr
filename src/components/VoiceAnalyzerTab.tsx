"use client";

import { useState } from "react";
import { AlertCircle, ArrowRight, BookOpen, ExternalLink, Loader2, Sparkles, Stethoscope } from "lucide-react";
import type { VoiceAnalysisResponse } from "@/lib/types";
import { DOMAIN_META, getUrgencyBadge } from "@/lib/ui-constants";

const PRESET_VOICES = [
  {
    label: "사례 1 · 중소기업 퇴사 후 쉬었음 + 월세·관리비 압박",
    ageGroup: "20대 후반",
    housingType: "원룸 월세",
    employmentStatus: "쉬었음(퇴사 후 공백)",
    text: "30인 미만 중소기업 다니다가 야근과 박봉에 번아웃이 와서 퇴사한 지 7개월째 쉬고 있습니다. 수시채용에 중고신입만 뽑다 보니 서류 탈락만 반복되고, 원룸 월세랑 내역도 모르는 정액 관리비 내고 나면 통장이 텅 비어서 다시 취업 준비할 엄두가 안 납니다.",
  },
  {
    label: "사례 2 · 소액 전세사기 피해 + 대인기피·은둔",
    ageGroup: "20대 후반",
    housingType: "빌라 전세",
    employmentStatus: "구직 준비 중",
    text: "사회초년생 때 모은 1억 5천 전세 보증금을 전세사기로 돌려받지 못해 집이 경매로 넘어갔습니다. 스트레스로 불면증이 심해지고 사람들 눈치가 보여서 친구들 연락도 끊고 몇 달째 방 밖으로 나가지 못하고 있습니다.",
  },
  {
    label: "사례 3 · 원가구 소득 기준 탈락 + AI에만 고민 상담",
    ageGroup: "20대 중반",
    housingType: "자취(고시원/원룸)",
    employmentStatus: "취업준비생",
    text: "부모님과 연락을 끊고 혼자 자취하며 알바로 버티는데, 서류상 부모 소득(원가구 기준) 때문에 청년월세지원이 탈락했습니다. 취준 번아웃이 와서 쉬고 싶어도 돈 때문에 쉴 수 없고, 주변에 말할 곳이 없어서 매일 밤 AI 챗봇한테만 고민을 털어놓습니다.",
  },
  {
    label: "사례 4 · AI 직무 대체 불안 + 1인가구 고립",
    ageGroup: "30대 초반",
    housingType: "1인가구 월세",
    employmentStatus: "구직 단념 상태",
    text: "AI가 주니어 사무·개발 일자리를 대체하면서 신입 공고가 사라져 구직 자체를 포기하게 됐습니다. 1인 가구로 혼자 살며 하루 종일 말 한마디 안 하는 날이 많고, 국민취업지원제도 신청은 서류 증빙이 복잡해 중도 포기했습니다.",
  },
];

export function VoiceAnalyzerTab() {
  const [text, setText] = useState(PRESET_VOICES[0].text);
  const [ageGroup, setAgeGroup] = useState(PRESET_VOICES[0].ageGroup);
  const [housingType, setHousingType] = useState(PRESET_VOICES[0].housingType);
  const [employmentStatus, setEmploymentStatus] = useState(PRESET_VOICES[0].employmentStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VoiceAnalysisResponse | null>(null);

  async function handleAnalyze(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (text.trim().length < 5) {
      setError("분석할 고민 또는 현장 텍스트를 5자 이상 입력해 주세요.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, ageGroup, housingType, employmentStatus }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "분석 요청 실패");
      }
      setResult(json as VoiceAnalysisResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "분석 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Input Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
        <div className="flex items-center gap-2">
          <Stethoscope className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            실시간 청년 고민·현장 텍스트 Pain Point 진단기
          </h2>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          청년 당사자의 고민, 커뮤니티 글, 상담 사례를 입력하면 18개 Pain Point와 복합위기 경로를 진단하고 Gemini 딥리서치 리포트의 근거·사각지대 경고·실제 지원 창구를 연결합니다.
        </p>

        {/* Presets */}
        <div className="mt-4">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            현장 대표 프리셋 바로 채우기
          </div>
          <div className="mt-1.5 grid grid-cols-1 gap-1.5">
            {PRESET_VOICES.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setText(preset.text);
                  setAgeGroup(preset.ageGroup);
                  setHousingType(preset.housingType);
                  setEmploymentStatus(preset.employmentStatus);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/50"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="mt-4 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">연령대</label>
              <select
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option>20대 초반</option>
                <option>20대 중반</option>
                <option>20대 후반</option>
                <option>30대 초반</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">주거 형태</label>
              <select
                value={housingType}
                onChange={(e) => setHousingType(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option>원룸 월세</option>
                <option>빌라 전세</option>
                <option>자취(고시원/원룸)</option>
                <option>1인가구 월세</option>
                <option>부모님 동거</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">현재 상태</label>
              <select
                value={employmentStatus}
                onChange={(e) => setEmploymentStatus(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option>쉬었음(퇴사 후 공백)</option>
                <option>취업준비생</option>
                <option>구직 단념 상태</option>
                <option>재직 중(이직 고민)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              청년 실생활 고민 / 현장 사례 입력
            </label>
            <textarea
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="예: 퇴사 후 월세와 관리비 부담으로 다시 취업 준비하기도 막막하고 사람 만나는 것도 피하게 됩니다..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          {error && (
            <div className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60 dark:hover:bg-indigo-500"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                딥리서치 교차 분석 중...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                실시간 Pain Point × 딥리서치 통합 분석 실행
              </>
            )}
          </button>
        </form>
      </div>

      {/* Right Result Panel */}
      <div className="lg:col-span-7">
        {!result ? (
          <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
            <Sparkles className="h-8 w-8 text-indigo-500 dark:text-indigo-400" />
            <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-100">
              청년의 현장 고민을 입력하고 통합 분석을 실행하세요
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              18개 Pain Point 분류 · 구직↔주거↔고립 복합위기 경로 · 원가구/신청주의 사각지대 경고 · 딥리서치 장별 근거 · 실제 지원 창구(청년미래센터, 청년월세지원, 국민취업지원제도, 안심전세앱)를 즉시 연결합니다.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Diagnosis Header */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${DOMAIN_META[result.primaryDomain].badgeClass}`}
                  >
                    주 영역: {DOMAIN_META[result.primaryDomain].label}
                  </span>
                  {result.isPolycrisis && (
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:border-rose-800/80 dark:bg-rose-950/60 dark:text-rose-300">
                      복합위기(Polycrisis) 판정
                    </span>
                  )}
                  <span
                    className={`tabular-nums rounded-full border px-2.5 py-0.5 text-xs font-bold ${getUrgencyBadge(result.urgencyScore).className}`}
                  >
                    긴급도 {result.urgencyScore}/100
                  </span>
                </div>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  엔진: {result.engineMode === "gemini-live+deep-research" ? "Gemini 실시간 + 딥리서치" : "딥리서치 온톨로지 엔진"}
                </span>
              </div>

              <p className="mt-3 text-sm font-medium leading-relaxed text-slate-800 dark:text-slate-200">
                {result.integratedSummary}
              </p>

              {/* Domain Scores Bars */}
              <div className="mt-4 grid grid-cols-3 gap-3">
                {(["employment", "housing", "isolation"] as const).map((d) => {
                  const meta = DOMAIN_META[d];
                  const val = result.domainScores[d];
                  return (
                    <div key={d} className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-950/70">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className={meta.textClass}>{meta.shortLabel}</span>
                        <span className="tabular-nums text-slate-700 dark:text-slate-300">{val}점</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div className={`h-full rounded-full ${meta.barClass}`} style={{ width: `${val}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {result.geminiSynthesis && (
                <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50/70 p-4 dark:border-violet-800/70 dark:bg-violet-950/40">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-violet-800 dark:text-violet-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Gemini 실시간 심층 상담 처방
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                    {result.geminiSynthesis}
                  </p>
                </div>
              )}
            </div>

            {/* Detected Pain Points & Polycrisis Pathways */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                감지된 실생활 Pain Point & 악순환 경로
              </h3>
              <div className="mt-3 space-y-2">
                {result.matchedPainPoints.map((pp) => (
                  <div
                    key={pp.id}
                    className="rounded-lg border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${DOMAIN_META[pp.domain].badgeClass}`}>
                        {DOMAIN_META[pp.domain].shortLabel}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{pp.name}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{pp.description}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {pp.matchedTerms.map((t) => (
                        <span
                          key={t}
                          className="rounded bg-white px-1.5 py-0.5 text-[11px] font-medium text-indigo-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-indigo-300 dark:ring-slate-700"
                        >
                          포착: “{t}”
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {result.polycrisisPathways.length > 0 && (
                <div className="mt-3 space-y-2">
                  {result.polycrisisPathways.map((pw, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-rose-200 bg-rose-50/60 p-3 text-xs dark:border-rose-900/70 dark:bg-rose-950/40"
                    >
                      <div className="font-bold text-rose-800 dark:text-rose-300">복합위기 전이: {pw.title}</div>
                      <p className="mt-1 text-rose-900/90 dark:text-rose-200/90">{pw.mechanism}</p>
                      <div className="mt-1 text-[11px] font-semibold text-rose-700 dark:text-rose-400">
                        딥리서치 근거: {pw.evidenceStat}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Policy Gap Warnings & Recommended Programs */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                딥리서치 연계 즉시 지원 창구 & 사각지대 주의사항
              </h3>

              {result.policyGapWarnings.length > 0 && (
                <div className="mt-2.5 space-y-2">
                  {result.policyGapWarnings.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs dark:border-amber-900/70 dark:bg-amber-950/40"
                    >
                      <div className="font-bold text-amber-900 dark:text-amber-300">사각지대 주의: {w.title}</div>
                      <p className="mt-1 text-amber-900/90 dark:text-amber-200/90">{w.realityVsPolicy}</p>
                      <p className="mt-1 font-semibold text-emerald-800 dark:text-emerald-300">
                        대응 팁: {w.fixSummary}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {result.recommendedPrograms.map((prog) => (
                  <div
                    key={prog.id}
                    className="flex flex-col justify-between rounded-lg border border-slate-200 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${DOMAIN_META[prog.domain].badgeClass}`}>
                          {DOMAIN_META[prog.domain].shortLabel}
                        </span>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">{prog.agency}</span>
                      </div>
                      <div className="mt-1.5 font-bold text-slate-900 dark:text-slate-100">{prog.name}</div>
                      <p className="mt-1 text-slate-600 dark:text-slate-400">{prog.benefit}</p>
                      <p className="mt-1.5 rounded bg-slate-50 p-2 text-[11px] text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        <span className="font-semibold">체크포인트: </span>
                        {prog.blindSpotWarning}
                      </p>
                    </div>
                    <a
                      href={prog.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      공식 창구 바로가기 <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Matched Deep Research Chapters & Solutions */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  연결된 Gemini 딥리서치 근거 챕터 & 프로젝트 솔루션
                </h3>
              </div>
              <div className="mt-3 space-y-2">
                {result.recommendedSolutions.map((sol) => (
                  <div
                    key={sol.id}
                    className="rounded-lg border border-violet-200 bg-violet-50/40 p-3 text-xs dark:border-violet-800/70 dark:bg-violet-950/30"
                  >
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-violet-700 px-1.5 py-0.5 text-[10px] font-bold text-white dark:bg-violet-600">
                        {sol.horizon}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">{sol.title}</span>
                    </div>
                    <p className="mt-1 text-slate-700 dark:text-slate-300">{sol.description}</p>
                    <div className="mt-1 flex items-center gap-1 font-medium text-indigo-700 dark:text-indigo-400">
                      <ArrowRight className="h-3 w-3" />
                      <span>MVP 기능: {sol.mvpFeatureSpec}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.matchedChapters.map((ch) => (
                  <div
                    key={ch.id}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      제{ch.number}장. {ch.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
