import { Button } from "@wanteddev/wds";
import type { ReactNode } from "react";

// 반투명 회색 보조 버튼 — 예시 듣기 · 설명 다시 보기 · 듣기 · 다시 연주. 부모 폭을 채운다.
interface AssistButtonProps {
  children: ReactNode;
  disabled?: boolean;
  onClick: () => void;
}

const glassSx = {
  backgroundColor:
    "color-mix(in srgb, var(--color-static-white) 20%, transparent)",
  color: "var(--color-label-strong)",
};

function AssistButton({
  children,
  disabled = false,
  onClick,
}: AssistButtonProps) {
  return (
    <Button
      color="assistive"
      disabled={disabled}
      fullWidth
      onClick={onClick}
      size="large"
      sx={disabled ? undefined : glassSx}
    >
      {children}
    </Button>
  );
}

export default AssistButton;
