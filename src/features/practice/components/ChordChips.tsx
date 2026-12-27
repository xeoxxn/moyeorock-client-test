import { cn } from "@/lib/cn";
import type { ChordName } from "@/lib/guitar/music";

/** 구간의 코드 진행 — 지금 코드만 주홍 */
interface ChordChipsProps {
  chords: ChordName[];
  currentIndex: number;
}

function ChordChips({ chords, currentIndex }: ChordChipsProps) {
  return (
    <ol className="flex justify-center gap-3.5">
      {chords.map((chord, index) => (
        <li
          aria-current={index === currentIndex ? "step" : undefined}
          className={cn(
            "flex size-12 items-center justify-center rounded-full font-number text-base",
            index === currentIndex
              ? "bg-accent text-label-strong"
              : "bg-surface text-label-assistive",
          )}
          // biome-ignore lint/suspicious/noArrayIndexKey: 같은 코드가 두 번 나올 수 있는 고정 순서 목록
          key={index}
        >
          {chord}
        </li>
      ))}
    </ol>
  );
}

export default ChordChips;
