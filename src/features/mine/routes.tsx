import type { RouteObject } from "react-router-dom";

import MineScreen from "@/features/mine/MineScreen";

// 마이페이지(08) — 홈 헤더의 설정 아이콘에서 들어온다. 로그아웃·탈퇴하면 로그인으로 간다.
export const mineRoutes: RouteObject[] = [
  { element: <MineScreen />, path: "/mine" },
];
