import { DEEP_RESEARCH_STRUCTURED } from "@/data/report-loader";
import { PAIN_POINT_BY_ID, PAIN_POINT_TAXONOMY } from "@/data/pain-point-taxonomy";
import type {
  AnalyzedSignal,
  DomainKey,
  PainPointAggregate,
  PolycrisisEdgeStat,
  RawSignal,
  SentimentLevel,
  SignalsSummary,
} from "@/lib/types";

const URGENCY_CUE_WORDS = [
  "사기",
  "위기",
  "폭등",
  "단념",
  "포기",
  "고립",
  "은둔",
  "번아웃",
  "증발",
  "사각지대",
  "탈락",
  "절벽",
  "최악",
  "급증",
  "경매",
  "미반환",
  "우울",
  "꼼수",
  "부담",
  "눈물",
  "불안",
  "벼랑",
];

const SOLUTION_CUE_WORDS = [
  "지원",
  "확대",
  "개선",
  "신설",
  "해법",
  "대책",
  "안심",
  "바우처",
  "상시화",
  "센터",
  "돌봄",
  "도약",
];

const DOMAIN_BASE_CUES: Record<DomainKey, string[]> = {
  employment: ["구직", "취업", "취준", "채용", "일자리", "쉬었음", "퇴사", "직장", "근로", "임금", "실업", "중소기업"],
  housing: ["월세", "전세", "주거", "관리비", "보증금", "원룸", "자취", "집값", "임대", "부동산", "청년주택"],
  isolation: ["고립", "은둔", "외로움", "우울", "불안", "번아웃", "마음건강", "심리", "1인가구", "대화", "고독"],
};

const FEED_CATEGORY_DEFAULT_DOMAIN: Record<RawSignal["feedCategory"], DomainKey> = {
  employment: "employment",
  housing: "housing",
  isolation: "isolation",
  living: "housing",
  policy: "employment",
  mental: "isolation",
};

export interface TextEvaluation {
  domainScores: Record<DomainKey, number>;
  primaryDomain: DomainKey;
  matchedPainPointIds: string[];
  matchedPainPointLabels: string[];
  matchedKeywords: string[];
  matchedSolutionIds: string[];
  matchedTermsByPainPoint: Record<string, string[]>;
  isPolycrisis: boolean;
  urgencyScore: number;
  sentiment: SentimentLevel;
}

