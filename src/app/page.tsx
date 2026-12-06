"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, AlertTriangle, BookOpen, GitCompare, MessageSquareHeart, RefreshCw } from "lucide-react";
import { DeepResearchReportTab } from "@/components/DeepResearchReportTab";
import { HeaderBar } from "@/components/HeaderBar";
import { IntegratedAnalysisTab } from "@/components/IntegratedAnalysisTab";
import { KpiOverview } from "@/components/KpiOverview";
import { LiveDashboardTab } from "@/components/LiveDashboardTab";
import { VoiceAnalyzerTab } from "@/components/VoiceAnalyzerTab";
import type { DeepResearchStructured, SignalsApiResponse } from "@/lib/types";

type ActiveTab = "live" | "integrated" | "voice" | "report";

interface ReportPayload {
  structured: DeepResearchStructured;
  markdown: string;
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("live");
  const [signalsData, setSignalsData] = useState<SignalsApiResponse | null>(null);
  const [reportData, setReportData] = useState<ReportPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [highlightedSolutionId, setHighlightedSolutionId] = useState<string | null>(null);

  const loadAll = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const [sigRes, repRes] = await Promise.all([
        fetch(`/api/signals${forceRefresh ? "?refresh=1" : ""}`, { cache: "no-store" }),
        fetch("/api/report?format=json", { cache: "no-store" }),
      ]);

      if (!sigRes.ok) throw new Error(`시그널 API 오류 (HTTP ${sigRes.status})`);
      if (!repRes.ok) throw new Error(`리포트 API 오류 (HTTP ${repRes.status})`);

      const [sigJson, repJson] = (await Promise.all([sigRes.json(), repRes.json()])) as [
        SignalsApiResponse,
        ReportPayload,
      ];

      setSignalsData(sigJson);
      setReportData(repJson);
    } catch (err) {
      setError(err instanceof Error ? err.message : "데이터를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAll(false);
  }, [loadAll]);

  function handleJumpToSolution(solutionId?: string) {
    setHighlightedSolutionId(solutionId || null);
    setActiveTab("integrated");
    if (solutionId) {
      setTimeout(() => {
        document.getElementById(`solution-${solutionId}`)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 120);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 transition-colors dark:bg-slate-950">
      <HeaderBar
        collectedAt={signalsData?.collectedAt}
        sourceMode={signalsData?.sourceMode}
        cached={signalsData?.cached}
        isRefreshing={refreshing}
        onRefresh={() => void loadAll(true)}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {loading && !signalsData ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                />
              ))}
            </div>
            <div className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900" />
          </div>
        ) : error && !signalsData ? (
          <div className="rounded-xl border border-rose-200 bg-white p-8 text-center shadow-xs dark:border-rose-900/70 dark:bg-slate-900">
            <AlertTriangle className="mx-auto h-8 w-8 text-rose-500" />
            <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-100">
              실시간 데이터를 불러오지 못했습니다
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{error}</p>
            <button
              type="button"
              onClick={() => void loadAll(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              다시 시도
            </button>
          </div>
        ) : signalsData && reportData ? (
          <>
            <KpiOverview
              summary={signalsData.summary}
              crossAnalysis={signalsData.crossAnalysis}
              onJumpToSolutions={() => handleJumpToSolution()}
            />

            {/* Tab Bar */}
            <nav className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              {(
                [
                  { id: "live", label: "실시간 Pain Point 대시보드", icon: Activity },
                  { id: "integrated", label: "딥리서치 연계 통합 분석 · 해결책", icon: GitCompare },
                  { id: "voice", label: "청년 고민 · 현장 텍스트 진단기", icon: MessageSquareHeart },
                  { id: "report", label: "Gemini 딥리서치 리포트 전문", icon: BookOpen },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-bold transition sm:text-sm ${
                      active
                        ? "bg-slate-900 text-white shadow-xs dark:bg-indigo-600 dark:text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {activeTab === "live" && (
              <LiveDashboardTab
                signals={signalsData.signals}
                summary={signalsData.summary}
                onSelectSolutionFromPainPoint={handleJumpToSolution}
              />
            )}

            {activeTab === "integrated" && (
              <IntegratedAnalysisTab
                crossAnalysis={signalsData.crossAnalysis}
                highlightedSolutionId={highlightedSolutionId}
              />
            )}

            {activeTab === "voice" && <VoiceAnalyzerTab />}

            {activeTab === "report" && (
              <DeepResearchReportTab
                structured={reportData.structured}
                markdown={reportData.markdown}
                chapterLiveHeat={signalsData.crossAnalysis.chapterLiveHeat}
              />
            )}

            {/* Feed Health Footer */}
            <footer className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">실시간 수집 채널 상태:</span>
                  {signalsData.feeds.map((f) => (
                    <span
                      key={f.id}
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] ${
                        f.status === "ok"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/80 dark:bg-rose-950/50 dark:text-rose-300"
                      }`}
                    >
                      {f.label} ({f.itemCount})
                    </span>
                  ))}
                </div>
                <span>Youth Pulse KR · 2026 청년 구직·주거·고립 통합 분석 플랫폼</span>
              </div>
            </footer>
          </>
        ) : null}
      </main>
    </div>
  );
}
