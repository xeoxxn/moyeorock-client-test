import { createBrowserRouter, type RouteObject } from "react-router-dom";

import App from "@/app/App";
import NotFoundScreen from "@/app/NotFoundScreen";
import ScreenLayoutRoute from "@/app/ScreenLayoutRoute";
import { courseRoutes } from "@/features/course/routes";
import { homeRoutes } from "@/features/home/routes";
import { mineRoutes } from "@/features/mine/routes";
import { onboardingRoutes } from "@/features/onboarding/routes";
import { practiceRoutes } from "@/features/practice/routes";

// 앱의 모든 라우트는 여기서 합친다. 섹션별 세부 라우트는 `src/features/<섹션>/routes.tsx`에 있고,
// 각 파일 머리 주석에 그 섹션의 화면 흐름을 적어 둔다.
//
// 섹션: 온보딩(로그인·가입) · 홈(홈·알림) · 코스(만들기·코스 맵) · 연습(파트별 연습·구간 연주·결과) · 마이.
// 화면은 Figma "기타 연습 앱 MVP"(NrVoqKgMPnr2rQ4sOYFV46, 페이지 679:10893)를 따른다. 스플래시와 로그인만
// 예전 화면 그대로다. 하단 탭은 없고 홈에서 모든 곳으로 간다.
const routes = [
  {
    children: [
      {
        children: [
          ...onboardingRoutes,
          ...homeRoutes,
          ...courseRoutes,
          ...practiceRoutes,
          ...mineRoutes,
          { element: <NotFoundScreen />, path: "*" },
        ],
        element: <ScreenLayoutRoute />,
      },
    ],
    element: <App />,
  },
] satisfies RouteObject[];

export const router = createBrowserRouter(routes);
