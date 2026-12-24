import { SegmentedControl, SegmentedControlItem } from "@wanteddev/wds";

import { stringWidth } from "@/features/practice/fretboardLayout";
import { cn } from "@/lib/cn";
import {
  FINGER_NAME,
  type LeadNote,
  leadFinger,
  STRINGS,
} from "@/lib/guitar/music";

// 18-A 흐르는 타브(735:14900) — 막대가 흰 선에 닿을 때 친다. 타브 표기대로 1번 줄이 위다.
const WIDTH = 402;
const HEIGHT = 250;
const HIT_X = 84;
const NOTE_GAP = 72;
const NOTES_PER_BAR = 4;
const rowY = (string: number) => 66 + (string - 1) * 30;

export const SPEEDS = ["60", "80", "100", "120"] as const;
export type Speed = (typeof SPEEDS)[number];

interface LeadTabProps {
  notes: LeadNote[];
  /** 지금 위치(4분음표) */
  position: number;
  speed: Speed;
  onSpeedChange: (speed: Speed) => void;
}

function LeadTab({ notes, onSpeedChange, position, speed }: LeadTabProps) {
  const active = Math.min(Math.floor(position), notes.length - 1);
  const now = notes[active];
  const noteX = (index: number) => HIT_X + (index - position) * NOTE_GAP;
  // 설명은 음 아래에 둔다. 1번 줄이면 2번 줄의 음을 덮지 않게 더 내리고, 굵은 줄이면 넘치지 않게 위에 둔다.
  const tipY =
    now.string > 4
      ? rowY(now.string) - 49
      : Math.max(rowY(now.string), rowY(2)) + 49;

  return (
    <div className="flex flex-col gap-3">
      <svg
        aria-label={`지금 ${now.string}번 줄 ${now.fret}프렛`}
        className="mb-1 w-full"
        role="img"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      >
        <rect className="fill-surface" height={HEIGHT} width={WIDTH} />
        {STRINGS.map((string) => (
          <line
            className="stroke-label-assistive"
            key={string}
            strokeWidth={stringWidth(string)}
            x1={32}
            x2={WIDTH}
            y1={rowY(string)}
            y2={rowY(string)}
          />
        ))}
        {notes.map(
          (_, index) =>
            index > 0 &&
            index % NOTES_PER_BAR === 0 && (
              <line
                className="stroke-label-alternative"
                // biome-ignore lint/suspicious/noArrayIndexKey: 고정 순서 마디 선
                key={index}
                x1={noteX(index) - 4}
                x2={noteX(index) - 4}
                y1={rowY(1)}
                y2={rowY(6)}
              />
            ),
        )}
        {notes.map((note, index) => {
          const x = noteX(index);
          const y = rowY(note.string);
          const current = index === active;
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: 같은 음이 되풀이되는 고정 순서 목록
            <g className={cn(index < active && "opacity-40")} key={index}>
              <rect
                className={
                  current
                    ? "fill-accent"
                    : "fill-press stroke-label-alternative"
                }
                height={28}
                rx={14}
                width={64}
                x={x}
                y={y - 14}
              />
              <text
                className="fill-label-strong font-number"
                dominantBaseline="central"
                fontSize={14}
                x={x + 9}
                y={y}
              >
                {note.fret}
              </text>
              <text
                className={cn(
                  current ? "fill-accent" : "fill-label-alternative",
                )}
                fontSize={12}
                fontWeight={500}
                x={x + 3}
                y={31}
              >
                {FINGER_NAME[leadFinger(note.fret)]}
              </text>
            </g>
          );
        })}
        {/* 왼쪽으로 지나간 음이 줄 번호를 덮지 않게 번호 자리를 가린다 */}
        <rect className="fill-surface" height={HEIGHT} width={32} />
        {STRINGS.map((string) => (
          <text
            className="fill-label-alternative"
            fontSize={12}
            key={string}
            textAnchor="middle"
            x={18}
            y={rowY(string) + 4}
          >
            {string}
          </text>
        ))}
        <rect
          className="fill-label-strong"
          height={196}
          width={3}
          x={HIT_X - 1.5}
          y={40}
        />
        <rect
          className="fill-label-strong"
          height={30}
          rx={15}
          width={104}
          x={52}
          y={tipY - 15}
        />
        <text
          className="fill-background"
          fontSize={13}
          fontWeight={700}
          textAnchor="middle"
          x={104}
          y={tipY + 4.5}
        >
          {now.string}번 줄 {now.fret}프렛
        </text>
      </svg>
      <div className="flex flex-col gap-3.5 px-5">
        {/* 두 마디 전체에서 지금 어디인지 */}
        <svg aria-hidden className="w-full" viewBox="0 0 362 48">
          <rect className="fill-surface" height={48} rx={12} width={362} />
          {notes.map((note, index) => (
            <rect
              className={
                index === active ? "fill-accent" : "fill-label-assistive"
              }
              height={5}
              // biome-ignore lint/suspicious/noArrayIndexKey: 같은 음이 되풀이되는 고정 순서 목록
              key={index}
              rx={2.5}
              width={34}
              x={16 + index * 42}
              y={1 + note.string * 6.6}
            />
          ))}
        </svg>
        <SegmentedControl
          onValueChange={(value) => onSpeedChange(value as Speed)}
          size="medium"
          value={speed}
        >
          {SPEEDS.map((value) => (
            <SegmentedControlItem key={value} value={value}>
              {value}%
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
    </div>
  );
}

export default LeadTab;
