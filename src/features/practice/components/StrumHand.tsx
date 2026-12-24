import { Typography } from "@wanteddev/wds";

import StrokeMark from "@/features/practice/components/StrokeMark";
import { cn } from "@/lib/cn";
import { BASE_BPM, beatLabel, STRUM_PATTERN } from "@/lib/guitar/music";

// 17-B 손 움직임(733:14959) — 손은 박자마다 내려갔다 올라오고, 빈 동그라미에서는 줄을 치지 않고 지나간다.
const nodeX = (index: number) => 36 + index * 41.4;
const nodeY = (index: number) => (index % 2 === 0 ? 146 : 66);
const RADIUS = 17;

function StrumHand({ activeSlot }: { activeSlot: number | null }) {
  return (
    <div className="flex flex-col gap-3 px-5">
      <svg
        aria-label="1 다운, & 지나가기, 2 다운, & 업, 3 지나가기, & 업, 4 다운, & 업"
        className="w-full"
        role="img"
        viewBox="0 0 362 238"
      >
        <rect className="fill-surface" height={238} rx={16} width={362} />
        {STRUM_PATTERN.slice(1).map((_, index) => (
          <line
            className={
              activeSlot !== null && index < activeSlot
                ? "stroke-accent"
                : "stroke-label-assistive"
            }
            // biome-ignore lint/suspicious/noArrayIndexKey: 고정 길이 박자 배열
            key={index}
            strokeWidth={3}
            x1={nodeX(index)}
            x2={nodeX(index + 1)}
            y1={nodeY(index)}
            y2={nodeY(index + 1)}
          />
        ))}
        {STRUM_PATTERN.map((stroke, index) => {
          const active = index === activeSlot;
          const x = nodeX(index);
          const y = nodeY(index);
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: 고정 길이 박자 배열
            <g key={index}>
              {stroke === "rest" ? (
                <circle
                  className={cn(
                    "fill-surface",
                    active ? "stroke-accent" : "stroke-label-alternative",
                  )}
                  cx={x}
                  cy={y}
                  r={RADIUS - 1.25}
                  strokeWidth={2.5}
                />
              ) : (
                <>
                  <circle
                    className={active ? "fill-accent" : "fill-label-strong"}
                    cx={x}
                    cy={y}
                    r={RADIUS}
                  />
                  <StrokeMark
                    className={active ? "text-label-strong" : "text-background"}
                    stroke={stroke}
                    x={x}
                    y={y}
                  />
                </>
              )}
              <text
                className={cn(
                  active
                    ? "fill-accent"
                    : index % 2 === 0
                      ? "fill-label-strong"
                      : "fill-label-alternative",
                )}
                fontSize={14}
                fontWeight={700}
                textAnchor="middle"
                x={x}
                y={index % 2 === 0 ? 187 : 37}
              >
                {beatLabel(index)}
              </text>
            </g>
          );
        })}
        <circle className="fill-label-strong" cx={118} cy={215} r={6} />
        <text className="fill-label-alternative" fontSize={12} x={130} y={219}>
          치기
        </text>
        <circle
          className="stroke-label-alternative"
          cx={186}
          cy={215}
          fill="none"
          r={5}
          strokeWidth={2}
        />
        <text className="fill-label-alternative" fontSize={12} x={198} y={219}>
          지나가기
        </text>
      </svg>
      <div className="flex h-14 items-center justify-between rounded-2xl bg-surface px-4.5">
        <Typography color="semantic.label.strong" variant="body2">
          빠르기
        </Typography>
        <Typography color="semantic.label.strong" variant="body1" weight="bold">
          {BASE_BPM} BPM
        </Typography>
      </div>
    </div>
  );
}

export default StrumHand;
