import { IconMicrophoneFill } from "@wanteddev/wds-icon";

import { cn } from "@/lib/cn";

// 녹음 단추(80) — 쉬는 중엔 마이크, 녹음 중엔 바깥 고리와 흰 정지 네모. 다 녹음한 구간 연주에선 회색이다.
interface RecordButtonProps {
  recording: boolean;
  onClick: () => void;
  quiet?: boolean;
  disabled?: boolean;
}

function RecordButton({
  disabled = false,
  onClick,
  quiet = false,
  recording,
}: RecordButtonProps) {
  return (
    <button
      aria-label={recording ? "녹음 멈추기" : "녹음"}
      className={cn(
        "relative flex size-20 shrink-0 items-center justify-center rounded-full text-label-strong transition-transform active:scale-95 disabled:opacity-40",
        quiet ? "bg-press" : "bg-accent",
      )}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {recording ? (
        <>
          <span className="absolute -inset-3 rounded-full bg-accent/16" />
          <span className="relative size-6.5 rounded-md bg-label-strong" />
        </>
      ) : (
        <IconMicrophoneFill className="size-8.5" />
      )}
    </button>
  );
}

export default RecordButton;
