import type { DomainKey } from "@/lib/types";

export const DOMAIN_META: Record<
  DomainKey,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    barClass: string;
    borderClass: string;
    softBgClass: string;
    textClass: string;
  }
> = {
  employment: {
    label: "구직·일자리",
    shortLabel: "구직",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    barClass: "bg-indigo-600",
    borderClass: "border-indigo-200",
    softBgClass: "bg-indigo-50/70",
    textClass: "text-indigo-700",
  },
  housing: {
    label: "주거·생활비",
    shortLabel: "주거",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    barClass: "bg-amber-500",
    borderClass: "border-amber-200",
    softBgClass: "bg-amber-50/70",
    textClass: "text-amber-800",
  },
  isolation: {
    label: "고립·마음건강",
    shortLabel: "고립",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
    barClass: "bg-teal-600",
    borderClass: "border-teal-200",
    softBgClass: "bg-teal-50/70",
    textClass: "text-teal-800",
  },
};

export function formatKstDateTime(iso: string): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return iso;
  const kst = new Date(ts + 9 * 60 * 60 * 1000);
  const yyyy = kst.getUTCFullYear();
  const mm = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(kst.getUTCDate()).padStart(2, "0");
  const hh = String(kst.getUTCHours()).padStart(2, "0");
  const min = String(kst.getUTCMinutes()).padStart(2, "0");
  return `${yyyy}.${mm}.${dd} ${hh}:${min} KST`;
}

export function formatKstDateShort(iso: string): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return "";
  const kst = new Date(ts + 9 * 60 * 60 * 1000);
  const mm = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(kst.getUTCDate()).padStart(2, "0");
  const hh = String(kst.getUTCHours()).padStart(2, "0");
  const min = String(kst.getUTCMinutes()).padStart(2, "0");
  return `${mm}/${dd} ${hh}:${min}`;
}

export function getUrgencyBadge(score: number): { label: string; className: string } {
  if (score >= 72) {
    return { label: `긴급 ${score}`, className: "bg-rose-50 text-rose-700 border-rose-200" };
  }
  if (score >= 55) {
    return { label: `주의 ${score}`, className: "bg-amber-50 text-amber-800 border-amber-200" };
  }
  return { label: `관찰 ${score}`, className: "bg-slate-100 text-slate-700 border-slate-200" };
}
