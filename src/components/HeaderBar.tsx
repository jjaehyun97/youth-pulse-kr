"use client";

import { useEffect, useState } from "react";
import { Activity, Download, Moon, RefreshCw, Sparkles, Sun } from "lucide-react";
import type { SourceMode } from "@/lib/types";
import { formatKstDateTime } from "@/lib/ui-constants";

interface HeaderBarProps {
  collectedAt?: string;
  sourceMode?: SourceMode;
  cached?: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export function HeaderBar({
  collectedAt,
  sourceMode,
  cached,
  isRefreshing,
  onRefresh,
}: HeaderBarProps) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      try {
        localStorage.setItem("youth-pulse-theme", "dark");
      } catch {}
    } else {
      document.documentElement.classList.remove("dark");
      try {
        localStorage.setItem("youth-pulse-theme", "light");
      } catch {}
    }
  }

  const modeBadge =
    sourceMode === "live"
      ? {
          label: "LIVE RSS 6채널 연결",
          cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80",
          dot: "bg-emerald-500",
        }
      : sourceMode === "partial"
        ? {
            label: "PARTIAL LIVE RSS",
            cls: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/80",
            dot: "bg-amber-500",
          }
        : {
            label: "FALLBACK SNAPSHOT",
            cls: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
            dot: "bg-slate-400",
          };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm dark:bg-indigo-600">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-xl">
                청년 펄스 <span className="font-semibold text-indigo-600 dark:text-indigo-400">Youth Pulse KR</span>
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700 dark:border-violet-800/80 dark:bg-violet-950/60 dark:text-violet-300">
                <Sparkles className="h-3 w-3" />
                Gemini 딥리서치 연동
              </span>
              {sourceMode && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${modeBadge.cls}`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${modeBadge.dot} ${sourceMode === "live" ? "animate-pulse" : ""}`}
                  />
                  {modeBadge.label}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              실시간 청년 구직·주거·고립 Pain Point 분석기 × 2026 복합위기 통합 솔루션 리포트
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {collectedAt && (
            <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
              수집: {formatKstDateTime(collectedAt)}
              {cached ? " (캐시)" : ""}
            </span>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-indigo-600" />}
            <span>{isDark ? "라이트" : "다크"}</span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            {isRefreshing ? "수집 중..." : "실시간 새로고침"}
          </button>
          <a
            href="/api/report?format=unified-md"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            <Download className="h-3.5 w-3.5" />
            통합 리포트 (.md)
          </a>
        </div>
      </div>
    </header>
  );
}
