import handC from "@/assets/chord/hand-c.png";
import { stringRow, stringWidth } from "@/features/practice/fretboardLayout";
import { type Chord, FINGER_NAME, STRINGS } from "@/lib/guitar/music";

// 코드 잡는 자리 — ChordBoard는 코드 연습(11~15)의 큰 지판, ChordCard는 스트로크 연습의 "지금/다음" 카드.
// 둘 다 Board로 그린다. 왼쪽 굵은 흰 막대가 너트(1프렛 시작)이고 ×는 치지 않는 줄, ○는 그냥 치는 줄이다.

interface BoardProps {
  chord: Chord;
  x: number;
  y: number;
  width: number;
  height: number;
  /** 프렛 한 칸 폭과 손가락 점 반지름 */
  fretWidth: number;
  dotRadius: number;
  markerX: number;
  numbered: boolean;
  muted?: boolean;
}

function Board({
  chord,
  dotRadius,
  fretWidth,
  height,
  markerX,
  muted = false,
  numbered,
  width,
  x,
  y,
}: BoardProps) {
  // 줄은 위아래로 반지름만큼 들어간 자리에 여섯 개
  const inset = (height * 12) / 174;
  const gap = (height - inset * 2) / 5;
  const lineScale = height / 174;
  const rowY = (row: number) => y + inset + row * gap;
  const nut = 7 * Math.max(lineScale, 0.6);
  const markerSize = Math.max(6 * lineScale, 3.2);

  return (
    <g>
      <rect className="fill-press" height={height} width={width} x={x} y={y} />
      {[1, 2, 3].map((fret) => (
        <rect
          className="fill-label-assistive"
          height={height}
          key={fret}
          width={3 * Math.max(lineScale, 0.6)}
          x={x + fret * fretWidth - 2}
          y={y}
        />
      ))}
      {STRINGS.map((string) => (
        <line
          className="stroke-label-alternative"
          key={string}
          strokeWidth={stringWidth(string, Math.max(lineScale, 0.6))}
          x1={x}
          x2={x + width}
          y1={rowY(stringRow(string))}
          y2={rowY(stringRow(string))}
        />
      ))}
      <rect
        className="fill-label-strong"
        height={height}
        width={nut}
        x={x}
        y={y}
      />
      {chord.open.map((string) => (
        <circle
          className="stroke-label-alternative"
          cx={markerX}
          cy={rowY(stringRow(string))}
          fill="none"
          key={string}
          r={markerSize}
        />
      ))}
      {chord.muted.map((string) => (
        <path
          className="stroke-label-alternative"
          d={`M${markerX - markerSize * 0.7} ${rowY(stringRow(string)) - markerSize * 0.7}l${markerSize * 1.4} ${markerSize * 1.4}m0 ${-markerSize * 1.4}l${-markerSize * 1.4} ${markerSize * 1.4}`}
          key={string}
        />
      ))}
      {chord.fingers.map(({ finger, fret, string }) => {
        const cx = x + (fret - 0.5) * fretWidth;
        const cy = rowY(stringRow(string));
        return (
          <g key={string}>
            <circle
              className={muted ? "fill-label-assistive" : "fill-accent"}
              cx={cx}
              cy={cy}
              r={dotRadius}
            />
            {numbered && (
              <text
                className="fill-label-strong font-number"
                dominantBaseline="central"
                fontSize={dotRadius * 0.95}
                textAnchor="middle"
                x={cx}
                y={cy}
              >
                {finger}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

const WIDTH = 362;
const BOARD_TOP = 18;
const FRET = 100;
const BOARD_X = 34;

interface ChordBoardProps {
  chord: Chord;
  /** 손가락 예시(12) — 번호와 손가락 이름을 보이고, 손 그림이 있는 코드는 손도 겹쳐 보인다 */
  showFingers: boolean;
}

export function ChordBoard({ chord, showFingers }: ChordBoardProps) {
  // 손 그림은 C 코드 것만 받았다. 다른 코드는 번호와 손가락 이름으로 알려 준다.
  const showHand = showFingers && chord.name === "C";
  const height = showHand ? 313 : showFingers ? 222 : BOARD_TOP + 174;
  const used = [...new Set(chord.fingers.map((item) => item.finger))].sort();

  return (
    <svg
      aria-label={`${chord.name} 코드: ${chord.fingers
        .map(
          (item) =>
            `${item.string}번 줄 ${item.fret}프렛 ${FINGER_NAME[item.finger]}`,
        )
        .join(", ")}`}
      className="w-full"
      role="img"
      viewBox={`0 0 ${WIDTH} ${height}`}
    >
      {[1, 2, 3].map((fret) => (
        <text
          className="fill-label-alternative"
          fontSize={12}
          key={fret}
          textAnchor="middle"
          x={BOARD_X + (fret - 0.5) * FRET}
          y={12}
        >
          {fret}프렛
        </text>
      ))}
      <Board
        chord={chord}
        dotRadius={showHand ? 0 : 15}
        fretWidth={FRET}
        height={174}
        markerX={15}
        numbered={showFingers && !showHand}
        width={WIDTH - BOARD_X}
        x={BOARD_X}
        y={BOARD_TOP}
      />
      {showHand && (
        <>
          <image height={300} href={handC} width={WIDTH} y={BOARD_TOP - 5} />
          {chord.fingers.map(({ finger, fret, string }) => (
            <g key={string}>
              <circle
                className="fill-accent"
                cx={BOARD_X + (fret - 0.5) * FRET}
                cy={BOARD_TOP + 12 + stringRow(string) * 30}
                r={15}
              />
              <text
                className="fill-label-strong font-number"
                dominantBaseline="central"
                fontSize={14}
                textAnchor="middle"
                x={BOARD_X + (fret - 0.5) * FRET}
                y={BOARD_TOP + 12 + stringRow(string) * 30}
              >
                {finger}
              </text>
            </g>
          ))}
          {/* 손 그림의 손가락 위 자리 */}
          {[
            { name: "검지", x: 93, y: 212 },
            { name: "중지", x: 178, y: 194 },
            { name: "약지", x: 250, y: 178 },
          ].map((label) => (
            <text
              className="fill-background"
              fontSize={12}
              fontWeight={500}
              key={label.name}
              textAnchor="middle"
              x={label.x}
              y={label.y}
            >
              {label.name}
            </text>
          ))}
        </>
      )}
      {showFingers && !showHand && (
        <text
          className="fill-label-alternative"
          fontSize={13}
          textAnchor="middle"
          x={WIDTH / 2}
          y={215}
        >
          {used.map((finger) => `${finger} ${FINGER_NAME[finger]}`).join(" · ")}
        </text>
      )}
    </svg>
  );
}

const CARD_LAYOUT = {
  /** 17-D의 똑같은 두 장 */
  half: {
    board: {
      dotRadius: 6.7,
      fretWidth: 45,
      height: 76,
      markerX: 16,
      width: 135,
      x: 26,
      y: 38,
    },
    height: 126,
    padding: 14,
    titleY: 24,
    width: 175,
  },
  /** 17-C의 큰 "지금" */
  large: {
    board: {
      dotRadius: 10,
      fretWidth: 56.7,
      height: 102,
      markerX: 18,
      width: 170,
      x: 28,
      y: 40,
    },
    height: 156,
    padding: 16,
    titleY: 26,
    width: 214,
  },
  /** 17-C의 작은 "다음" */
  small: {
    board: {
      dotRadius: 6,
      fretWidth: 34,
      height: 68,
      markerX: 14,
      width: 102,
      x: 24,
      y: 58,
    },
    height: 156,
    padding: 14,
    titleY: 26,
    width: 140,
  },
} as const;

interface ChordCardProps {
  chord: Chord;
  size: keyof typeof CARD_LAYOUT;
  now?: boolean;
}

export function ChordCard({ chord, now = false, size }: ChordCardProps) {
  const layout = CARD_LAYOUT[size];
  const label = now ? "지금" : "다음";
  return (
    <svg
      aria-label={`${label} ${chord.name} 코드`}
      className="w-full"
      role="img"
      viewBox={`0 0 ${layout.width} ${layout.height}`}
    >
      <rect
        className="fill-surface"
        height={layout.height}
        rx={16}
        width={layout.width}
      />
      <text
        className="fill-label-alternative"
        fontSize={12}
        x={layout.padding}
        y={layout.titleY - 1}
      >
        {label}
      </text>
      <text
        className={
          now ? "fill-accent font-number" : "fill-label-strong font-number"
        }
        fontSize={18}
        textAnchor="end"
        x={layout.width - layout.padding}
        y={layout.titleY + 1}
      >
        {chord.name}
      </text>
      <Board chord={chord} muted={!now} numbered {...layout.board} />
    </svg>
  );
}
