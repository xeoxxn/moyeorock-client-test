import { Typography, useToast } from "@wanteddev/wds";
import { IconCheckThick, IconPause, IconPlay } from "@wanteddev/wds-icon";
import { type ReactNode, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import NotFoundScreen from "@/app/NotFoundScreen";
import ScreenBody from "@/components/ui/ScreenBody";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useScreenHeader } from "@/components/ui/useScreenHeader";
import RecordButton from "@/features/practice/components/RecordButton";
import StepTitle from "@/features/practice/components/StepTitle";
import { setLastRecording } from "@/features/practice/lastRecording";
import { useAudioPlayer } from "@/features/practice/useAudioPlayer";
import { usePlayhead } from "@/features/practice/usePlayhead";
import { usePracticeTarget } from "@/features/practice/usePracticeTarget";
import {
  type Recording,
  toPeaks,
  useRecorder,
} from "@/features/practice/useRecorder";
import { cn } from "@/lib/cn";
import { gradePerformance } from "@/lib/course/grading";
import { barRange, getPreviousScore, saveResult } from "@/lib/course/store";
import { formatTime } from "@/lib/format";
import { BASE_BPM, EIGHTHS_PER_BAR } from "@/lib/guitar/music";

const BAR_COUNT = 54;
const BARS_PER_PAGE = 4;
const NOTES_PER_BAR = 4;

/** 녹음 전 자리만 보여 주는 잔잔한 막대 */
const IDLE_PEAKS = Array.from(
  { length: BAR_COUNT },
  (_, index) => 0.2 + 0.16 * Math.abs(Math.sin(index * 0.9)),
);

interface SideButtonProps {
  icon: ReactNode;
  label: string;
  primary?: boolean;
  disabled: boolean;
  onClick: () => void;
}

function SideButton({
  disabled,
  icon,
  label,
  onClick,
  primary = false,
}: SideButtonProps) {
  return (
    <button
      className={cn(
        "flex size-20 flex-col items-center justify-center gap-1.5 rounded-3xl text-label-strong transition-transform active:scale-95 disabled:text-label-assistive disabled:opacity-60",
        primary && !disabled ? "bg-accent" : "bg-press",
      )}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {icon}
      <Typography as="span" variant="label1" weight="medium">
        {label}
      </Typography>
    </button>
  );
}

