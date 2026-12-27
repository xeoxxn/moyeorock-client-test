import { Typography } from "@wanteddev/wds";

import RecordButton from "@/features/practice/components/RecordButton";
import { cn } from "@/lib/cn";

const BARS = [
  9, 30.8, 40, 35.2, 22.4, 11.3, 9.7, 18.8, 32.7, 41.7, 37.8, 19.7, 24.5, 47.9,
  58.4, 52.2, 33.3, 11.6, 20.8,
];

interface SideWaveProps {
  /** 0~1만큼 주홍으로 찬다 */
  fill: number;
  restClassName: string;
  /** 막대 높이 배율 — 마이크로 들어오는 소리 크기 */
  scale: number;
}

function SideWave({ fill, restClassName, scale }: SideWaveProps) {
  return (
    <svg aria-hidden className="min-w-0 flex-1" viewBox="0 0 114 60">
      {BARS.map((height, index) => (
        <rect
          className={cn(
            index < fill * BARS.length ? "fill-accent" : restClassName,
          )}
          height={height * scale}
          // biome-ignore lint/suspicious/noArrayIndexKey: 고정 길이 장식 배열
          key={index}
          rx={1.5}
          width={3}
          x={index * 6}
          y={30 - (height * scale) / 2}
        />
      ))}
    </svg>
  );
}

// 연습 화면 아래 녹음 자리 — 가운데 단추 + 녹음 중에만 양옆 파형 + 안내 한 줄.
interface RecordPanelProps {
  recording: boolean;
  /** 마이크 소리 크기(0~1). 마이크가 없으면 null이고 파형은 가만히 있다. */
  level: number | null;
  /** 박자에 맞춰 치는 단계의 진행(0~1). 코드 연습은 없다. */
  progress?: number;
  caption: string;
  onClick: () => void;
}

function RecordPanel({
  caption,
  level,
  onClick,
  progress,
  recording,
}: RecordPanelProps) {
  const scale = level === null ? 1 : 0.3 + Math.min(level * 1.5, 1) * 0.7;
  return (
    <div className="shrink-0 pb-safe-bottom">
      <div className="flex flex-col items-center gap-4.5 px-5 pt-3 pb-8">
        <div className="flex h-26 w-full items-center justify-center gap-7">
          {recording && (
            <SideWave
              fill={progress === undefined ? 1 : progress * 2}
              restClassName="fill-label-assistive"
              scale={scale}
            />
          )}
          <RecordButton onClick={onClick} recording={recording} />
          {recording && (
            <SideWave
              fill={progress === undefined ? 1 : progress * 2 - 1}
              restClassName="fill-press"
              scale={scale}
            />
          )}
        </div>
        <Typography
          aria-live="polite"
          color="semantic.label.alternative"
          variant="body2"
        >
          {caption}
        </Typography>
      </div>
    </div>
  );
}

export default RecordPanel;
