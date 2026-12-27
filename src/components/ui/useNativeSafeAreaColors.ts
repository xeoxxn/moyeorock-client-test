import { useEffect } from "react";

import { isInAppShell, postBridgeMessage } from "@/lib/bridge/bridge";
import { SAFE_AREA_COLORS_MESSAGE_TYPE } from "@/lib/bridge/messages/safeAreaColors";

// React Native 앱은 WebView 위아래에 세이프에어리어 인셋 높이만큼 스트립을 깔고, 맞닿는 웹
// 화면과 같은 색으로 칠해 경계선을 없앤다. 앱은 웹의 DOM을 볼 수 없으므로(별도 저장소·별도
// 배포, WebView 안은 픽셀만 보인다) 웹이 자기 색을 알려준다. 다크 단일 테마라 위아래 모두 캔버스 색이다.
export function useNativeSafeAreaColors() {
  useEffect(() => {
    if (!isInAppShell()) return;
    const canvas = getComputedStyle(document.documentElement)
      .getPropertyValue("--semantic-background-normal-alternative")
      .trim();
    // 토큰을 못 읽었으면(WDS 로드 전 등) 보내지 않는다 — 앱이 자기 기본값을 유지하는 편이
    // 빈 문자열을 받아 검정으로 칠하는 것보다 낫다.
    if (!canvas) return;
    postBridgeMessage(SAFE_AREA_COLORS_MESSAGE_TYPE, {
      bottom: canvas,
      top: canvas,
    });
  }, []);
}
