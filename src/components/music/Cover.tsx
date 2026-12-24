import Waveform from "@/components/music/Waveform";
import { cn } from "@/lib/cn";

// 코스 표지 — 곡 사진 대신 커버색 + 위쪽 파형 + 왼쪽 아래 곡 제목(Archivo Black)으로 만든 앨범 아트.
// 글자 크기는 커버 폭에 비례해야 해서 컨테이너 쿼리 단위를 쓴다(index.css의 cover-label).

export type CoverTone = "red" | "blue" | "green" | "violet" | "teal";

const TONE_CLASS: Record<CoverTone, string> = {
  blue: "bg-cover-blue",
  green: "bg-cover-green",
  red: "bg-cover-red",
  teal: "bg-cover-teal",
  violet: "bg-cover-violet",
};

interface CoverProps {
  tone: CoverTone;
  title: string;
  /** 크기·모서리는 쓰는 곳이 정한다. */
  className?: string;
}

function Cover({ className, title, tone }: CoverProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "@container relative shrink-0 overflow-hidden",
        TONE_CLASS[tone],
        className,
      )}
    >
      <div className="cover-sheen absolute inset-0" />
      <Waveform className="absolute inset-x-0 top-1/10 h-1/3 w-full text-static-white opacity-55" />
      <span className="cover-label absolute line-clamp-3 whitespace-pre-line break-words text-static-white">
        {/* 앨범 아트처럼 낱말마다 줄을 바꾼다 */}
        {title.split(/\s+/).join("\n")}
      </span>
    </div>
  );
}

export default Cover;
