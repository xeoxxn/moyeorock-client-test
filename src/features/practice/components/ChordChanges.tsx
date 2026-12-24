import { ChordCard } from "@/features/practice/components/ChordBoard";
import StrokeMark from "@/features/practice/components/StrokeMark";
import { cn } from "@/lib/cn";
import {
  type ChordName,
  EIGHTHS_PER_BAR,
  getChord,
  STRUM_PATTERN,
} from "@/lib/guitar/music";

// 17-C 코드 진행(733:15141) — 한 줄이 한 마디. 흰 세로선이 지나간 만큼 주홍으로 차고, 줄이 바뀌면 코드를
// 바꾼다.
const slotX = (slot: number) => 74 + slot * 37.5;

interface ChordRowProps {
  chord: ChordName;
  /** 이 마디 안의 위치(8분음표). 아직이면 0보다 작고, 지났으면 8 이상 */
  offset: number;
  playing: boolean;
}

function ChordRow({ chord, offset, playing }: ChordRowProps) {
  const current = offset >= 0 && offset < EIGHTHS_PER_BAR;
  const done = playing && offset >= EIGHTHS_PER_BAR;
  const headX = slotX(Math.max(offset, 0));
  const clipId = `chord-row-${chord}`;
  return (
    <svg
      aria-label={`${chord} 코드`}
      className="block w-full overflow-visible"
      role="img"
      viewBox="0 0 362 44"
    >
      <clipPath id={clipId}>
        <rect height={44} rx={22} width={362} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <rect className="fill-surface" height={44} width={362} />
        {done && (
          <rect className="fill-accent opacity-40" height={44} width={362} />
        )}
        {current && playing && (
          <rect className="fill-accent" height={44} width={headX} />
        )}
      </g>
      {!done && !(current && playing) && (
        <circle
          className={current ? "fill-accent" : "fill-press"}
          cx={22}
          cy={22}
          r={22}
        />
      )}
      <text
        className={cn(
          "font-number",
          current || done ? "fill-label-strong" : "fill-label-alternative",
        )}
        dominantBaseline="central"
        fontSize={15}
        textAnchor="middle"
        x={22}
        y={22}
      >
        {chord}
      </text>
      {STRUM_PATTERN.map((stroke, slot) =>
        stroke === "rest" ? (
          <circle
            className="fill-label-assistive"
            cx={slotX(slot)}
            cy={22}
            // biome-ignore lint/suspicious/noArrayIndexKey: 고정 길이 박자 배열
            key={slot}
            r={3}
          />
        ) : (
          <StrokeMark
            className={
              current || done ? "text-label-strong" : "text-label-alternative"
            }
            // biome-ignore lint/suspicious/noArrayIndexKey: 고정 길이 박자 배열
            key={slot}
            stroke={stroke}
            x={slotX(slot)}
            y={22}
          />
        ),
      )}
      {current && playing && (
        <rect
          className="fill-label-strong"
          height={52}
          rx={1.5}
          width={3}
          x={headX - 1.5}
          y={-4}
        />
      )}
    </svg>
  );
}

interface ChordChangesProps {
  chords: ChordName[];
  position: number;
  playing: boolean;
}

function ChordChanges({ chords, playing, position }: ChordChangesProps) {
  const bar = Math.min(
    Math.floor(position / EIGHTHS_PER_BAR),
    chords.length - 1,
  );
  return (
    <div className="flex flex-col gap-4.5 px-5">
      <div className="flex flex-col gap-2">
        {chords.map((chord, index) => (
          <ChordRow
            chord={chord}
            // biome-ignore lint/suspicious/noArrayIndexKey: 고정 순서 마디 목록
            key={index}
            offset={position - index * EIGHTHS_PER_BAR}
            playing={playing}
          />
        ))}
      </div>
      <div className="grid grid-cols-[214fr_140fr] gap-2">
        <ChordCard chord={getChord(chords[bar])} now size="large" />
        <ChordCard
          chord={getChord(chords[(bar + 1) % chords.length])}
          size="small"
        />
      </div>
    </div>
  );
}

export default ChordChanges;
