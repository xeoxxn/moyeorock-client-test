import { type CSSProperties, useMemo } from "react";

import cloud from "@/assets/map/cloud.svg";
import drum from "@/assets/map/drum.svg";
import guitar from "@/assets/map/guitar.svg";
import headphone from "@/assets/map/headphone.svg";
import { MAP_WIDTH, rem } from "@/features/course/mapLayout";
import { cn } from "@/lib/cn";

// 코스 맵 바탕(694:14230 · 694:14520) — 보라 그라데이션 위에 다섯 줄 물결(오선), 별, 흐린 회색 이모지.
// 화면 폭이 달라져도 이모지는 좌우 끝에 걸치고 물결은 폭에 맞춰 늘어난다.
const WAVE =
  "M0 73.85C100-6.15 180 113.85 280 43.85C380-26.15 390 3.85 422 23.85";
const WAVE_GAP = 344;
const WAVE_TOP = 186;
const STAR_GAP = 95;

interface Emoji {
  src: string;
  side: "left" | "right";
  /** 화면 끝에서 이모지 가운데까지 */
  inset: number;
  bottom: number;
  size: number;
  rotate: number;
  className: string;
}

/** 바닥에서부터의 이모지 자리 — 맵이 짧으면 위쪽 것들은 그리지 않는다. */
const EMOJIS: Emoji[] = [
  {
    bottom: 184,
    className: "opacity-14 blur-emoji",
    inset: 50,
    rotate: -18,
    size: 170,
    side: "left",
    src: headphone,
  },
  {
    bottom: 454,
    className: "opacity-16 blur-emoji",
    inset: 72,
    rotate: 12,
    size: 210,
    side: "right",
    src: guitar,
  },
  {
    bottom: 692,
    className: "opacity-26",
    inset: 52,
    rotate: -14,
    size: 92,
    side: "left",
    src: drum,
  },
  {
    bottom: 1232,
    className: "opacity-16 blur-emoji",
    inset: 62,
    rotate: 20,
    size: 140,
    side: "right",
    src: headphone,
  },
];
/** 이 높이마다 같은 이모지 묶음을 되풀이한다 */
const EMOJI_REPEAT = 1400;
const CLOUD_TOP = 136;
/** 맨 위 전체 곡 둘레에는 이모지를 두지 않는다 */
const TOP_CLEAR = 180;

function emojiStyle(emoji: Emoji, repeat: number): CSSProperties {
  return {
    [emoji.side]: rem(emoji.inset - emoji.size / 2),
    bottom: rem(emoji.bottom + repeat * EMOJI_REPEAT - emoji.size / 2),
    height: rem(emoji.size),
    rotate: `${emoji.rotate}deg`,
    width: rem(emoji.size),
  };
}

function MapBackground({ height }: { height: number }) {
  // 큰 화면에선 맵이 화면 높이까지 늘어나므로 넉넉히 그리고 넘치는 건 자른다.
  const drawn = Math.max(height, 1200);
  const waves = Array.from(
    { length: Math.ceil(drawn / WAVE_GAP) },
    (_, index) => WAVE_TOP + index * WAVE_GAP,
  );
  const stars = useMemo(
    () =>
      Array.from({ length: Math.ceil(drawn / STAR_GAP) * 2 }, (_, index) => ({
        // 황금비로 흩어서 줄지어 보이지 않게 한다.
        left: `${((index * 61.8 + 7) % 100).toFixed(1)}%`,
        size: index % 3 === 0 ? 3 : 2,
        top: 150 + index * (STAR_GAP / 2),
      })),
    [drawn],
  );

  return (
    <div
      aria-hidden
      className="stage-map pointer-events-none absolute inset-0 overflow-hidden"
    >
      {waves.map((top) => (
        <svg
          className="absolute inset-x-0 h-40 w-full text-static-white/5"
          fill="none"
          key={top}
          preserveAspectRatio="none"
          style={{ top: rem(top) }}
          viewBox={`0 0 ${MAP_WIDTH} 160`}
        >
          {[0, 1, 2, 3, 4].map((line) => (
            <path
              d={WAVE}
              key={line}
              stroke="currentColor"
              strokeWidth={1.5}
              transform={`translate(-10 ${line * 13})`}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      ))}
      {stars.map((star) => (
        <span
          className="absolute rounded-full bg-static-white/22"
          key={star.top}
          style={{
            height: rem(star.size),
            left: star.left,
            top: rem(star.top),
            width: rem(star.size),
          }}
        />
      ))}
      {[0, 1].flatMap((repeat) =>
        EMOJIS.filter(
          (emoji) => emoji.bottom + repeat * EMOJI_REPEAT < height - TOP_CLEAR,
        ).map((emoji) => (
          <img
            alt=""
            className={cn("absolute max-w-none", emoji.className)}
            key={`${repeat}-${emoji.bottom}`}
            src={emoji.src}
            style={emojiStyle(emoji, repeat)}
          />
        )),
      )}
      <img
        alt=""
        className="absolute right-4.5 size-16 opacity-30"
        src={cloud}
        style={{ top: rem(CLOUD_TOP - 32) }}
      />
    </div>
  );
}

export default MapBackground;