export function evaluateYouthText(
  text: string,
  fallbackDomain: DomainKey = "employment",
): TextEvaluation {
  const normalized = text.toLowerCase();
  const domainScores: Record<DomainKey, number> = {
    employment: 0,
    housing: 0,
    isolation: 0,
  };

  // Base domain keyword detection
  (Object.keys(DOMAIN_BASE_CUES) as DomainKey[]).forEach((domain) => {
    for (const cue of DOMAIN_BASE_CUES[domain]) {
      if (normalized.includes(cue.toLowerCase())) {
        domainScores[domain] += 8;
      }
    }
  });

  const matchedPainPoints: Array<{ id: string; score: number; terms: string[] }> = [];
  const matchedKeywordsSet = new Set<string>();
  const matchedSolutionIdsSet = new Set<string>();
  const matchedTermsByPainPoint: Record<string, string[]> = {};

  for (const pp of PAIN_POINT_TAXONOMY) {
    const hitTerms: string[] = [];
    let score = 0;

    for (const kw of pp.keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        hitTerms.push(kw);
        matchedKeywordsSet.add(kw);
        score += 14 * pp.severityWeight;
      }
    }

    for (const phrase of pp.triggerPhrases) {
      if (normalized.includes(phrase.toLowerCase())) {
        hitTerms.push(phrase);
        score += 24 * pp.severityWeight;
      }
    }

    if (hitTerms.length > 0) {
      matchedPainPoints.push({ id: pp.id, score, terms: Array.from(new Set(hitTerms)) });
      matchedTermsByPainPoint[pp.id] = Array.from(new Set(hitTerms));
      domainScores[pp.domain] += Math.round(score);
      pp.relatedSolutionIds.forEach((sid) => matchedSolutionIdsSet.add(sid));
    }
  }

  matchedPainPoints.sort((a, b) => b.score - a.score);

  const activeDomains = (Object.keys(domainScores) as DomainKey[]).filter((d) => domainScores[d] >= 12);
  const isPolycrisis = activeDomains.length >= 2;

  let primaryDomain: DomainKey = fallbackDomain;
  let maxScore = -1;
  (Object.keys(domainScores) as DomainKey[]).forEach((d) => {
    if (domainScores[d] > maxScore) {
      maxScore = domainScores[d];
      primaryDomain = d;
    }
  });
  if (maxScore <= 0) {
    primaryDomain = fallbackDomain;
    domainScores[fallbackDomain] = 15;
  }

  // Normalize domain scores onto a 0-100 scale relative to maximum realistic match
  const normalizedDomainScores: Record<DomainKey, number> = {
    employment: Math.min(100, Math.round(domainScores.employment)),
    housing: Math.min(100, Math.round(domainScores.housing)),
    isolation: Math.min(100, Math.round(domainScores.isolation)),
  };

  let urgencyCueHits = 0;
  for (const cue of URGENCY_CUE_WORDS) {
    if (normalized.includes(cue.toLowerCase())) urgencyCueHits++;
  }

  let solutionCueHits = 0;
  for (const cue of SOLUTION_CUE_WORDS) {
    if (normalized.includes(cue.toLowerCase())) solutionCueHits++;
  }

  const topPainWeight = matchedPainPoints[0]?.score ?? 12;
  const rawUrgency =
    26 +
    Math.min(34, Math.round(topPainWeight * 0.55)) +
    Math.min(20, urgencyCueHits * 7) +
    (isPolycrisis ? 14 : 0) +
    Math.min(10, matchedPainPoints.length * 3) -
    Math.min(10, solutionCueHits * 3);

  const urgencyScore = Math.max(18, Math.min(98, rawUrgency));

  let sentiment: SentimentLevel = "neutral";
  if (urgencyScore >= 70 || urgencyCueHits >= 2) {
    sentiment = "crisis";
  } else if (solutionCueHits >= 2 && urgencyCueHits === 0) {
    sentiment = "solution";
  } else if (urgencyCueHits >= 1 || matchedPainPoints.length >= 1) {
    sentiment = "negative";
  }

  const topIds = matchedPainPoints.slice(0, 5).map((m) => m.id);

  return {
    domainScores: normalizedDomainScores,
    primaryDomain,
    matchedPainPointIds: topIds,
    matchedPainPointLabels: topIds.map((id) => PAIN_POINT_BY_ID[id]?.shortLabel || id),
    matchedKeywords: Array.from(matchedKeywordsSet).slice(0, 8),
    matchedSolutionIds: Array.from(matchedSolutionIdsSet),
    matchedTermsByPainPoint,
    isPolycrisis,
    urgencyScore,
    sentiment,
  };
}

export function analyzeSignals(rawSignals: RawSignal[]): AnalyzedSignal[] {
  return rawSignals.map((raw) => {
    const combinedText = `${raw.title} ${raw.snippet}`;
    const evaluation = evaluateYouthText(combinedText, FEED_CATEGORY_DEFAULT_DOMAIN[raw.feedCategory]);
    return {
      ...raw,
      primaryDomain: evaluation.primaryDomain,
      domainScores: evaluation.domainScores,
      matchedPainPointIds: evaluation.matchedPainPointIds,
      matchedPainPointLabels: evaluation.matchedPainPointLabels,
      matchedKeywords: evaluation.matchedKeywords,
      matchedSolutionIds: evaluation.matchedSolutionIds,
      isPolycrisis: evaluation.isPolycrisis,
      urgencyScore: evaluation.urgencyScore,
      sentiment: evaluation.sentiment,
    };
  });
}

function buildEdgeStat(
  id: string,
  from: DomainKey,
  to: DomainKey,
  pairLabel: string,
  signals: AnalyzedSignal[],
): PolycrisisEdgeStat {
  const matching = signals.filter(
    (s) => s.domainScores[from] >= 12 && s.domainScores[to] >= 12,
  );
  const avgUrgency = matching.length
    ? Math.round(matching.reduce((acc, s) => acc + s.urgencyScore, 0) / matching.length)
    : 0;

  const loop = DEEP_RESEARCH_STRUCTURED.polycrisisLoops.find(
    (l) => (l.from === from && l.to === to) || (l.from === to && l.to === from),
  );

  return {
    id,
    pairLabel,
    from,
    to,
    coOccurrenceCount: matching.length,
    avgUrgency,
    title: loop?.title || pairLabel,
    mechanism: loop?.mechanism || "",
    evidenceStat: loop?.evidenceStat || "",
    breakPointSolutionId: loop?.breakPointSolutionId || "sol-h1-bridge-matcher",
  };
}

