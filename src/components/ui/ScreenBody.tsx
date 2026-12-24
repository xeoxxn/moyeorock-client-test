import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

// 화면 본문 스크롤 영역. 모든 화면은 본문을 이걸로 감싼다. 구역은 선 대신 여백으로 나누므로, 구역 사이
// 간격은 SectionHeader의 위 여백이 맡는다.
interface ScreenBodyProps {
  children: ReactNode;
  className?: string;
}

function ScreenBody({ children, className }: ScreenBodyProps) {
  return (
    <div
      className={cn(
        "scrollbar-hidden min-h-0 flex-1 overflow-y-auto pb-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export default ScreenBody;
