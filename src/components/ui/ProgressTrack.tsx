import { cn } from "@/lib/cn";

// 가로 진행 막대 — 홈 코스 타일(4) · 채점 내역(6) · 코스 맵과 연습 헤더(8). 굵기와 바탕색은 쓰는 곳이 정한다.
interface ProgressTrackProps {
  /** 0~1 */
  value: number;
  label: string;
  className?: string;
  barClassName?: string;
}

function ProgressTrack({
  barClassName = "bg-accent",
  className,
  label,
  value,
}: ProgressTrackProps) {
  const percent = Math.round(Math.min(Math.max(value, 0), 1) * 100);
  return (
    <div
      aria-label={label}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={percent}
      className={cn("overflow-hidden rounded-full", className)}
      role="progressbar"
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-300",
          barClassName,
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export default ProgressTrack;
