import StrokeMark from "@/features/practice/components/StrokeMark";
import { cn } from "@/lib/cn";
import { beatLabel, type ChordName, STRUM_PATTERN } from "@/lib/guitar/music";

// 17-A 리듬 악보 한 마디(733:14708) — 음 높이 대신 빗금으로 치는 때만 적는다. 아래 꼬리는 8분음표다.
const slotX = (index: number) => 74 + index * 37;
const STAFF_TOP = 68;
const STEM_BOTTOM = 117;

interface StrumScoreProps {
  chord: ChordName;
  bar: number;
  /** 이 마디에서 지금 칠 칸. 다른 마디 차례면 null */
  activeSlot: number | null;
  current: boolean;
}

function StrumScore({ activeSlot, bar, chord, current }: StrumScoreProps) {
  return (
    <svg
      aria-label={`${bar}마디 ${chord} 코드: 1 다운, 2 다운 업, 3은 쉬고 업, 4 다운 업`}
      className="w-full"
      role="img"
      viewBox="0 0 362 150"
    >
      <rect className="fill-surface" height={150} rx={16} width={362} />
      {activeSlot !== null && (
        <rect
          className="fill-press"
          height={110}
          rx={8}
          width={32}
          x={slotX(activeSlot) - 16}
          y={34}
        />
      )}
      <text
        className={cn(
          "font-number",
          current ? "fill-accent" : "fill-label-strong",
        )}
        fontSize={18}
        x={16}
        y={26}
      >
        {chord}
      </text>
      <text
        className="fill-label-alternative"
        fontSize={12}
        textAnchor="end"
        x={346}
        y={24}
      >
        {bar}마디
      </text>
      {[0, 1, 2, 3, 4].map((line) => (
        <line
          className="stroke-label-assistive"
          key={line}
          x1={16}
          x2={346}
          y1={STAFF_TOP + line * 8}
          y2={STAFF_TOP + line * 8}
        />
      ))}
      <line
        className="stroke-label-alternative"
        strokeWidth={1.5}
        x1={346}
        x2={346}
        y1={STAFF_TOP}
        y2={STAFF_TOP + 32}
      />
      {[82, 98].map((y) => (
        <text
          className="fill-label-strong font-number"
          fontSize={17}
          key={y}
          textAnchor="middle"
          x={38}
          y={y - 1}
        >
          4
        </text>
      ))}
      {/* 이어진 8분음표 꼬리(2& · 4&) */}
      {[2, 6].map((index) => (
        <rect
          className="fill-label-strong"
          height={4}
          key={index}
          width={38.5}
          x={slotX(index) - 7}
          y={STEM_BOTTOM - 4}
        />
      ))}
      {STRUM_PATTERN.map((stroke, index) => {
        const x = slotX(index);
        const active = index === activeSlot;
        const color = active ? "text-accent" : "text-label-strong";
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: 고정 길이 박자 배열
          <g className={color} key={index}>
            {stroke === "rest" ? (
              index % 2 === 0 && <StrokeMark stroke="rest" x={x} y={84} />
            ) : (
              <>
                <StrokeMark stroke={stroke} x={x} y={50} />
                <path d={`M${x - 7} 93l11-18h5l-11 18Z`} fill="currentColor" />
                <line
                  stroke="currentColor"
                  strokeWidth={1.5}
                  x1={x - 6.25}
                  x2={x - 6.25}
                  y1={92}
                  y2={STEM_BOTTOM}
                />
                {index === 5 && (
                  <path
                    d="M0 16C1 10 9 9 7 0C12 8 4 11 0 16Z"
                    fill="currentColor"
                    transform={`translate(${x - 6.25} ${STEM_BOTTOM - 16})`}
                  />
                )}
              </>
            )}
            <text
              className={cn(
                active
                  ? "fill-accent"
                  : stroke === "rest"
                    ? "fill-label-assistive"
                    : "fill-label-strong",
              )}
              fontSize={12}
              fontWeight={500}
              textAnchor="middle"
              x={x}
              y={138}
            >
              {beatLabel(index, true)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default StrumScore;
