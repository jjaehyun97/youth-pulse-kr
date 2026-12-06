import type { RawSignal } from "@/lib/types";

/**
 * 실시간 RSS 수집이 일시적으로 모두 차단/타임아웃될 때만 사용되는 검증된 백업 시그널
 * (정상 동작 시에는 live/partial RSS 시그널이 우선 사용됨)
 */
export const FALLBACK_SIGNALS: RawSignal[] = [
  {
    id: "fb-1",
    title: "‘쉬었음’ 청년 60만 육박…10명 중 8명은 일했다 그만둔 경력자",
    snippet:
      "30인 미만 소규모 사업체에서 열악한 근로여건으로 조기 퇴사한 뒤 재진입 사다리를 찾지 못해 이듬해에도 쉬었음에 잔류하는 청년이 늘고 있다.",
    link: "https://www.moel.go.kr",
    source: "고용동향 브리핑(백업)",
    publishedAt: "2026-12-06T09:00:00+09:00",
    feedCategory: "employment",
  },
  {
    id: "fb-2",
    title: "“월세·정액 관리비 내면 월급 증발”…청년 1인가구, 소비 줄이고 합가 선택",
    snippet:
      "대학가와 역세권 원룸 월세 인상과 불투명한 정액 관리비 부담으로 독립성과 프라이버시를 포기하는 셰어·합가 현상이 확산되고 있다.",
    link: "https://www.molit.go.kr",
    source: "주거실태 브리핑(백업)",
    publishedAt: "2026-12-06T08:30:00+09:00",
    feedCategory: "housing",
  },
  {
    id: "fb-3",
    title: "전세사기 피해자 75%가 2030…20대 95%는 2억 이하 소액 보증금",
    snippet:
      "사회초년생이 전 재산이나 다름없는 소액 보증금을 잃는 피해가 집중되면서 안심전세앱 사전 권리분석과 허위매물 단속 강화가 요구된다.",
    link: "https://www.khug.or.kr",
    source: "주거안전 리포트(백업)",
    publishedAt: "2026-12-06T08:00:00+09:00",
    feedCategory: "housing",
  },
  {
    id: "fb-4",
    title: "고립·은둔 청년 54만 시대…“구직단념 청년 41.4%가 정서적 고립 고위험”",
    snippet:
      "취업 실패와 대인관계 상처를 겪은 고립 청년의 72.3%가 사람 대신 생성형 AI를 정서적 비상구로 활용하고 있으며, 청년미래센터 전국 확대가 추진 중이다.",
    link: "https://www.bokjiro.go.kr",
    source: "복지정책 브리핑(백업)",
    publishedAt: "2026-12-06T07:30:00+09:00",
    feedCategory: "isolation",
  },
  {
    id: "fb-5",
    title: "수시채용·중고신입 장벽에 취준 번아웃…청년 3명 중 1명 소진 경험",
    snippet:
      "AI 직무 전환으로 신입 채용이 줄고 서류 탈락이 반복되면서 취업 불안이 번아웃으로 이어지고 있으나 월세·생계비 때문에 쉬지도 못하는 실정이다.",
    link: "https://www.work24.go.kr",
    source: "노동시장 분석(백업)",
    publishedAt: "2026-12-06T07:00:00+09:00",
    feedCategory: "employment",
  },
  {
    id: "fb-6",
    title: "청년월세 지원 상시화에도 “부모 소득(원가구) 기준 때문에 독립 청년 탈락”",
    snippet:
      "부모와 실질적 경제 교류가 없는 독립 생계 청년이 원가구 소득·재산 기준에 걸려 월세지원과 국민취업지원제도 사각지대에 놓이고 있다.",
    link: "https://www.youthcenter.go.kr",
    source: "청년정책 점검(백업)",
    publishedAt: "2026-12-06T06:30:00+09:00",
    feedCategory: "policy",
  },
];
