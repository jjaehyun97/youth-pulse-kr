import { PAIN_POINT_BY_ID } from "@/data/pain-point-taxonomy";
import { DEEP_RESEARCH_STRUCTURED, getDeepResearchMarkdown } from "@/data/report-loader";
import { evaluateYouthText } from "@/lib/pain-point-engine";
import type {
  AnalyzedSignal,
  ChapterLiveHeat,
  CrossAnalysisResult,
  DomainKey,
  PolicyGapAlert,
  RankedSolution,
  SignalsApiResponse,
  SignalsSummary,
  SupportProgram,
  VoiceAnalysisRequest,
  VoiceAnalysisResponse,
} from "@/lib/types";

const DOMAIN_LABEL_KO: Record<DomainKey, string> = {
  employment: "구직·일자리",
  housing: "주거·생활비",
  isolation: "고립·마음건강",
};

const PROGRAM_BY_ID: Record<string, SupportProgram> = Object.fromEntries(
  DEEP_RESEARCH_STRUCTURED.supportPrograms.map((p) => [p.id, p]),
);

export function buildCrossAnalysis(
  signals: AnalyzedSignal[],
  summary: SignalsSummary,
): CrossAnalysisResult {
  const ppCountMap = new Map<string, number>();
  summary.topPainPoints.forEach((pp) => ppCountMap.set(pp.id, pp.count));

  // 1. Map live signal volume onto the 8 Deep Research chapters
  const chapterLiveHeat: ChapterLiveHeat[] = DEEP_RESEARCH_STRUCTURED.chapters.map((ch) => {
    const matchedIds = new Set(ch.relatedPainPointIds);
    const liveMatchedCount = signals.filter((s) =>
      s.matchedPainPointIds.some((id) => matchedIds.has(id)),
    ).length;

    const heatLevel: ChapterLiveHeat["heatLevel"] =
      liveMatchedCount >= 12 ? "hot" : liveMatchedCount >= 5 ? "active" : "steady";

    return {
      id: ch.id,
      number: ch.number,
      title: ch.title,
      domain: ch.domain,
      summary: ch.summary,
      liveMatchedCount,
      heatLevel,
    };
  });

  // 2. Activate and rank Policy Gap Alerts using live headlines as evidence
  const policyGapAlerts: PolicyGapAlert[] = DEEP_RESEARCH_STRUCTURED.policyGaps
    .map((gap) => {
      const triggerSet = new Set(gap.triggerPainPointIds);
      const matchingSignals = signals.filter((s) =>
        s.matchedPainPointIds.some((id) => triggerSet.has(id)),
      );
      const liveHitCount = matchingSignals.length;
      const severityLevel: PolicyGapAlert["severityLevel"] =
        liveHitCount >= 10 ? "critical" : liveHitCount >= 4 ? "elevated" : "watch";

      const evidenceHeadlines = matchingSignals
        .sort((a, b) => b.urgencyScore - a.urgencyScore)
        .slice(0, 2)
        .map((s) => ({ title: s.title, source: s.source, link: s.link }));

      return {
        id: gap.id,
        domain: gap.domain,
        title: gap.title,
        realityVsPolicy: gap.realityVsPolicy,
        affectedGroup: gap.affectedGroup,
        fixSummary: gap.fixSummary,
        liveHitCount,
        severityLevel,
        evidenceHeadlines,
      };
    })
    .sort((a, b) => b.liveHitCount - a.liveHitCount);

  // 3. Dynamically score and rank all 9 Deep Research 3-Horizon solutions
  const rankedSolutions: RankedSolution[] = DEEP_RESEARCH_STRUCTURED.solutions
    .map((sol) => {
      const targetSet = new Set(sol.targetPainPointIds);
      const matchingSignals = signals.filter((s) =>
        s.matchedPainPointIds.some((id) => targetSet.has(id)),
      );

      let ppDemand = 0;
      const matchedLabels: string[] = [];
      const programSet = new Set<string>();

      for (const ppId of sol.targetPainPointIds) {
        const count = ppCountMap.get(ppId) || 0;
        const ppDef = PAIN_POINT_BY_ID[ppId];
        if (count > 0 && ppDef) {
          ppDemand += count * ppDef.severityWeight * 10;
          matchedLabels.push(`${ppDef.shortLabel}(${count})`);
          ppDef.relatedProgramIds.forEach((pid) => programSet.add(pid));
        }
      }

      const avgMatchUrgency = matchingSignals.length
        ? matchingSignals.reduce((a, b) => a + b.urgencyScore, 0) / matchingSignals.length
        : 40;

      const horizonBoost = sol.horizon === "H1" ? 14 : sol.horizon === "H2" ? 8 : 3;
      const demandScore = Math.min(
        99,
        Math.round(horizonBoost + Math.min(45, ppDemand * 0.45) + avgMatchUrgency * 0.4),
      );

      const matchedPrograms = Array.from(programSet)
        .map((pid) => PROGRAM_BY_ID[pid])
        .filter(Boolean)
        .slice(0, 3);

      return {
        id: sol.id,
        horizon: sol.horizon,
        horizonLabel: sol.horizonLabel,
        title: sol.title,
        domains: sol.domains,
        description: sol.description,
        mvpFeatureSpec: sol.mvpFeatureSpec,
        expectedImpact: sol.expectedImpact,
        benchmarkRefs: sol.benchmarkRefs,
        actionablePolicies: sol.actionablePolicies,
        demandScore,
        liveMatchedSignalCount: matchingSignals.length,
        matchedPainPointLabels: matchedLabels.slice(0, 4),
        matchedPrograms,
      };
    })
    .sort((a, b) => b.demandScore - a.demandScore);

  // 4. Synthesize executive integrated briefing
  const topPP = summary.topPainPoints[0];
  const secondPP = summary.topPainPoints[1];
  const topEdge = [...summary.polycrisisEdges].sort(
    (a, b) => b.coOccurrenceCount - a.coOccurrenceCount,
  )[0];
  const topSolution = rankedSolutions[0];
  const topGap = policyGapAlerts[0];

  const dominantDomain = (Object.keys(summary.domainStats) as DomainKey[]).sort(
    (a, b) => summary.domainStats[b].count - summary.domainStats[a].count,
  )[0];

  const headline = topPP
    ? `실시간 핵심 경보: ‘${topPP.shortLabel}’(${topPP.count}건) — ${DOMAIN_LABEL_KO[dominantDomain]} 중심 복합위기 지수 ${summary.polycrisisIndex}/100`
    : `실시간 청년 복합위기 지수 ${summary.polycrisisIndex}/100`;

  const executiveSummary =
    `실시간 수집된 ${summary.totalSignals}건의 청년 이슈 중 ${summary.polycrisisCount}건(${Math.round((summary.polycrisisCount / Math.max(1, summary.totalSignals)) * 100)}%)이 2개 이상 영역이 겹친 복합위기(Polycrisis)로 분류되었습니다. ` +
    (topPP
      ? `현재 가장 많이 포착된 실생활 고통은 ‘${topPP.name}’(${topPP.count}건)` +
        (secondPP ? ` 및 ‘${secondPP.shortLabel}’(${secondPP.count}건)` : "") +
        `이며, `
      : "") +
    `Gemini 딥리서치 기준 ‘쉬었음’ 청년 59.9만 명(80%+ 기취업 이탈자)·청년 자가점유율 15%·고립은둔 청년 54만 명(AI 의존 72.3%) 구조와 맞물려 즉시 개입이 필요한 상태입니다.`;

  const polycrisisDiagnosis = topEdge
    ? `현재 가장 활발한 복합위기 전이 고리는 [${topEdge.pairLabel}](동시 발현 ${topEdge.coOccurrenceCount}건, 평균 긴급도 ${topEdge.avgUrgency})입니다. ${topEdge.mechanism}`
    : "구직·주거·고립 간 다중 압박이 동시 관측되고 있습니다.";

  const topUrgentActions = [
    topGap
      ? `[사각지대 긴급 보완] ${topGap.title} (실시간 관련 시그널 ${topGap.liveHitCount}건) → ${topGap.fixSummary}`
      : "원가구 기준 및 신청주의 장벽 완화",
    topSolution
      ? `[최우선 프로젝트·서비스] ${topSolution.title} (수요지수 ${topSolution.demandScore}점) → ${topSolution.mvpFeatureSpec}`
      : "비대면 복합위기 진단·정책 매칭 가동",
    rankedSolutions[1]
      ? `[병행 처방] ${rankedSolutions[1].title} (${rankedSolutions[1].actionablePolicies.join(" · ")})`
      : "청년미래센터·청년월세지원·국민취업지원제도 연계",
  ];

  return {
    integratedBriefing: {
      headline,
      executiveSummary,
      topUrgentActions,
      polycrisisDiagnosis,
    },
    chapterLiveHeat,
    policyGapAlerts,
    rankedSolutions,
  };
}

