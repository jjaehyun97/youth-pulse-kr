"use client";

import { useState } from "react";
import { AlertOctagon, CheckCircle2, ExternalLink, Layers, Sparkles } from "lucide-react";
import type { CrossAnalysisResult } from "@/lib/types";
import { DOMAIN_META } from "@/lib/ui-constants";

interface IntegratedAnalysisTabProps {
  crossAnalysis: CrossAnalysisResult;
  highlightedSolutionId: string | null;
}

export function IntegratedAnalysisTab({
  crossAnalysis,
  highlightedSolutionId,
}: IntegratedAnalysisTabProps) {
  const [horizonFilter, setHorizonFilter] = useState<"ALL" | "H1" | "H2" | "H3">("ALL");

  const filteredSolutions = crossAnalysis.rankedSolutions.filter(
    (s) => horizonFilter === "ALL" || s.horizon === horizonFilter,
  );

  return (
    <div className="space-y-6">
      {/* 1. Executive Integrated Briefing */}
      <section className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 via-white to-violet-50/70 p-6 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold text-white">
            <Sparkles className="h-3.5 w-3.5" />
            실시간 시그널 × Gemini 딥리서치 통합 브리핑
          </span>
        </div>
        <h2 className="mt-3 text-lg font-bold text-slate-900 sm:text-xl">
          {crossAnalysis.integratedBriefing.headline}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          {crossAnalysis.integratedBriefing.executiveSummary}
        </p>
        <div className="mt-3 rounded-xl border border-rose-200/80 bg-rose-50/70 px-4 py-3 text-xs leading-relaxed text-rose-900">
          <span className="font-bold">복합위기 전이 진단: </span>
          {crossAnalysis.integratedBriefing.polycrisisDiagnosis}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-3">
          {crossAnalysis.integratedBriefing.topUrgentActions.map((action, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <span>{action}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Live Policy Gap Alerts */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <AlertOctagon className="h-4 w-4 text-rose-600" />
          <h3 className="text-base font-bold text-slate-900">
            실시간 정책 사각지대 경보 (현장 Pain Point × 딥리서치 제도 분석)
          </h3>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          실시간 이슈에서 반복 포착된 고통이 기존 정책의 어떤 구조적 구멍(원가구 기준·신청주의·첫 취업 편중 등)과 충돌하는지 보여줍니다.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {crossAnalysis.policyGapAlerts.map((gap) => {
            const meta = DOMAIN_META[gap.domain];
            const sevBadge =
              gap.severityLevel === "critical"
                ? "bg-rose-50 text-rose-700 border-rose-200"
                : gap.severityLevel === "elevated"
                  ? "bg-amber-50 text-amber-800 border-amber-200"
                  : "bg-slate-100 text-slate-700 border-slate-200";
            return (
              <div key={gap.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}>
                    {meta.shortLabel}
                  </span>
                  <span className={`tabular-nums rounded border px-2 py-0.5 text-[11px] font-semibold ${sevBadge}`}>
                    실시간 근거 {gap.liveHitCount}건
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">{gap.title}</h4>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">{gap.realityVsPolicy}</p>
                <div className="mt-2 text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-700">주요 피해군: </span>
                  {gap.affectedGroup}
                </div>
                <div className="mt-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
                  <span className="font-bold">딥리서치 보완 처방: </span>
                  {gap.fixSummary}
                </div>
                {gap.evidenceHeadlines.length > 0 && (
                  <div className="mt-2.5 space-y-1 border-t border-slate-200/80 pt-2">
                    <div className="text-[11px] font-semibold text-slate-500">오늘 포착된 실시간 근거 기사:</div>
                    {gap.evidenceHeadlines.map((ev, i) => (
                      <a
                        key={i}
                        href={ev.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[11px] text-indigo-700 hover:underline"
                      >
                        <ExternalLink className="h-3 w-3 shrink-0" />
                        <span className="line-clamp-1">{ev.title} ({ev.source})</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. 3-Horizon Ranked Solutions */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-violet-600" />
              <h3 className="text-base font-bold text-slate-900">
                실시간 수요 연동 3-Horizon 통합 해결 솔루션 ({filteredSolutions.length}종)
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              오늘의 실시간 Pain Point 빈도와 긴급도를 반영하여 가장 시급한 솔루션 순으로 동적 정렬됩니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "ALL", label: "전체 9종" },
                { id: "H1", label: "H1 즉시(0~6개월)" },
                { id: "H2", label: "H2 중기(6~18개월)" },
                { id: "H3", label: "H3 장기(18개월+)" },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setHorizonFilter(btn.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  horizonFilter === btn.id
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-4">
          {filteredSolutions.map((sol, idx) => {
            const isHighlighted = highlightedSolutionId === sol.id;
            return (
              <div
                key={sol.id}
                id={`solution-${sol.id}`}
                className={`rounded-xl border p-4 transition ${
                  isHighlighted
                    ? "border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-200"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                      #{idx + 1} · {sol.horizon}
                    </span>
                    <span className="text-xs font-semibold text-violet-700">{sol.horizonLabel}</span>
                    {sol.domains.map((d) => (
                      <span
                        key={d}
                        className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${DOMAIN_META[d].badgeClass}`}
                      >
                        {DOMAIN_META[d].shortLabel}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                      실시간 수요지수 {sol.demandScore}점
                    </span>
                    <span className="tabular-nums text-xs text-slate-500">
                      연관 시그널 {sol.liveMatchedSignalCount}건
                    </span>
                  </div>
                </div>

                <h4 className="mt-2.5 text-base font-bold text-slate-900">{sol.title}</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{sol.description}</p>

                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-lg bg-slate-50 p-3 text-xs">
                    <div className="font-bold text-slate-800">구현 스펙 / 프로젝트 MVP</div>
                    <p className="mt-1 leading-relaxed text-slate-600">{sol.mvpFeatureSpec}</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3 text-xs">
                    <div className="font-bold text-slate-800">기대 효과 & 참고 벤치마크</div>
                    <p className="mt-1 leading-relaxed text-slate-600">{sol.expectedImpact}</p>
                    <p className="mt-1 text-[11px] font-medium text-indigo-700">
                      벤치마크: {sol.benchmarkRefs.join(" · ")}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-500">매칭 Pain Point:</span>
                    {sol.matchedPainPointLabels.length > 0 ? (
                      sol.matchedPainPointLabels.map((lbl) => (
                        <span
                          key={lbl}
                          className="rounded bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700"
                        >
                          {lbl}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-slate-400">전반적 예방 설계</span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {sol.matchedPrograms.map((prog) => (
                      <a
                        key={prog.id}
                        href={prog.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                      >
                        {prog.name.split(" (")[0]}
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
