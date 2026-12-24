import type { RouteObject } from "react-router-dom";

import PerformanceScreen from "@/features/practice/PerformanceScreen";
import PracticeScreen from "@/features/practice/PracticeScreen";
import ResultScreen from "@/features/practice/ResultScreen";

// 연습. 코스 맵의 구간 시작 시트에서 백킹(backing)/리드(lead)를 골라 들어온다.
// - /practice: 파트별 연습 — 단계 목록은 practiceSteps.ts. 지금 단계는 ?step=으로 남긴다.
//   백킹 = 코드마다 11~15 → 17-B 손 움직임 → 17-A 악보 → 17-C 코드 진행 → 17-D 흐르는 블록
//   리드 = 18-C 지판 → 18-B 오선보+타브 → 18-A 흐르는 타브(앞 두 마디, 뒤 두 마디)
// - /play: 구간 연주(19 · 20). section이 full이면 전체 곡 연주
// - /result: 결과(21 · 22)와 채점 내역 시트(23 · 24)
// 셋은 서로 바꿔치기(replace)로 넘어가서 뒤로 가면 언제나 코스 맵이다.
export const practiceRoutes: RouteObject[] = [
  {
    element: <PracticeScreen />,
    path: "/course/:courseId/practice/:section/:part",
  },
  {
    element: <PerformanceScreen />,
    path: "/course/:courseId/play/:section/:part",
  },
  {
    element: <ResultScreen />,
    path: "/course/:courseId/result/:section/:part",
  },
];
