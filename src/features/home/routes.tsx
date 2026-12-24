import type { RouteObject } from "react-router-dom";

import HomeScreen from "@/features/home/HomeScreen";
import NotificationsScreen from "@/features/home/NotificationsScreen";

// 홈(02 · 코스가 없으면 03) → 알림(07) · 마이페이지(08) · 코스 만들기(04) · 코스 맵(09-A3 · 10-A3)
export const homeRoutes: RouteObject[] = [
  { element: <HomeScreen />, path: "/" },
  { element: <NotificationsScreen />, path: "/notifications" },
];
