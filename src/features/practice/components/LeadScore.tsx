import trebleClef from "@/assets/chord/treble-clef.svg";
import { type LeadNote, staffStepsBelowTop } from "@/lib/guitar/music";

// 18-B 오선보 + 타브 한 마디(735:15053) — 위 오선보는 음 높이, 아래 타브는 줄과 프렛 번호다.
const noteX = (index: number) => 118 + index * 66;
const STAFF_TOP = 46;
const TAB_TOP = 104;
/** 이 칸부터 오선 가운데 줄 아래라 기둥이 위로 선다 */
const MIDDLE_STEP = 4;

interface LeadScoreProps {
  bar: number;
  notes: LeadNote[];
  /** 이 마디에서 지금 칠 음. 다른 마디 차례면 null */
  active: number | null;
}

function LeadScore({ active, bar, notes }: LeadScoreProps) {
  return (
    <svg
      aria-label={`${bar}마디: ${notes.map((note) => `${note.string}번 줄 ${note.fret}프렛`).join(", ")}`}
      className="w-full"
      role="img"
      viewBox="0 0 362 184"
    >
      <rect className="fill-surface" height={184} rx={16} width={362} />
      <text className="fill-label-alternative" fontSize={12} x={16} y={21}>
        {bar}마디
      </text>
      {active !== null && (
        <rect
          className="fill-press"
          height={148}
          rx={8}
          width={36}
          x={noteX(active) - 18}
          y={28}
        />
      )}
      <g className="stroke-label-assistive">
        {[0, 1, 2, 3, 4].map((line) => (
          <line
            key={line}
            x1={16}
            x2={346}
            y1={STAFF_TOP + line * 8}
            y2={STAFF_TOP + line * 8}
          />
        ))}
        {[0, 1, 2, 3, 4, 5].map((line) => (
          <line
            key={line}
            x1={16}
            x2={346}
            y1={TAB_TOP + line * 12}
            y2={TAB_TOP + line * 12}
          />
        ))}
        <path d="M16 46V164M346 46V78M346 104V164" />
      </g>
      <image height={56} href={trebleClef} width={20} x={24} y={35} />
      {[62, 78].map((y) => (
        <text
          className="fill-label-strong font-number"
          fontSize={17}
          key={y}
          textAnchor="middle"
          x={66}
          y={y - 2}
        >
          4
        </text>
      ))}
      <rect className="fill-surface" height={46} width={12} x={26} y={111} />
      {["T", "A", "B"].map((letter, index) => (
        <text
          className="fill-label-alternative"
          fontSize={12}
          fontWeight={700}
          key={letter}
          textAnchor="middle"
          x={32}
          y={125 + index * 15}
        >
          {letter}
        </text>
      ))}
      {notes.map((note, index) => {
        const x = noteX(index);
        const step = staffStepsBelowTop(note);
        const y = STAFF_TOP + step * 4;
        const stemUp = step > MIDDLE_STEP;
        const current = index === active;
        const tabY = TAB_TOP + (note.string - 1) * 12;
        return (
          <g
            className={current ? "text-accent" : "text-label-strong"}
            // biome-ignore lint/suspicious/noArrayIndexKey: 같은 음이 되풀이되는 고정 순서 목록
            key={index}
          >
            {/* 오선을 벗어난 음(5줄 위로 두 칸)은 덧줄을 긋는다 */}
            {step <= -2 && (
              <line
                stroke="currentColor"
                x1={x - 9}
                x2={x + 9}
                y1={STAFF_TOP - 8}
                y2={STAFF_TOP - 8}
              />
            )}
            <ellipse
              cx={x}
              cy={y}
              fill="currentColor"
              rx={5.6}
              ry={3.9}
              transform={`rotate(-12 ${x} ${y})`}
            />
            <line
              stroke="currentColor"
              strokeWidth={1.5}
              x1={stemUp ? x + 4.8 : x - 4.8}
              x2={stemUp ? x + 4.8 : x - 4.8}
              y1={y}
              y2={stemUp ? y - 28 : y + 28}
            />
            <rect
              className={current ? "fill-press" : "fill-surface"}
              height={12}
              width={16}
              x={x - 8}
              y={tabY - 6}
            />
            <text
              className="font-number"
              dominantBaseline="central"
              fill="currentColor"
              fontSize={14}
              textAnchor="middle"
              x={x}
              y={tabY}
            >
              {note.fret}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default LeadScore;