export function aggregateSignals(signals: AnalyzedSignal[]): SignalsSummary {
  const totalSignals = signals.length || 1;
  const polycrisisCount = signals.filter((s) => s.isPolycrisis).length;
  const avgUrgency = Math.round(
    signals.reduce((acc, s) => acc + s.urgencyScore, 0) / totalSignals,
  );

  const polycrisisRate = polycrisisCount / totalSignals;
  const polycrisisIndex = Math.min(
    99,
    Math.round(avgUrgency * 0.68 + polycrisisRate * 48),
  );

  const polycrisisLevel: SignalsSummary["polycrisisLevel"] =
    polycrisisIndex >= 72
      ? "매우 높음"
      : polycrisisIndex >= 55
        ? "높음"
        : polycrisisIndex >= 38
          ? "보통"
          : "안정";

  const domainBuckets: Record<DomainKey, AnalyzedSignal[]> = {
    employment: [],
    housing: [],
    isolation: [],
  };
  const keywordCounts = new Map<string, { count: number; domain: DomainKey }>();
  const ppStats = new Map<string, { count: number; urgencySum: number; keywords: Set<string> }>();

  for (const s of signals) {
    domainBuckets[s.primaryDomain].push(s);

    for (const kw of s.matchedKeywords) {
      const existing = keywordCounts.get(kw);
      if (existing) {
        existing.count++;
      } else {
        keywordCounts.set(kw, { count: 1, domain: s.primaryDomain });
      }
    }

    for (const ppId of s.matchedPainPointIds) {
      const entry = ppStats.get(ppId) || { count: 0, urgencySum: 0, keywords: new Set<string>() };
      entry.count++;
      entry.urgencySum += s.urgencyScore;
      s.matchedKeywords.slice(0, 3).forEach((k) => entry.keywords.add(k));
      ppStats.set(ppId, entry);
    }
  }

  const buildDomainSummary = (domain: DomainKey) => {
    const list = domainBuckets[domain];
    const dKw = new Map<string, number>();
    list.forEach((item) =>
      item.matchedKeywords.forEach((k) => dKw.set(k, (dKw.get(k) || 0) + 1)),
    );
    const topKeywords = [...dKw.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([k]) => k);

    return {
      count: list.length,
      sharePercent: Math.round((list.length / totalSignals) * 100),
      avgUrgency: list.length
        ? Math.round(list.reduce((a, b) => a + b.urgencyScore, 0) / list.length)
        : 0,
      topKeywords,
    };
  };

  const topPainPoints: PainPointAggregate[] = PAIN_POINT_TAXONOMY.map((pp) => {
    const stat = ppStats.get(pp.id);
    const count = stat?.count || 0;
    const avg = count ? Math.round(stat!.urgencySum / count) : 0;
    const compositeScore = Math.round(count * avg * pp.severityWeight);
    return {
      id: pp.id,
      domain: pp.domain,
      name: pp.name,
      shortLabel: pp.shortLabel,
      description: pp.description,
      count,
      avgUrgency: avg,
      compositeScore,
      sampleKeywords: stat ? Array.from(stat.keywords).slice(0, 4) : pp.keywords.slice(0, 3),
      relatedSolutionIds: pp.relatedSolutionIds,
      relatedProgramIds: pp.relatedProgramIds,
    };
  })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.compositeScore - a.compositeScore);

  const polycrisisEdges: PolycrisisEdgeStat[] = [
    buildEdgeStat("edge-emp-hou", "employment", "housing", "구직 ↔ 주거", signals),
    buildEdgeStat("edge-hou-iso", "housing", "isolation", "주거 ↔ 고립", signals),
    buildEdgeStat("edge-emp-iso", "employment", "isolation", "구직 ↔ 고립", signals),
  ];

  const trendingKeywords = [...keywordCounts.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 14)
    .map(([keyword, info]) => ({ keyword, count: info.count, domain: info.domain }));

  return {
    polycrisisIndex,
    polycrisisLevel,
    totalSignals: signals.length,
    polycrisisCount,
    avgUrgency,
    domainStats: {
      employment: buildDomainSummary("employment"),
      housing: buildDomainSummary("housing"),
      isolation: buildDomainSummary("isolation"),
    },
    topPainPoints,
    polycrisisEdges,
    trendingKeywords,
  };
}
