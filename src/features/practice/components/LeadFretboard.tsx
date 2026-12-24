import { stringRow, stringWidth } from "@/features/practice/fretboardLayout";
import { cn } from "@/lib/cn";
import {
  FINGER_NAME,
  LEAD_FRETS,
  type LeadNote,
  leadFinger,
  STRINGS,
} from "@/lib/guitar/music";

// 18-C 지판(735:15238) — 빨간 원이 지금 칠 자리, 빈 원이 다음 자리다. 아래 카드는 네 음씩 보여 준다.
const BOARD_X = 26;
const BOARD_Y = 20;
const FRET = 84;
const cellX = (fret: number) => BOARD_X + (fret - LEAD_FRETS[0] + 0.5) * FRET;
const rowY = (row: number) => BOARD_Y + 18 + row * 36;
const PAGE = 4;

interface LeadFretboardProps {
  notes: LeadNote[];
  active: number;
}

function LeadFretboard({ active, notes }: LeadFretboardProps) {
  const now = notes[active];
  const next = notes[active + 1];
  const moves = next && (next.fret !== now.fret || next.string !== now.string);
  const from = { x: cellX(now.fret), y: rowY(stringRow(now.string)) };
  const to = next && {
    x: cellX(next.fret),
    y: rowY(stringRow(next.string)),
  };
  const page = Math.floor(active / PAGE) * PAGE;

  return (
    <div className="flex flex-col gap-8 px-5">
      <svg
        aria-label={`지금 ${now.string}번 줄 ${now.fret}프렛${next ? `, 다음 ${next.string}번 줄 ${next.fret}프렛` : ""}`}
        className="w-full"
        role="img"
        viewBox="0 0 364 236"
      >
        {LEAD_FRETS.map((fret) => (
          <text
            className="fill-label-alternative"
            fontSize={12}
            key={fret}
            textAnchor="middle"
            x={cellX(fret)}
            y={9}
          >
            {fret}프렛
          </text>
        ))}
        <rect
          className="fill-press"
          height={216}
          width={336}
          x={BOARD_X}
          y={BOARD_Y}
        />
        {/* 기타 지판의 점 — 5프렛과 7프렛 자리를 찾는 표시 */}
        {[5, 7].map((fret) => (
          <circle
            className="fill-label-assistive"
            cx={cellX(fret)}
            cy={BOARD_Y + 108}
            key={fret}
            r={6}
          />
        ))}
        {[0, 1, 2, 3, 4].map((line) => (
          <rect
            className="fill-label-assistive"
            height={216}
            key={line}
            width={3}
            x={BOARD_X + line * FRET - 1.5}
            y={BOARD_Y}
          />
        ))}
        {STRINGS.map((string) => (
          <g key={string}>
            <line
              className="stroke-label-alternative"
              strokeWidth={stringWidth(string)}
              x1={BOARD_X}
              x2={BOARD_X + 336}
              y1={rowY(stringRow(string))}
              y2={rowY(stringRow(string))}
            />
            <text
              className="fill-label-alternative"
              fontSize={12}
              textAnchor="middle"
              x={10}
              y={rowY(stringRow(string)) + 4}
            >
              {string}
            </text>
          </g>
        ))}
        {to && moves && (
          <>
            <line
              className="stroke-accent"
              strokeWidth={3}
              x1={from.x}
              x2={to.x}
              y1={from.y}
              y2={to.y}
            />
            <circle
              className="fill-background stroke-accent"
              cx={to.x}
              cy={to.y}
              r={16.5}
              strokeWidth={3}
            />
            <text
              className="fill-label-strong"
              fontSize={12}
              fontWeight={700}
              textAnchor="middle"
              x={to.x}
              y={to.y + 4}
            >
              {FINGER_NAME[leadFinger(next.fret)]}
            </text>
          </>
        )}
        <circle className="fill-accent" cx={from.x} cy={from.y} r={20} />
        <text
          className="fill-label-strong"
          fontSize={12}
          fontWeight={700}
          textAnchor="middle"
          x={from.x}
          y={from.y + 4}
        >
          {FINGER_NAME[leadFinger(now.fret)]}
        </text>
      </svg>
      <ol className="grid grid-cols-4 gap-1.5">
        {notes.slice(page, page + PAGE).map((note, index) => {
          const current = page + index === active;
          return (
            <li
              aria-current={current ? "step" : undefined}
              className={cn(
                "flex h-23 flex-col items-center justify-center gap-2 rounded-2xl text-label-strong",
                current ? "bg-accent" : "bg-surface",
              )}
              // biome-ignore lint/suspicious/noArrayIndexKey: 같은 음이 되풀이되는 고정 순서 목록
              key={page + index}
            >
              <span className="font-number text-number">{note.fret}</span>
              <span
                className={cn("text-xs", !current && "text-label-alternative")}
              >
                {note.string}번 줄
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default LeadFretboard;
