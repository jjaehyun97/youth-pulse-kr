export type DomainKey = "employment" | "housing" | "isolation";

export type SentimentLevel = "crisis" | "negative" | "neutral" | "solution";

export type SourceMode = "live" | "partial" | "fallback";

export interface PainPointDefinition {
  id: string;
  domain: DomainKey;
  name: string;
  shortLabel: string;
  description: string;
  severityWeight: number;
  keywords: string[];
  triggerPhrases: string[];
  relatedSolutionIds: string[];
  relatedChapterIds: string[];
  relatedProgramIds: string[];
}

export interface RawSignal {
  id: string;
  title: string;
  snippet: string;
  link: string;
  source: string;
  publishedAt: string;
  feedCategory: DomainKey | "living" | "policy" | "mental";
}

export interface AnalyzedSignal extends RawSignal {
  primaryDomain: DomainKey;
  domainScores: Record<DomainKey, number>;
  matchedPainPointIds: string[];
  matchedPainPointLabels: string[];
  matchedKeywords: string[];
  matchedSolutionIds: string[];
  isPolycrisis: boolean;
  urgencyScore: number;
  sentiment: SentimentLevel;
}

export interface PainPointAggregate {
  id: string;
  domain: DomainKey;
  name: string;
  shortLabel: string;
  description: string;
  count: number;
  avgUrgency: number;
  compositeScore: number;
  sampleKeywords: string[];
  relatedSolutionIds: string[];
  relatedProgramIds: string[];
}

export interface PolycrisisEdgeStat {
  id: string;
  pairLabel: string;
  from: DomainKey;
  to: DomainKey;
  coOccurrenceCount: number;
  avgUrgency: number;
  title: string;
  mechanism: string;
  evidenceStat: string;
  breakPointSolutionId: string;
}

export interface FeedHealth {
  id: string;
  label: string;
  status: "ok" | "error";
  itemCount: number;
  error?: string;
}

export interface SignalsSummary {
  polycrisisIndex: number;
  polycrisisLevel: "매우 높음" | "높음" | "보통" | "안정";
  totalSignals: number;
  polycrisisCount: number;
  avgUrgency: number;
  domainStats: Record<
    DomainKey,
    {
      count: number;
      sharePercent: number;
      avgUrgency: number;
      topKeywords: string[];
    }
  >;
  topPainPoints: PainPointAggregate[];
  polycrisisEdges: PolycrisisEdgeStat[];
  trendingKeywords: Array<{ keyword: string; count: number; domain: DomainKey }>;
}

export interface ChapterLiveHeat {
  id: string;
  number: number;
  title: string;
  domain: DomainKey;
  summary: string;
  liveMatchedCount: number;
  heatLevel: "hot" | "active" | "steady";
}

export interface PolicyGapAlert {
  id: string;
  domain: DomainKey;
  title: string;
  realityVsPolicy: string;
  affectedGroup: string;
  fixSummary: string;
  liveHitCount: number;
  severityLevel: "critical" | "elevated" | "watch";
  evidenceHeadlines: Array<{ title: string; source: string; link: string }>;
}

export interface RankedSolution {
  id: string;
  horizon: "H1" | "H2" | "H3";
  horizonLabel: string;
  title: string;
  domains: DomainKey[];
  description: string;
  mvpFeatureSpec: string;
  expectedImpact: string;
  benchmarkRefs: string[];
  actionablePolicies: string[];
  demandScore: number;
  liveMatchedSignalCount: number;
  matchedPainPointLabels: string[];
  matchedPrograms: SupportProgram[];
}

export interface IntegratedBriefing {
  headline: string;
  executiveSummary: string;
  topUrgentActions: string[];
  polycrisisDiagnosis: string;
}

export interface CrossAnalysisResult {
  integratedBriefing: IntegratedBriefing;
  chapterLiveHeat: ChapterLiveHeat[];
  policyGapAlerts: PolicyGapAlert[];
  rankedSolutions: RankedSolution[];
}

export interface SignalsApiResponse {
  collectedAt: string;
  sourceMode: SourceMode;
  cached: boolean;
  feeds: FeedHealth[];
  summary: SignalsSummary;
  signals: AnalyzedSignal[];
  crossAnalysis: CrossAnalysisResult;
}

export interface HeadlineStat {
  id: string;
  domain: DomainKey;
  label: string;
  value: string;
  detail: string;
  source: string;
}

export interface DeepResearchChapter {
  id: string;
  number: number;
  title: string;
  domain: DomainKey;
  summary: string;
  keyFindings: string[];
  relatedPainPointIds: string[];
}

export interface PolycrisisLoop {
  id: string;
  from: DomainKey;
  to: DomainKey;
  title: string;
  mechanism: string;
  evidenceStat: string;
  breakPointSolutionId: string;
}

export interface PolicyGap {
  id: string;
  domain: DomainKey;
  title: string;
  realityVsPolicy: string;
  affectedGroup: string;
  triggerPainPointIds: string[];
  fixSummary: string;
}

export interface BenchmarkCase {
  id: string;
  region: "overseas" | "domestic";
  countryOrOrg: string;
  name: string;
  domains: DomainKey[];
  mechanism: string;
  koreaAdaptation: string;
}

export interface DeepResearchSolution {
  id: string;
  horizon: "H1" | "H2" | "H3";
  horizonLabel: string;
  title: string;
  domains: DomainKey[];
  targetPainPointIds: string[];
  targetPolicyGapIds: string[];
  description: string;
  mvpFeatureSpec: string;
  expectedImpact: string;
  benchmarkRefs: string[];
  actionablePolicies: string[];
}

export interface SupportProgram {
  id: string;
  name: string;
  agency: string;
  domain: DomainKey;
  benefit: string;
  eligibilityNote: string;
  blindSpotWarning: string;
  url: string;
  targetPainPointIds: string[];
}

export interface DeepResearchStructured {
  meta: {
    title: string;
    version: string;
    generatedAt: string;
    methodology: string;
    sourceInstitutions: string[];
  };
  headlineStats: HeadlineStat[];
  chapters: DeepResearchChapter[];
  polycrisisLoops: PolycrisisLoop[];
  policyGaps: PolicyGap[];
  benchmarks: BenchmarkCase[];
  solutions: DeepResearchSolution[];
  supportPrograms: SupportProgram[];
}

export interface VoiceAnalysisRequest {
  text: string;
  ageGroup?: string;
  housingType?: string;
  employmentStatus?: string;
}

export interface VoiceAnalysisResponse {
  analyzedAt: string;
  engineMode: "gemini-live+deep-research" | "deep-research-ontology";
  primaryDomain: DomainKey;
  domainScores: Record<DomainKey, number>;
  urgencyScore: number;
  isPolycrisis: boolean;
  polycrisisPathways: Array<{
    title: string;
    mechanism: string;
    evidenceStat: string;
  }>;
  matchedPainPoints: Array<{
    id: string;
    domain: DomainKey;
    name: string;
    description: string;
    matchedTerms: string[];
  }>;
  policyGapWarnings: Array<{
    id: string;
    title: string;
    realityVsPolicy: string;
    fixSummary: string;
  }>;
  matchedChapters: Array<{
    id: string;
    number: number;
    title: string;
    summary: string;
    keyFindings: string[];
  }>;
  recommendedPrograms: SupportProgram[];
  recommendedSolutions: Array<{
    id: string;
    horizon: "H1" | "H2" | "H3";
    horizonLabel: string;
    title: string;
    description: string;
    mvpFeatureSpec: string;
    expectedImpact: string;
  }>;
  integratedSummary: string;
  geminiSynthesis: string | null;
}