function Performance({
  target,
}: {
  target: NonNullable<ReturnType<typeof usePracticeTarget>>;
}) {
  const { course, key, part, section, title } = target;
  const navigate = useNavigate();
  const toast = useToast();
  const [state, setState] = useState<"idle" | "recording" | "done">("idle");
  const [recording, setRecording] = useState<Recording | null>(null);
  const [durationSec, setDurationSec] = useState(0);
  const starting = useRef(false);
  const startedAt = useRef(0);
  const recorder = useRecorder(BAR_COUNT);
  const player = useAudioPlayer(recording?.url ?? null);
  const playhead = usePlayhead({
    bpm: BASE_BPM,
    eighthsPerUnit: 1,
    total: section.chords.length * EIGHTHS_PER_BAR,
  });

  useScreenHeader(
    useMemo(
      () => (
        <ScreenHeader
          title={title === "전체 곡" ? "전체 곡 연주" : `${title} 연주`}
        />
      ),
      [title],
    ),
  );

  const finish = async () => {
    playhead.stop();
    setDurationSec((performance.now() - startedAt.current) / 1000);
    setState("done");
    const result = await recorder.stop();
    setRecording(result);
    setLastRecording(result?.url ?? null);
  };

  const toggleRecording = async () => {
    if (state === "recording") {
      await finish();
      return;
    }
    if (starting.current) return;
    starting.current = true;
    player.stop();
    const micOn = await recorder.start();
    starting.current = false;
    if (!micOn) {
      toast({ content: "마이크 없이 이어가요. 소리는 녹음되지 않아요" });
    }
    setRecording(null);
    startedAt.current = performance.now();
    setState("recording");
    // 마지막 마디까지 가면 저절로 멈춘다.
    playhead.start(finish);
  };

  const grade = () => {
    saveResult(
      course.id,
      key,
      part,
      gradePerformance(part, getPreviousScore(course.id, key, part)),
    );
    navigate(`/course/${course.id}/result/${key}/${part}`, { replace: true });
  };

  const bar = Math.floor(playhead.position / EIGHTHS_PER_BAR);
  const page = Math.floor(bar / BARS_PER_PAGE) * BARS_PER_PAGE;
  const done = state === "done";
  const live = state === "recording" && recorder.levels.length > 0;
  const peaks = live
    ? toPeaks(recorder.levels, BAR_COUNT)
    : (done && recording?.peaks) || IDLE_PEAKS;
  const elapsed = done ? durationSec : (playhead.position * 30) / BASE_BPM;

  return (
    <>
      <ScreenBody className="flex flex-col gap-8 px-5 pt-4">
        <StepTitle
          description={
            part === "backing"
              ? "배운 코드와 스트로크로 이어서 쳐요"
              : "배운 멜로디를 이어서 쳐요"
          }
          title={barRange(section)}
        />
        <ol className="grid grid-cols-4 gap-1.5">
          {section.chords
            .slice(page, page + BARS_PER_PAGE)
            .map((chord, index) => {
              const barIndex = page + index;
              return (
                <li
                  className={cn(
                    "flex h-23 flex-col items-center justify-center gap-2 rounded-2xl text-label-strong",
                    !done && barIndex === bar ? "bg-accent" : "bg-surface",
                  )}
                  key={barIndex}
                >
                  <span
                    className={cn(
                      "font-number",
                      part === "backing" ? "text-number" : "text-base/6.5",
                    )}
                  >
                    {part === "backing"
                      ? chord
                      : section.melody
                          .slice(
                            barIndex * NOTES_PER_BAR,
                            (barIndex + 1) * NOTES_PER_BAR,
                          )
                          .map((note) => note.fret)
                          .join(" ")}
                  </span>
                  <span
                    className={cn(
                      "text-xs",
                      (done || barIndex !== bar) && "text-label-alternative",
                    )}
                  >
                    {section.startBar + barIndex}마디
                  </span>
                </li>
              );
            })}
        </ol>
        <div className="flex h-55 flex-col justify-between rounded-2xl bg-surface p-5">
          <svg aria-hidden className="mt-4 w-full" viewBox="0 0 322 110">
            {peaks.map((peak, index) => {
              const height = Math.max(4, peak * 110);
              return (
                <rect
                  className={
                    live || (done && recording)
                      ? "fill-label-strong"
                      : "fill-press"
                  }
                  height={height}
                  // biome-ignore lint/suspicious/noArrayIndexKey: 고정 개수 파형 막대
                  key={index}
                  rx={1.5}
                  width={3}
                  x={index * 6}
                  y={55 - height / 2}
                />
              );
            })}
          </svg>
          {state === "idle" ? (
            <Typography
              align="center"
              color="semantic.label.alternative"
              variant="label2"
            >
              녹음을 시작하면 소리가 여기 보여요
            </Typography>
          ) : (
            <div className="flex justify-between text-label-alternative">
              <Typography as="span" variant="label2">
                {done ? "0:00" : formatTime(elapsed)}
              </Typography>
              {done && (
                <Typography as="span" variant="label2">
                  {formatTime(elapsed)}
                </Typography>
              )}
            </div>
          )}
        </div>
      </ScreenBody>
      <div className="shrink-0 pb-safe-bottom">
        <div className="flex items-start justify-between px-9 pt-3 pb-12">
          <SideButton
            disabled={!done || !recording}
            icon={
              player.playing ? (
                <IconPause className="size-6" />
              ) : (
                <IconPlay className="size-6" />
              )
            }
            label={player.playing ? "멈춤" : "듣기"}
            onClick={player.toggle}
          />
          <div className="flex flex-col items-center gap-2.5">
            <RecordButton
              onClick={toggleRecording}
              quiet={done}
              recording={state === "recording"}
            />
            <Typography
              as="span"
              color="semantic.label.strong"
              variant="label1"
              weight="medium"
            >
              {done ? "다시 녹음" : state === "recording" ? "멈추기" : "녹음"}
            </Typography>
          </div>
          <SideButton
            disabled={!done}
            icon={<IconCheckThick className="size-6" />}
            label="채점"
            onClick={grade}
            primary
          />
        </div>
      </div>
    </>
  );
}

// 19 구간 연주(681:14724) · 20 녹음 완료(681:14865). 전체 곡 연주도 같은 화면을 쓴다.
function PerformanceScreen() {
  const target = usePracticeTarget();
  return target ? <Performance target={target} /> : <NotFoundScreen />;
}

export default PerformanceScreen;
