import { ChordCard } from "@/features/practice/components/ChordBoard";
import StrokeMark from "@/features/practice/components/StrokeMark";
import { stringRow, stringWidth } from "@/features/practice/fretboardLayout";
import { cn } from "@/lib/cn";
import {
  beatLabel,
  type ChordName,
  EIGHTHS_PER_BAR,
  getChord,
  lowestPlayedString,
  STRINGS,
  STRUM_PATTERN,
} from "@/lib/guitar/music";

// 17-D 흐르는 블록(733:15403) — 블록이 왼쪽 흰 선에 닿을 때 친다. 블록이 덮은 줄만 치면 된다.
const WIDTH = 402;
const HEIGHT = 232;
const SLOT = 40;
const BLOCK = 34;
const HIT_X = 93;
const rowY = (row: number) => 28 + row * 32;

interface StrumBlocksProps {
  chords: ChordName[];
  position: number;
}

function StrumBlocks({ chords, position }: StrumBlocksProps) {
  const total = chords.length * EIGHTHS_PER_BAR;
  const bar = Math.min(
    Math.floor(position / EIGHTHS_PER_BAR),
    chords.length - 1,
  );
  const active = Math.floor(position);
  // 화면에 걸치는 칸만 그린다.
  const first = Math.max(0, active - 3);
  const slots = Array.from(
    { length: Math.min(total, active + 10) - first },
    (_, index) => first + index,
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 px-5">
        <ChordCard chord={getChord(chords[bar])} now size="half" />
        <ChordCard
          chord={getChord(chords[(bar + 1) % chords.length])}
          size="half"
        />
      </div>
      <svg
        aria-label="흐르는 스트로크 블록"
        className="w-full"
        role="img"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      >
        <rect className="fill-surface" height={HEIGHT} width={WIDTH} />
        {STRINGS.map((string) => (
          <line
            className="stroke-label-assistive"
            key={string}
            strokeWidth={stringWidth(string)}
            x1={0}
            x2={WIDTH}
            y1={rowY(stringRow(string))}
            y2={rowY(stringRow(string))}
          />
        ))}
        {slots.map((slot) => {
          const slotBar = Math.floor(slot / EIGHTHS_PER_BAR);
          const chord = getChord(chords[slotBar]);
          const stroke = STRUM_PATTERN[slot % EIGHTHS_PER_BAR];
          const x = HIT_X + (slot - position) * SLOT;
          const upcoming = slotBar > bar;
          const rows = [
            rowY(stringRow(lowestPlayedString(chord))),
            rowY(stringRow(1)),
          ];
          const top = Math.min(...rows) - 13;
          const height = Math.abs(rows[0] - rows[1]) + 26;
          return (
            <g key={slot}>
              {stroke !== "rest" && (
                <g className={cn(slot < active && "opacity-40")}>
                  <rect
                    className={
                      upcoming
                        ? "fill-press stroke-label-alternative"
                        : "fill-accent"
                    }
                    height={height}
                    rx={8}
                    width={BLOCK}
                    x={x}
                    y={top}
                  />
                  <StrokeMark
                    className="text-label-strong"
                    scale={1.25}
                    stroke={stroke}
                    x={x + BLOCK / 2}
                    y={top + height / 2}
                  />
                  {upcoming && slot % EIGHTHS_PER_BAR === 0 && (
                    <text
                      className="fill-label-strong font-number"
                      fontSize={14}
                      textAnchor="middle"
                      x={x + BLOCK / 2}
                      y={top + 23}
                    >
                      {chord.name}
                    </text>
                  )}
                </g>
              )}
              <text
                className={cn(
                  slot === active
                    ? "fill-accent"
                    : stroke === "rest"
                      ? "fill-label-assistive"
                      : "fill-label-strong",
                )}
                fontSize={12}
                fontWeight={500}
                textAnchor="middle"
                x={x + BLOCK / 2}
                y={224}
              >
                {beatLabel(slot, true)}
              </text>
            </g>
          );
        })}
        <rect
          className="fill-label-strong"
          height={206}
          width={3}
          x={HIT_X - 2}
        />
        <circle className="fill-label-strong" cx={HIT_X - 0.5} cy={8} r={7} />
      </svg>
    </div>
  );
}

export default StrumBlocks;
