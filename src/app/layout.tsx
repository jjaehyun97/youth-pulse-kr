import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "청년 펄스 (Youth Pulse KR) — 실시간 청년 구직·주거·고립 Pain Point 분석기 × Gemini 딥리서치",
  description:
    "대한민국 청년의 구직·주거·고립 실시간 Pain Point를 수집·분석하고 Gemini 딥리서치 해결 솔루션 리포트와 교차 연결하는 통합 분석 플랫폼",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${notoSansKr.className} bg-slate-50 text-slate-900 antialiased`}>
        {children}
      </body>
    </html>
  );
}
