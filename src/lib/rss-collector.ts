import { FALLBACK_SIGNALS } from "@/data/fallback-signals";
import type { FeedHealth, RawSignal, SourceMode } from "@/lib/types";

interface FeedDefinition {
  id: string;
  label: string;
  query: string;
  category: RawSignal["feedCategory"];
}

const RSS_FEEDS: FeedDefinition[] = [
  {
    id: "feed-employment",
    label: "구직·쉬었음·중고신입",
    query: '("쉬었음" 청년 OR 청년 구직 OR 취준생 OR 중고신입 OR 청년 취업난) when:30d',
    category: "employment",
  },
  {
    id: "feed-housing",
    label: "월세·전세사기·관리비",
    query: "(청년 월세 OR 전세사기 청년 OR 청년 주거비 OR 원룸 관리비) when:30d",
    category: "housing",
  },
  {
    id: "feed-isolation",
    label: "고립·은둔·번아웃·외로움",
    query: "(고립 청년 OR 은둔 청년 OR 청년미래센터 OR 청년 번아웃 OR 청년 외로움) when:45d",
    category: "isolation",
  },
  {
    id: "feed-living",
    label: "청년 1인가구·생활비 고민",
    query: "(청년 1인가구 OR 자취 월세 OR 청년 생활비 OR 청년 고민) when:30d",
    category: "living",
  },
  {
    id: "feed-policy",
    label: "청년정책·사각지대",
    query: "(온통청년 OR 청년월세지원 OR 국민취업지원제도 OR 청년성장프로젝트 OR 청년정책) when:30d",
    category: "policy",
  },
  {
    id: "feed-mental",
    label: "마음건강·자립·주거불안",
    query: "(청년 우울 OR 청년 마음건강 OR 청년 자립 OR 청년 주거불안) when:45d",
    category: "mental",
  },
];

function decodeEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const regex = new RegExp(`<${tag}(?:\\s+[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = block.match(regex);
  return match ? decodeEntities(match[1]) : "";
}

function splitPressFromTitle(rawTitle: string, explicitSource: string): { title: string; source: string } {
  const cleaned = rawTitle.trim();
  const dashIdx = cleaned.lastIndexOf(" - ");
  if (dashIdx > 8) {
    const candidateSource = cleaned.slice(dashIdx + 3).trim();
    const headline = cleaned.slice(0, dashIdx).trim();
    return {
      title: headline,
      source: explicitSource || candidateSource || "언론 보도",
    };
  }
  return {
    title: cleaned,
    source: explicitSource || "언론 보도",
  };
}

function parseGoogleNewsRss(xml: string, feed: FeedDefinition): RawSignal[] {
  const items: RawSignal[] = [];
  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/gi);

  let idx = 0;
  for (const m of itemMatches) {
    if (idx >= 22) break;
    const block = m[1];
    const rawTitle = extractTag(block, "title");
    const link = extractTag(block, "link");
    const pubDate = extractTag(block, "pubDate");
    const explicitSource = extractTag(block, "source");
    const rawDescription = extractTag(block, "description");

    if (!rawTitle || !link) continue;

    const { title, source } = splitPressFromTitle(rawTitle, explicitSource);
    const snippet =
      rawDescription && rawDescription !== rawTitle
        ? rawDescription.replace(title, "").trim() || rawDescription
        : `${source} 보도 · ${feed.label} 실시간 모니터링`;

    const parsedTime = Date.parse(pubDate);
    const isoDate = Number.isNaN(parsedTime) ? new Date().toISOString() : new Date(parsedTime).toISOString();

    items.push({
      id: `${feed.id}-${idx}-${Buffer.from(title).toString("base64").slice(0, 10)}`,
      title,
      snippet: snippet.slice(0, 260),
      link,
      source,
      publishedAt: isoDate,
      feedCategory: feed.category,
    });
    idx++;
  }

  return items;
}

function normalizeTitleFingerprint(title: string): string {
  return title
    .toLowerCase()
    .replace(/\[[^\]]*\]/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .slice(0, 40);
}

export interface CollectedSignalsBundle {
  collectedAt: string;
  sourceMode: SourceMode;
  feeds: FeedHealth[];
  signals: RawSignal[];
}

export async function collectLiveSignals(): Promise<CollectedSignalsBundle> {
  const collectedAt = new Date().toISOString();

  const results = await Promise.allSettled(
    RSS_FEEDS.map(async (feed) => {
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(feed.query)}&hl=ko&gl=KR&ceid=KR:ko`;
      const res = await fetch(url, {
        signal: AbortSignal.timeout(5500),
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; YouthPulseKR/1.0)",
          Accept: "application/rss+xml, application/xml, text/xml;q=0.9",
        },
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const xml = await res.text();
      return { feed, items: parseGoogleNewsRss(xml, feed) };
    }),
  );

  const feedsHealth: FeedHealth[] = [];
  const rawPool: RawSignal[] = [];
  let okCount = 0;

  results.forEach((result, i) => {
    const feed = RSS_FEEDS[i];
    if (result.status === "fulfilled") {
      okCount++;
      feedsHealth.push({
        id: feed.id,
        label: feed.label,
        status: "ok",
        itemCount: result.value.items.length,
      });
      rawPool.push(...result.value.items);
    } else {
      feedsHealth.push({
        id: feed.id,
        label: feed.label,
        status: "error",
        itemCount: 0,
        error: result.reason instanceof Error ? result.reason.message : "Fetch failed",
      });
    }
  });

  if (rawPool.length === 0) {
    return {
      collectedAt,
      sourceMode: "fallback",
      feeds: feedsHealth,
      signals: FALLBACK_SIGNALS,
    };
  }

  // Deduplicate and sort newest first
  const seen = new Set<string>();
  const deduped: RawSignal[] = [];

  rawPool.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  for (const item of rawPool) {
    const fp = normalizeTitleFingerprint(item.title);
    if (!fp || seen.has(fp)) continue;
    seen.add(fp);
    deduped.push(item);
    if (deduped.length >= 90) break;
  }

  const sourceMode: SourceMode = okCount === RSS_FEEDS.length ? "live" : "partial";

  return {
    collectedAt,
    sourceMode,
    feeds: feedsHealth,
    signals: deduped,
  };
}
