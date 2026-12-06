# 청년 펄스 (Youth Pulse KR)

> **대한민국 청년 구직·주거·고립 실시간 Pain Point 분석기 × Gemini 딥리서치 통합 해결 솔루션 허브**

청년의 구직 단념(‘쉬었음’), 월세·관리비·전세사기 주거 불안, 그리고 고립·은둔 문제를 개별 현상이 아닌 **복합위기(Polycrisis)** 회로로 진단하고, **Gemini Deep Research 솔루션 리포트**와 실시간 한국어 이슈·당사자 텍스트를 교차 분석하여 즉시 실행 가능한 해결책과 실제 지원 창구(청년미래센터·청년월세지원·국민취업지원제도·안심전세앱 등)를 연결하는 웹 애플리케이션입니다.

---

## 주요 구성 및 폴더 구조

```text
실시간 청년/
├── research/
│   ├── gemini-deep-research-report.md      # 8개 장 Gemini Deep Research 심층 솔루션 리포트 전문
│   └── deep-research-structured.json       # 통계·악순환 고리·정책 사각지대·벤치마크·3-Horizon 솔루션·지원창구 JSON
├── scripts/
│   └── run-gemini-deep-research.mjs        # GEMINI_API_KEY 기반 최신 웹 그라운딩/Deep Research Agent 재생성 스크립트
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── signals/route.ts            # 실시간 6채널 RSS 수집 + Pain Point 분석 + 딥리서치 교차 분석 API
│   │   │   ├── analyze/route.ts            # 청년 고민·현장 텍스트 진단 + (선택) Gemini 심층 처방 API
│   │   │   └── report/route.ts             # 딥리서치 JSON / 원문 .md / 실시간+딥리서치 통합 .md 다운로드 API
│   │   ├── layout.tsx & page.tsx           # 4탭 인터랙티브 대시보드 UI
│   ├── components/                         # 실시간 대시보드 · 통합 분석 · 텍스트 진단기 · 리포트 뷰어
│   ├── data/                               # 18개 Pain Point 택소노미 · 리포트 로더 · 백업 시그널
│   └── lib/                                # RSS 수집기 · NLP 엔진 · 딥리서치 교차 분석기 · Gemini 보강기
└── vercel.json                             # Vercel 서울 리전(icn1) 배포 설정
```

---

## 핵심 기능

1. **실시간 Pain Point 대시보드 (`/api/signals`)**
   - Google News KR 6개 실시간 채널(구직·쉬었음, 월세·전세사기·관리비, 고립·은둔·번아웃, 1인가구 생활비, 청년정책, 마음건강)을 병렬 수집
   - 18개 세부 Pain Point 분류체계로 긴급도·복합위기(2개 이상 영역 동시발현) 지수 산출
   - **구직 ↔ 주거 ↔ 고립 복합위기 연결 매트릭스** 시각화
2. **실시간 × Gemini 딥리서치 교차 통합 분석**
   - 오늘의 실시간 이슈를 8개 리포트 장의 히트 지표, 6대 **정책 사각지대 경보**(원가구 소득 기준·첫 취업 편중·신청주의 등), 그리고 **3-Horizon 9대 해결책**의 동적 수요지수와 실시간 연결
   - `통합 리포트 (.md)` 원클릭 다운로드 제공
3. **청년 고민·현장 텍스트 진단기 (`/api/analyze`)**
   - 청년의 실생활 고민이나 상담 사례를 입력하면 복합위기 경로, 사각지대 경고, 실제 정부·민간 지원 창구, 프로젝트 MVP 솔루션을 즉시 처방
   - `GEMINI_API_KEY` 환경변수 설정 시 Gemini 실시간 심층 상담 요약 추가 생성 (미설정 시에도 딥리서치 온톨로지 엔진이 100% 동작)

---

## 로컬 실행 & 딥리서치 리포트 갱신

```bash
npm install
npm run dev
```

선택적으로 최신 웹 그라운딩 기반 Gemini Deep Research 리포트를 재생성하려면:

```powershell
$env:GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
npm run research:refresh
```

---

## Vercel 배포

1. `vercel.json` (`icn1` 서울 리전) 및 `next.config.ts` (`outputFileTracingIncludes`로 `research/` 포함)가 구성되어 있습니다.
2. 환경변수(선택): Vercel Project Settings에서 `GEMINI_API_KEY`를 추가하면 텍스트 진단기에서 Gemini 실시간 심층 요약이 활성화됩니다.
