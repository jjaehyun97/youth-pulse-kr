import { buildCrossAnalysis } from "@/lib/cross-analyzer";
import { aggregateSignals, analyzeSignals } from "@/lib/pain-point-engine";
import { collectLiveSignals } from "@/lib/rss-collector";
import type { SignalsApiResponse } from "@/lib/types";

const CACHE_TTL_MS = 3 * 60 * 1000;
let cachedBundle: { timestamp: number; payload: SignalsApiResponse } | null = null;

export async function getSignalsSnapshot(forceRefresh = false): Promise<SignalsApiResponse> {
  const now = Date.now();
  if (!forceRefresh && cachedBundle && now - cachedBundle.timestamp < CACHE_TTL_MS) {
    return { ...cachedBundle.payload, cached: true };
  }

  const collected = await collectLiveSignals();
  const analyzed = analyzeSignals(collected.signals);
  const summary = aggregateSignals(analyzed);
  const crossAnalysis = buildCrossAnalysis(analyzed, summary);

  const payload: SignalsApiResponse = {
    collectedAt: collected.collectedAt,
    sourceMode: collected.sourceMode,
    cached: false,
    feeds: collected.feeds,
    summary,
    signals: analyzed,
    crossAnalysis,
  };

  cachedBundle = { timestamp: now, payload };
  return payload;
}
