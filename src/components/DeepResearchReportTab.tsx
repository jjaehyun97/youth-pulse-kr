"use client";

import { useMemo, useState } from "react";
import { BookOpen, Download, Globe2, Home, Sparkles } from "lucide-react";
import type { ChapterLiveHeat, DeepResearchStructured } from "@/lib/types";
import { DOMAIN_META } from "@/lib/ui-constants";

interface DeepResearchReportTabProps {
  structured: DeepResearchStructured;
  markdown: string;
  chapterLiveHeat: ChapterLiveHeat[];
}

function renderMarkdownBlocks(markdown: string) {
  const lines = markdown.split(/\r?\n/);
  const blocks: Array<{ type: "h1" | "h2" | "h3" | "blockquote" | "ul" | "ol" | "hr" | "p"; content: string | string[] }> = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trimEnd();
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith("---")) {
      blocks.push({ type: "hr", content: "" });
      i++;
      continue;
    }
    if (line.startsWith("# ")) {
      blocks.push({ type: "h1", content: line.slice(2).trim() });
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push({ type: "h2", content: line.slice(3).trim() });
      i++;
      continue;
    }
    if (line.startsWith("### ")) {
      blocks.push({ type: "h3", content: line.slice(4).trim() });
      i++;
      continue;
    }
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push({ type: "blockquote", content: quoteLines.join(" ") });
      continue;
    }
    if (/^[-*]\s+/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", content: items });
      continue;
    }
    if (/^\d+\.\s+/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", content: items });
      continue;
    }

    const pLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith(">") &&
      !lines[i].startsWith("---") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      pLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "p", content: pLines.join(" ") });
  }

  return blocks;
}

function formatInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-slate-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function DeepResearchReportTab({
  structured,
  markdown,
  chapterLiveHeat,
}: DeepResearchReportTabProps) {
  const [benchmarkFilter, setBenchmarkFilter] = useState<"all" | "domestic" | "overseas">("all");
  const blocks = useMemo(() => renderMarkdownBlocks(markdown), [markdown]);

  const filteredBenchmarks = structured.benchmarks.filter(
    (b) => benchmarkFilter === "all" || b.region === benchmarkFilter,
  );

  return (
    <div className="space-y-6">
      {/* 1. Verified 2025-2026 Official Headline Stats */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Gemini Deep Research 핵심 근거 통계 (2024~2026)
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {structured.meta.methodology}
            </p>
          </div>
          <a
            href="/api/report?format=md"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            딥리서치 원문 (.md)
          </a>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {structured.headlineStats.map((st) => {
            const meta = DOMAIN_META[st.domain];
            return (
              <div
                key={st.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}>
                    {meta.shortLabel}
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">{st.source}</span>
                </div>
                <div className="mt-2 text-xs font-semibold text-slate-600 dark:text-slate-400">{st.label}</div>
                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">{st.value}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{st.detail}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Domestic & Overseas Benchmark Models */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              국내 민간 혁신 & 해외 원스톱 해결 벤치마크 ({filteredBenchmarks.length}선)
            </h3>
          </div>
          <div className="flex gap-1.5">
            {(
              [
                { id: "all", label: "전체 10선" },
                { id: "domestic", label: "국내 사례 5선" },
                { id: "overseas", label: "해외 사례 5선" },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setBenchmarkFilter(btn.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  benchmarkFilter === btn.id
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
          {filteredBenchmarks.map((bm) => (
            <div
              key={bm.id}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {bm.region === "overseas" ? <Globe2 className="h-3 w-3" /> : <Home className="h-3 w-3" />}
                  {bm.countryOrOrg}
                </span>
                {bm.domains.map((d) => (
                  <span
                    key={d}
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${DOMAIN_META[d].badgeClass}`}
                  >
                    {DOMAIN_META[d].shortLabel}
                  </span>
                ))}
              </div>
              <h4 className="mt-2 text-sm font-bold text-slate-900 dark:text-slate-100">{bm.name}</h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{bm.mechanism}</p>
              <div className="mt-2 rounded-lg bg-indigo-50/70 px-3 py-2 text-xs text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200">
                <span className="font-bold">한국 적용 시사점: </span>
                {bm.koreaAdaptation}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Chapter Live Heat TOC + Full Deep Research Markdown Reader */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-slate-700 dark:text-slate-300" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              리포트 목차 × 실시간 연동 히트
            </h3>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            각 장이 오늘 실시간 수집된 청년 시그널 몇 건과 직접 연결되는지 표시합니다.
          </p>
          <div className="mt-3 space-y-2">
            {chapterLiveHeat.map((ch) => {
              const heatBadge =
                ch.heatLevel === "hot"
                  ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/80"
                  : ch.heatLevel === "active"
                    ? "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/80"
                    : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
              return (
                <div
                  key={ch.id}
                  className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-slate-100">제{ch.number}장</span>
                    <span className={`tabular-nums rounded border px-1.5 py-0.5 text-[10px] font-bold ${heatBadge}`}>
                      실시간 {ch.liveMatchedCount}건 연동
                    </span>
                  </div>
                  <div className="mt-1 font-medium text-slate-800 dark:text-slate-300">{ch.title}</div>
                </div>
              );
            })}
          </div>
        </aside>

        <article className="report-prose rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
          {blocks.map((block, idx) => {
            if (block.type === "hr") return <hr key={idx} className="my-5 border-slate-200 dark:border-slate-800" />;
            if (block.type === "h1") return <h1 key={idx}>{formatInlineBold(block.content as string)}</h1>;
            if (block.type === "h2") return <h2 key={idx}>{formatInlineBold(block.content as string)}</h2>;
            if (block.type === "h3") return <h3 key={idx}>{formatInlineBold(block.content as string)}</h3>;
            if (block.type === "blockquote") {
              return <blockquote key={idx}>{formatInlineBold(block.content as string)}</blockquote>;
            }
            if (block.type === "ul") {
              return (
                <ul key={idx}>
                  {(block.content as string[]).map((item, k) => (
                    <li key={k}>{formatInlineBold(item)}</li>
                  ))}
                </ul>
              );
            }
            if (block.type === "ol") {
              return (
                <ol key={idx}>
                  {(block.content as string[]).map((item, k) => (
                    <li key={k}>{formatInlineBold(item)}</li>
                  ))}
                </ol>
              );
            }
            return <p key={idx}>{formatInlineBold(block.content as string)}</p>;
          })}
        </article>
      </div>
    </div>
  );
}
