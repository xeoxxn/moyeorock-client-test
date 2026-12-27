import type { ReactNode } from "react";
import { useState } from "react";
import { Outlet } from "react-router-dom";

import {
  type ScreenBackdrop,
  ScreenBackdropContext,
  ScreenHeaderContext,
} from "@/components/ui/screenHeaderContext";
import { useNativeSafeAreaColors } from "@/components/ui/useNativeSafeAreaColors";
import { cn } from "@/lib/cn";

const BACKDROP_CLASS: Record<ScreenBackdrop, string> = {
  "cover-blue": "cover-glow-blue",
  "cover-red": "cover-glow-red",
};

interface ScreenLayoutProps {
  /** 헤더 자리 없이 화면이 프레임 맨 위(상단 안전영역 포함)부터 그린다 */
  fullBleed?: boolean;
  /** 프레임 전체를 덮는 층(앱 첫 진입 스플래시) — 데스크톱에서도 앱 컬럼 안만 덮는다 */
  overlay?: ReactNode;
}

// 모든 화면이 공유하는 라우트 레이아웃 — router.tsx에서 부모 route로 두고 화면들을 자식 route(Outlet)로
// 넣는다. 화면마다 다른 헤더·위쪽 그라데이션은 useScreenHeader·useScreenBackdrop 훅으로 등록한다.
//
// 폰에서는 프레임을 화면 네 변에 붙여(fixed inset-0) 꽉 채운다. 높이를 100dvh로 잡으면 iOS 홈 화면
// 앱(standalone + black-translucent 상태 표시줄)이 처음 켤 때 dvh를 상태 표시줄만큼 짧게 계산해
// 바닥이 비어 있다가, 한 번 쓸어 올려야 다시 재서 채워진다. 네 변 고정은 처음부터 정확하다.
// 데스크톱(sm 이상)에서만 480px 가운데 컬럼으로 세우고 높이는 h-dvh로 둔다.
// 세이프에어리어는 env(safe-area-inset-*)로 확보한다(index.html의 viewport-fit=cover와 한 쌍).
function ScreenLayout({ fullBleed = false, overlay }: ScreenLayoutProps) {
  const [header, setHeader] = useState<ReactNode>(null);
  const [backdrop, setBackdrop] = useState<ScreenBackdrop | null>(null);

  useNativeSafeAreaColors();

  return (
    <ScreenHeaderContext.Provider value={setHeader}>
      <ScreenBackdropContext.Provider value={setBackdrop}>
        <div className="fixed inset-0 flex flex-col overflow-hidden bg-background sm:relative sm:inset-auto sm:h-dvh sm:w-120 sm:shadow-2xl">
          {backdrop && (
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-x-0 top-0 h-80",
                BACKDROP_CLASS[backdrop],
              )}
            />
          )}
          {!fullBleed && (
            <div className="relative shrink-0 pt-safe-top">{header}</div>
          )}
          {/* 스크롤은 각 화면(ScreenBody)이 맡는다. overflow-y-auto가 동작하려면 자식 높이가 명확해야
              해서 여기서 h-full을 보장한다. */}
          <div className="relative flex-1 overflow-hidden">
            <div className="flex h-full flex-col">
              <Outlet />
            </div>
          </div>
          {overlay}
        </div>
      </ScreenBackdropContext.Provider>
    </ScreenHeaderContext.Provider>
  );
}

export default ScreenLayout;