export function analyzeYouthVoiceText(req: VoiceAnalysisRequest): VoiceAnalysisResponse {
  const contextParts = [
    req.text,
    req.ageGroup ? `연령대:${req.ageGroup}` : "",
    req.housingType ? `주거:${req.housingType}` : "",
    req.employmentStatus ? `상태:${req.employmentStatus}` : "",
  ].filter(Boolean);

  const combined = contextParts.join(" ");
  const evalResult = evaluateYouthText(combined, "employment");

  const matchedPainPoints = evalResult.matchedPainPointIds
    .map((id) => {
      const def = PAIN_POINT_BY_ID[id];
      if (!def) return null;
      return {
        id: def.id,
        domain: def.domain,
        name: def.name,
        description: def.description,
        matchedTerms: evalResult.matchedTermsByPainPoint[id] || [],
      };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);

  // Polycrisis pathways active for this text
  const activeDomains = (Object.keys(evalResult.domainScores) as DomainKey[]).filter(
    (d) => evalResult.domainScores[d] >= 12,
  );
  const polycrisisPathways = DEEP_RESEARCH_STRUCTURED.polycrisisLoops
    .filter((l) => activeDomains.includes(l.from) && activeDomains.includes(l.to))
    .slice(0, 3)
    .map((l) => ({
      title: l.title,
      mechanism: l.mechanism,
      evidenceStat: l.evidenceStat,
    }));

  const ppIdSet = new Set(evalResult.matchedPainPointIds);

  // Policy gap warnings
  const policyGapWarnings = DEEP_RESEARCH_STRUCTURED.policyGaps
    .filter((g) => g.triggerPainPointIds.some((id) => ppIdSet.has(id)))
    .slice(0, 3)
    .map((g) => ({
      id: g.id,
      title: g.title,
      realityVsPolicy: g.realityVsPolicy,
      fixSummary: g.fixSummary,
    }));

  // Matched deep research chapters
  const matchedChapters = DEEP_RESEARCH_STRUCTURED.chapters
    .filter(
      (c) =>
        c.relatedPainPointIds.some((id) => ppIdSet.has(id)) ||
        c.domain === evalResult.primaryDomain,
    )
    .slice(0, 3)
    .map((c) => ({
      id: c.id,
      number: c.number,
      title: c.title,
      summary: c.summary,
      keyFindings: c.keyFindings,
    }));

  // Recommended support programs scored by overlap
  const recommendedPrograms = DEEP_RESEARCH_STRUCTURED.supportPrograms
    .map((prog) => {
      const overlap = prog.targetPainPointIds.filter((id) => ppIdSet.has(id)).length;
      const domainBoost = prog.domain === evalResult.primaryDomain ? 1 : 0;
      return { prog, score: overlap * 3 + domainBoost };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((item) => item.prog);

  // Recommended 3-Horizon solutions
  const recommendedSolutions = DEEP_RESEARCH_STRUCTURED.solutions
    .map((sol) => {
      const overlap = sol.targetPainPointIds.filter((id) => ppIdSet.has(id)).length;
      const domainOverlap = sol.domains.filter((d) => activeDomains.includes(d)).length;
      const h1Boost = sol.horizon === "H1" ? 1 : 0;
      return { sol, score: overlap * 4 + domainOverlap * 2 + h1Boost };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ sol }) => ({
      id: sol.id,
      horizon: sol.horizon,
      horizonLabel: sol.horizonLabel,
      title: sol.title,
      description: sol.description,
      mvpFeatureSpec: sol.mvpFeatureSpec,
      expectedImpact: sol.expectedImpact,
    }));

  const ppSummaryNames = matchedPainPoints.map((p) => p.name).join(", ");
  const integratedSummary =
    `입력하신 상황은 [${DOMAIN_LABEL_KO[evalResult.primaryDomain]}] 영역 비중이 가장 높으며` +
    (evalResult.isPolycrisis
      ? ` ${activeDomains.map((d) => DOMAIN_LABEL_KO[d]).join(" × ")} 영역이 동시에 맞물린 복합위기(긴급도 ${evalResult.urgencyScore}/100)로 진단되었습니다. `
      : ` 긴급도 ${evalResult.urgencyScore}/100 수준으로 진단되었습니다. `) +
    (ppSummaryNames ? `감지된 핵심 Pain Point는 ${ppSummaryNames}이며, ` : "") +
    (recommendedPrograms[0]
      ? `우선 [${recommendedPrograms[0].name}] 및 [${recommendedSolutions[0]?.title || "맞춤 브릿지 솔루션"}] 연계를 권장합니다.`
      : "딥리서치 기반 통합 지원 창구 연계를 권장합니다.");

  return {
    analyzedAt: new Date().toISOString(),
    engineMode: "deep-research-ontology",
    primaryDomain: evalResult.primaryDomain,
    domainScores: evalResult.domainScores,
    urgencyScore: evalResult.urgencyScore,
    isPolycrisis: evalResult.isPolycrisis,
    polycrisisPathways,
    matchedPainPoints,
    policyGapWarnings,
    matchedChapters,
    recommendedPrograms,
    recommendedSolutions,
    integratedSummary,
    geminiSynthesis: null,
  };
}

export function generateUnifiedMarkdownReport(data: SignalsApiResponse): string {
  const { summary, crossAnalysis, collectedAt, sourceMode } = data;
  const baseReport = getDeepResearchMarkdown();

  const liveSection = [
    `# Youth Pulse KR · 실시간 분석 × Gemini 딥리서치 통합 리포트`,
    ``,
    `- **생성 시각**: ${collectedAt}`,
    `- **실시간 수집 상태**: ${sourceMode.toUpperCase()} (수집 시그널 ${summary.totalSignals}건 · 복합위기 동시발현 ${summary.polycrisisCount}건)`,
    `- **실시간 복합위기 지수**: **${summary.polycrisisIndex}/100 (${summary.polycrisisLevel})**`,
    `- **브리핑 요약**: ${crossAnalysis.integratedBriefing.executiveSummary}`,
    ``,
    `## 1. 실시간 급상승 청년 Pain Point Top 10`,
    ...summary.topPainPoints
      .slice(0, 10)
      .map(
        (pp, i) =>
          `${i + 1}. **[${DOMAIN_LABEL_KO[pp.domain]}] ${pp.name}** — 포착 ${pp.count}건 · 평균 긴급도 ${pp.avgUrgency} · 키워드: ${pp.sampleKeywords.join(", ")}`,
      ),
    ``,
    `## 2. 실시간 정책 사각지대 경보`,
    ...crossAnalysis.policyGapAlerts
      .slice(0, 4)
      .map(
        (gap) =>
          `- **${gap.title}** (실시간 ${gap.liveHitCount}건)  \n  - 현황: ${gap.realityVsPolicy}  \n  - 처방: ${gap.fixSummary}`,
      ),
    ``,
    `## 3. 실시간 수요 기반 3-Horizon 최우선 해결책 Top 5`,
    ...crossAnalysis.rankedSolutions
      .slice(0, 5)
      .map(
        (sol, i) =>
          `${i + 1}. **[${sol.horizon}] ${sol.title}** (수요지수 ${sol.demandScore}점 · 실시간 매칭 ${sol.liveMatchedSignalCount}건)  \n   - 구현 스펙: ${sol.mvpFeatureSpec}  \n   - 기대 효과: ${sol.expectedImpact}`,
      ),
    ``,
    `---`,
    ``,
  ].join("\n");

  return `${liveSection}${baseReport}`;
}
