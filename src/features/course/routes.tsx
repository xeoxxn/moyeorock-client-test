import type { RouteObject } from "react-router-dom";

import type { ScreenRouteHandle } from "@/app/ScreenLayoutRoute";
import CourseBuildingScreen from "@/features/course/CourseBuildingScreen";
import CourseCreateScreen from "@/features/course/CourseCreateScreen";
import CourseMapScreen from "@/features/course/CourseMapScreen";

// 코스. 만들기(04 · 05) → 만드는 중(06) → 코스 맵(09-A3 · 10-A3, 아래에서 위로) → 구간 시작 시트(10-C)
// → 연습(features/practice). 만드는 중 화면은 끝나면 맵으로 바꿔치기(replace)해서 뒤로 가면 홈이다.
export const courseRoutes: RouteObject[] = [
  { element: <CourseCreateScreen />, path: "/course/new" },
  { element: <CourseBuildingScreen />, path: "/course/building" },
  {
    element: <CourseMapScreen />,
    handle: { fullBleed: true } satisfies ScreenRouteHandle,
    path: "/course/:courseId",
  },
];
