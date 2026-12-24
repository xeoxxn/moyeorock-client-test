import { Button, Typography } from "@wanteddev/wds";

import StrokeMark from "@/features/practice/components/StrokeMark";
import { cn } from "@/lib/cn";
import { beatLabel, STRUM_PATTERN, type Stroke } from "@/lib/guitar/music";

const LEGEND: { stroke: Stroke; name: string; description: string }[] = [
  {
    description: "굵은 줄에서 얇은 줄로 내려 쳐요",
    name: "다운",
    stroke: "down",
  },
  { description: "얇은 줄에서 굵은 줄로 올려 쳐요", name: "업", stroke: "up" },
  { description: "줄을 치지 않고 손만 움직여요", name: "쉼", stroke: "rest" },
];

function Tile({
  active = false,
  stroke,
}: {
  active?: boolean;
  stroke: Stroke;
}) {
  return (
    <svg
      aria-hidden
      className={cn(
        "w-full rounded-lg",
        active ? "bg-accent" : "bg-press",
        stroke === "rest" ? "text-label-alternative" : "text-label-strong",
      )}
      viewBox="0 0 36 50"
    >
      <StrokeMark scale={2} stroke={stroke} x={18} y={25} />
    </svg>
  );
}

// 16 스트로크 처음 설명(681:14131) — 첫 스트로크 단계에서 한 번 뜨고, "설명 다시 보기"로 다시 연다.
function StrokeIntro({ onStart }: { onStart: () => void }) {
  return (
    <div
      aria-label="스트로크 설명"
      aria-modal
      className="fixed inset-0 z-20 flex flex-col overflow-y-auto bg-static-black/95 px-5 pt-safe-top sm:absolute"
      role="dialog"
    >
      <div className="shrink basis-24" />
      <Typography
        as="h2"
        className="text-center"
        color="semantic.label.strong"
        variant="heading1"
        weight="bold"
      >
        스트로크가 처음인가요?
      </Typography>
      <Typography
        className="mt-2 whitespace-pre-line text-center"
        color="semantic.label.strong"
        variant="body2"
      >
        {
          "오른손으로 줄을 쓸어 치는 거예요.\n아래 기호를 왼쪽부터 차례로 치면 돼요."
        }
      </Typography>
      <div className="mt-10 grid grid-cols-2 gap-2">
        {[0, 4].map((from) => (
          <div
            className="grid grid-cols-4 gap-1 rounded-2xl bg-surface px-2 pt-4 pb-3"
            key={from}
          >
            {STRUM_PATTERN.slice(from, from + 4).map((stroke, offset) => {
              const index = from + offset;
              return (
                <div className="flex flex-col items-center gap-2.5" key={index}>
                  <Tile active={index === 0} stroke={stroke} />
                  <Typography
                    as="span"
                    color={
                      index % 2 === 0
                        ? "semantic.label.strong"
                        : "semantic.label.assistive"
                    }
                    variant="caption1"
                    weight="medium"
                  >
                    {beatLabel(index)}
                  </Typography>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <dl className="mt-8 flex flex-col gap-5 px-4">
        {LEGEND.map((item) => (
          <div className="flex items-center gap-4.5" key={item.name}>
            <div className="w-10 shrink-0">
              <Tile stroke={item.stroke} />
            </div>
            <div>
              <Typography
                as="dt"
                color="semantic.label.strong"
                variant="body1"
                weight="bold"
              >
                {item.name}
              </Typography>
              <Typography
                as="dd"
                color="semantic.label.strong"
                variant="label2"
              >
                {item.description}
              </Typography>
            </div>
          </div>
        ))}
      </dl>
      <div className="mt-auto pt-8 pb-safe-bottom">
        <div className="pb-5">
          <Button fullWidth onClick={onStart} size="large">
            연습 시작
          </Button>
        </div>
      </div>
    </div>
  );
}

export default StrokeIntro;
