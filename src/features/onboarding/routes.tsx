import type { RouteObject } from "react-router-dom";

import OnboardingCompleteScreen from "@/features/onboarding/OnboardingCompleteScreen";
import OnboardingEmailLoginScreen from "@/features/onboarding/OnboardingEmailLoginScreen";
import OnboardingLoginScreen from "@/features/onboarding/OnboardingLoginScreen";
import OnboardingNicknameScreen from "@/features/onboarding/OnboardingNicknameScreen";
import OnboardingSignupScreen from "@/features/onboarding/OnboardingSignupScreen";
import OnboardingTermsScreen from "@/features/onboarding/OnboardingTermsScreen";

// 진입·가입. 스플래시와 로그인은 기타 연습 앱으로 바꾸기 전 모습 그대로 쓴다(Figma 01 로그인은 쓰지 않는다).
// - 앱 첫 진입: 스플래시(src/app/AppSplash, 라우트 없음) → 로그인 전이면 /login, 로그인했으면 열려던 화면
// - 카카오: /login → /login/terms 약관 동의 → /onboarding/nickname → /onboarding/complete → /
// - 이메일 가입: /login/email-signup → /onboarding/nickname → /onboarding/complete → /
// - 이메일 로그인: /login/email → /
export const onboardingRoutes: RouteObject[] = [
  {
    element: <OnboardingLoginScreen />,
    handle: { fullBleed: true },
    path: "/login",
  },
  { element: <OnboardingEmailLoginScreen />, path: "/login/email" },
  { element: <OnboardingSignupScreen />, path: "/login/email-signup" },
  { element: <OnboardingTermsScreen />, path: "/login/terms" },
  { element: <OnboardingNicknameScreen />, path: "/onboarding/nickname" },
  { element: <OnboardingCompleteScreen />, path: "/onboarding/complete" },
];
