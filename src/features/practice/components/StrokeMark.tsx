import type { Stroke } from "@/lib/guitar/music";

// 스트로크 기호(다운 ⊓ · 업 ∨ · 쉼 𝄾) — SVG 안에서 (x, y)를 가운데로 그린다. 색은 currentColor.
interface StrokeMarkProps {
  stroke: Stroke;
  x: number;
  y: number;
  scale?: number;
  className?: string;
}

function StrokeMark({ className, scale = 1, stroke, x, y }: StrokeMarkProps) {
  return (
    <g
      className={className}
      fill="none"
      stroke="currentColor"
      transform={`translate(${x} ${y}) scale(${scale})`}
    >
      {stroke === "down" && (
        <>
          <path d="M-4.2 4.6V-4.2H4.2V4.6" strokeWidth={1.26} />
          <rect
            fill="currentColor"
            height={2.94}
            stroke="none"
            width={9.66}
            x={-4.83}
            y={-4.83}
          />
        </>
      )}
      {stroke === "up" && <path d="M-4.2-5L0 5L4.2-5" strokeWidth={1.26} />}
      {stroke === "rest" && (
        <>
          <circle
            cx={-2.9}
            cy={-4.7}
            fill="currentColor"
            r={2.1}
            stroke="none"
          />
          <path
            d="M-3.75-4.6C-1.35-2.2 1.65-3.4 3.75-6.7L-.45 6.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
          />
        </>
      )}
    </g>
  );
}

export default StrokeMark;
