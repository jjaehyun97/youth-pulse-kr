"use client";

import { AlertTriangle, Layers, Radio, ShieldCheck } from "lucide-react";
import type { CrossAnalysisResult, SignalsSummary } from "@/lib/types";
import { DOMAIN_META } from "@/lib/ui-constants";

interface KpiOverviewProps {
  summary: SignalsSummary;
  crossAnalysis: CrossAnalysisResult;
  onJumpToSolutions: () => void;
}

export function KpiOverview({ summary, crossAnalysis, onJumpToSolutions }: KpiOverviewProps) {
  const topPP = summary.topPainPoints[0];
  const polyRatio = Math.round(
    (summary.polycrisisCount / Math.max(1, summary.totalSignals)) * 100,
  );
  const indexColor =
    summary.polycrisisIndex >= 72
      ? "text-rose-600 dark:text-rose-400"
      : summary.polycrisisIndex >= 55
        ? "text-amber-600 dark:text-amber-400"
        : "text-indigo-600 dark:text-indigo-400";
  const indexBarColor =
    summary.polycrisisIndex >= 72
      ? "bg-rose-500"
      : summary.polycrisisIndex >= 55
        ? "bg-amber-500"
        : "bg-indigo-600 dark:bg-indigo-500";

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* 1. Polycrisis Index */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>실시간 청년 복합위기 지수</span>
          <AlertTriangle className="h-4 w-4 text-rose-500" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className={`tabular-nums text-3xl font-bold ${indexColor}`}>
            {summary.polycrisisIndex}
          </span>
          <span className="text-xs font-medium text-slate-400 dark:text-slate-500">/ 100</span>
          <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {summary.polycrisisLevel}
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all ${indexBarColor}`}
            style={{ width: `${summary.polycrisisIndex}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          평균 긴급도 {summary.avgUrgency} · 다중영역 동시발현 {polyRatio}%
        </p>
      </div>

      {/* 2. Live Signals */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>실시간 수집 시그널 & 복합위기</span>
          <Radio className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="tabular-nums text-3xl font-bold text-slate-900 dark:text-slate-100">
            {summary.totalSignals}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">건 수집</span>
          <span className="ml-auto tabular-nums rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 dark:border-rose-800/80 dark:bg-rose-950/60 dark:text-rose-300">
            복합위기 {summary.polycrisisCount}건
          </span>
        </div>
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          구직·주거·고립·청년정책 6개 실시간 한국어 피드 교차 분석
        </p>
      </div>

      {/* 3. Domain Share */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>3대 영역 실시간 위기 분포</span>
          <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="bg-indigo-600 dark:bg-indigo-500"
            style={{ width: `${summary.domainStats.employment.sharePercent}%` }}
            title={`구직 ${summary.domainStats.employment.sharePercent}%`}
          />
          <div
            className="bg-amber-500"
            style={{ width: `${summary.domainStats.housing.sharePercent}%` }}
            title={`주거 ${summary.domainStats.housing.sharePercent}%`}
          />
          <div
            className="bg-teal-600 dark:bg-teal-500"
            style={{ width: `${summary.domainStats.isolation.sharePercent}%` }}
            title={`고립 ${summary.domainStats.isolation.sharePercent}%`}
          />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          {(["employment", "housing", "isolation"] as const).map((key) => (
            <div key={key} className="rounded-lg bg-slate-50 px-2 py-1.5 dark:bg-slate-800/70">
              <div className={`font-semibold ${DOMAIN_META[key].textClass}`}>
                {DOMAIN_META[key].shortLabel}
              </div>
              <div className="tabular-nums text-slate-700 dark:text-slate-300">
                {summary.domainStats[key].count}건 ({summary.domainStats[key].sharePercent}%)
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Top Pain Point & Matched Solution */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>최다 포착 Pain Point × 처방</span>
          <ShieldCheck className="h-4 w-4 text-violet-600 dark:text-violet-400" />
        </div>
        <div className="mt-2 line-clamp-1 text-sm font-bold text-slate-900 dark:text-slate-100">
          {topPP ? topPP.name : "실시간 데이터 분석 대기"}
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          {topPP && (
            <>
              <span className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${DOMAIN_META[topPP.domain].badgeClass}`}>
                {DOMAIN_META[topPP.domain].shortLabel}
              </span>
              <span className="tabular-nums">포착 {topPP.count}건 · 긴급도 {topPP.avgUrgency}</span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={onJumpToSolutions}
          className="mt-3 inline-flex w-full items-center justify-center rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 dark:border-violet-800/80 dark:bg-violet-950/60 dark:text-violet-300 dark:hover:bg-violet-900/60"
        >
          사각지대 경보 {crossAnalysis.policyGapAlerts.length}건 · 솔루션 9종 보기 →
        </button>
      </div>
    </section>
  );
}
