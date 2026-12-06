"use client";

import { useMemo, useState } from "react";
import { ArrowRight, ExternalLink, Flame, GitMerge, Search } from "lucide-react";
import type { AnalyzedSignal, DomainKey, SignalsSummary } from "@/lib/types";
import { DOMAIN_META, formatKstDateShort, getUrgencyBadge } from "@/lib/ui-constants";

interface LiveDashboardTabProps {
  signals: AnalyzedSignal[];
  summary: SignalsSummary;
  onSelectSolutionFromPainPoint: (solutionId?: string) => void;
}

type FilterMode = "all" | DomainKey | "polycrisis";

export function LiveDashboardTab({
  signals,
  summary,
  onSelectSolutionFromPainPoint,
}: LiveDashboardTabProps) {
  const [filter, setFilter] = useState<FilterMode>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredSignals = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return signals.filter((s) => {
      if (filter === "polycrisis" && !s.isPolycrisis) return false;
      if (filter !== "all" && filter !== "polycrisis" && s.primaryDomain !== filter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.snippet.toLowerCase().includes(q) ||
        s.matchedPainPointLabels.some((l) => l.toLowerCase().includes(q)) ||
        s.matchedKeywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [signals, filter, searchTerm]);

  const maxComposite = summary.topPainPoints[0]?.compositeScore || 1;

  return (
    <div className="space-y-6">
      {/* 1. 3-Domain Comparison Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {(["employment", "housing", "isolation"] as const).map((domain) => {
          const meta = DOMAIN_META[domain];
          const stat = summary.domainStats[domain];
          return (
            <div
              key={domain}
              className={`rounded-xl border ${meta.borderClass} bg-white p-4 shadow-xs dark:bg-slate-900`}
            >
              <div className="flex items-center justify-between">
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}>
                  {meta.label}
                </span>
                <span className="tabular-nums text-xs font-semibold text-slate-500 dark:text-slate-400">
                  평균 긴급도 {stat.avgUrgency}
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="tabular-nums text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {stat.count}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  건 (전체의 {stat.sharePercent}%)
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {stat.topKeywords.length > 0 ? (
                  stat.topKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      #{kw}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 dark:text-slate-500">키워드 수집 중</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Polycrisis Live Triangle & Pain Point Top 10 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Polycrisis Matrix */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="flex items-center gap-2">
            <GitMerge className="h-4 w-4 text-rose-600 dark:text-rose-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              구직 ↔ 주거 ↔ 고립 복합위기(Polycrisis) 연결도
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            단일 기사·현장 시그널에서 2개 이상 영역의 Pain Point가 동시에 포착된 전이 건수입니다.
          </p>

          {/* Compact Visual Triangle */}
          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70">
            <svg viewBox="0 0 320 185" className="mx-auto w-full max-w-xs" aria-label="복합위기 연결 다이어그램">
              <line
                x1="160"
                y1="30"
                x2="60"
                y2="150"
                className="stroke-slate-400 dark:stroke-slate-600"
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
              <line
                x1="160"
                y1="30"
                x2="260"
                y2="150"
                className="stroke-slate-400 dark:stroke-slate-600"
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
              <line
                x1="60"
                y1="150"
                x2="260"
                y2="150"
                className="stroke-slate-400 dark:stroke-slate-600"
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />

              {/* Nodes */}
              <rect x="115" y="10" width="90" height="32" rx="16" fill="#4f46e5" />
              <text x="160" y="30" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
                구직 ({summary.domainStats.employment.count}건)
              </text>

              <rect x="12" y="138" width="96" height="32" rx="16" fill="#d97706" />
              <text x="60" y="158" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
                주거 ({summary.domainStats.housing.count}건)
              </text>

              <rect x="212" y="138" width="96" height="32" rx="16" fill="#0d9488" />
              <text x="260" y="158" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
                고립 ({summary.domainStats.isolation.count}건)
              </text>

              {/* Edge Badges */}
              <rect
                x="74"
                y="75"
                width="56"
                height="22"
                rx="6"
                className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-600"
              />
              <text
                x="102"
                y="90"
                textAnchor="middle"
                className="fill-slate-900 dark:fill-slate-100"
                fontSize="11"
                fontWeight="700"
              >
                {summary.polycrisisEdges[0]?.coOccurrenceCount ?? 0}건
              </text>

              <rect
                x="190"
                y="75"
                width="56"
                height="22"
                rx="6"
                className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-600"
              />
              <text
                x="218"
                y="90"
                textAnchor="middle"
                className="fill-slate-900 dark:fill-slate-100"
                fontSize="11"
                fontWeight="700"
              >
                {summary.polycrisisEdges[2]?.coOccurrenceCount ?? 0}건
              </text>

              <rect
                x="132"
                y="143"
                width="56"
                height="22"
                rx="6"
                className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-600"
              />
              <text
                x="160"
                y="158"
                textAnchor="middle"
                className="fill-slate-900 dark:fill-slate-100"
                fontSize="11"
                fontWeight="700"
              >
                {summary.polycrisisEdges[1]?.coOccurrenceCount ?? 0}건
              </text>
            </svg>
          </div>

          <div className="mt-4 space-y-2.5">
            {summary.polycrisisEdges.map((edge) => (
              <div
                key={edge.id}
                className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{edge.title}</span>
                  <span className="tabular-nums shrink-0 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                    동시 {edge.coOccurrenceCount}건
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {edge.mechanism}
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>근거: {edge.evidenceStat}</span>
                  <button
                    type="button"
                    onClick={() => onSelectSolutionFromPainPoint(edge.breakPointSolutionId)}
                    className="inline-flex items-center gap-0.5 font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    끊기 처방 보기 <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top 10 Real-time Pain Points */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                실시간 급상승 청년 Pain Point Top 10
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">빈도 × 긴급도 × 가중치 기준</span>
          </div>

          <div className="mt-4 space-y-3">
            {summary.topPainPoints.slice(0, 10).map((pp, index) => {
              const meta = DOMAIN_META[pp.domain];
              const barWidth = Math.max(10, Math.round((pp.compositeScore / maxComposite) * 100));
              return (
                <div
                  key={pp.id}
                  className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 transition hover:border-slate-200 hover:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700 dark:hover:bg-slate-800/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white dark:bg-indigo-600">
                        {index + 1}
                      </span>
                      <span className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}>
                        {meta.shortLabel}
                      </span>
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{pp.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="tabular-nums font-semibold text-slate-700 dark:text-slate-200">
                        {pp.count}건
                      </span>
                      <span className="tabular-nums text-slate-400 dark:text-slate-600">|</span>
                      <span className="tabular-nums text-slate-600 dark:text-slate-400">긴급 {pp.avgUrgency}</span>
                      <button
                        type="button"
                        onClick={() => onSelectSolutionFromPainPoint(pp.relatedSolutionIds[0])}
                        className="rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700 hover:bg-violet-100 dark:border-violet-800/80 dark:bg-violet-950/60 dark:text-violet-300 dark:hover:bg-violet-900/60"
                      >
                        해결책 연결
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className={`h-full rounded-full ${meta.barClass}`} style={{ width: `${barWidth}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">{pp.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Live Signals Feed */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              실시간 청년 이슈 시그널 피드 ({filteredSignals.length}건)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              실시간 언론·정책 보도에서 추출한 Pain Point와 매칭된 딥리서치 솔루션 태그를 확인하세요.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="키워드·이슈 검색..."
                className="w-44 rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
            {(
              [
                { id: "all", label: "전체" },
                { id: "polycrisis", label: "복합위기만" },
                { id: "employment", label: "구직" },
                { id: "housing", label: "주거" },
                { id: "isolation", label: "고립" },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  filter === btn.id
                    ? "bg-slate-900 text-white dark:bg-indigo-600"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredSignals.slice(0, 30).map((sig) => {
            const meta = DOMAIN_META[sig.primaryDomain];
            const urgency = getUrgencyBadge(sig.urgencyScore);
            return (
              <article
                key={sig.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}>
                      {meta.shortLabel}
                    </span>
                    {sig.isPolycrisis && (
                      <span className="rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:border-rose-800/80 dark:bg-rose-950/60 dark:text-rose-300">
                        복합위기
                      </span>
                    )}
                    <span className={`tabular-nums rounded border px-2 py-0.5 text-[11px] font-semibold ${urgency.className}`}>
                      {urgency.label}
                    </span>
                    <span className="ml-auto tabular-nums text-[11px] text-slate-400 dark:text-slate-500">
                      {sig.source} · {formatKstDateShort(sig.publishedAt)}
                    </span>
                  </div>
                  <a
                    href={sig.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-start gap-1 text-sm font-bold leading-snug text-slate-900 hover:text-indigo-700 dark:text-slate-100 dark:hover:text-indigo-400"
                  >
                    <span>{sig.title}</span>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </a>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {sig.snippet}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                  <div className="flex flex-wrap gap-1">
                    {sig.matchedPainPointLabels.slice(0, 3).map((lbl) => (
                      <span
                        key={lbl}
                        className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {lbl}
                      </span>
                    ))}
                  </div>
                  {sig.matchedSolutionIds[0] && (
                    <button
                      type="button"
                      onClick={() => onSelectSolutionFromPainPoint(sig.matchedSolutionIds[0])}
                      className="text-[11px] font-semibold text-violet-700 hover:underline dark:text-violet-400"
                    >
                      딥리서치 처방 →
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
