import {
  ActionArea,
  ActionAreaButton,
  Button,
  Typography,
} from "@wanteddev/wds";
import { useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import NotFoundScreen from "@/app/NotFoundScreen";
import guitar from "@/assets/result/guitar.svg";
import guitarGray from "@/assets/result/guitar-gray.svg";
import note from "@/assets/result/note.svg";
import notes from "@/assets/result/notes.svg";
import notesGray from "@/assets/result/notes-gray.svg";
import AssistButton from "@/components/ui/AssistButton";
import BottomSheet from "@/components/ui/BottomSheet";
import ProgressTrack from "@/components/ui/ProgressTrack";
import ScreenBody from "@/components/ui/ScreenBody";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useScreenHeader } from "@/components/ui/useScreenHeader";
import { getLastRecording } from "@/features/practice/lastRecording";
import { useAudioPlayer } from "@/features/practice/useAudioPlayer";
import { usePracticeTarget } from "@/features/practice/usePracticeTarget";
import { cn } from "@/lib/cn";
import {
  FULL_SONG,
  getResult,
  PASS_SCORE,
  useAppState,
} from "@/lib/course/store";
import type { PerformanceResult } from "@/lib/course/types";

const GAUGE_PATH = "M11 115A104 104 0 0 1 219 115";

function Gauge({ passed, score }: { passed: boolean; score: number }) {
  return (
    <div className="relative mx-auto w-57.5">
      <svg aria-hidden className="w-full" fill="none" viewBox="0 0 230 126">
        <path
          className="stroke-press"
          d={GAUGE_PATH}
          strokeLinecap="round"
          strokeWidth={11}
        />
        <path
          className={passed ? "stroke-accent" : "stroke-status-progress"}
          d={GAUGE_PATH}
          pathLength={100}
          strokeDasharray={`${score} 200`}
          strokeLinecap="round"
          strokeWidth={11}
        />
      </svg>
      <img
        alt=""
        className="absolute inset-x-0 bottom-0 mx-auto size-19"
        src={passed ? guitar : guitarGray}
      />
    </div>
  );
}

function compareText({ previousScore, score }: PerformanceResult): string {
  if (previousScore === undefined) return "첫 연주를\n마쳤어요";
  const diff = score - previousScore;
  if (diff === 0) return "지난 연주와\n점수가 같아요";
  return `지난 연주보다\n${Math.abs(diff)}점 ${diff > 0 ? "올랐어요" : "내려갔어요"}`;
}

interface ScoreBarProps {
  label: string;
  score: number;
  icon: string;
  iconClassName: string;
  barClassName: string;
}

function ScoreBar({
  barClassName,
  icon,
  iconClassName,
  label,
  score,
}: ScoreBarProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <img alt="" className={iconClassName} src={icon} />
      <Typography
        className="pt-2 pb-1"
        color="semantic.label.alternative"
        variant="label2"
      >
        {label}
      </Typography>
      <div className="h-7.5 overflow-hidden rounded-full bg-press">
        <div
          className={cn(
            "flex h-full min-w-16 items-center rounded-full pl-3",
            barClassName,
          )}
          style={{ width: `${score}%` }}
        >
          <Typography as="span" variant="label1" weight="medium">
            {score}점
          </Typography>
        </div>
      </div>
    </div>
  );
}

function Result({
  target,
}: {
  target: NonNullable<ReturnType<typeof usePracticeTarget>>;
}) {
  const { course, key, part, title } = target;
  const navigate = useNavigate();
  const app = useAppState();
  const result = getResult(app, course.id, key, part);
  const [detailOpen, setDetailOpen] = useState(false);
  const recordingUrl = getLastRecording();
  const player = useAudioPlayer(recordingUrl);

  useScreenHeader(
    useMemo(() => <ScreenHeader title={`${title} 결과`} />, [title]),
  );

  // 아직 연주하지 않았는데 주소로 들어온 경우
  if (!result) {
    return <Navigate replace to={`/course/${course.id}`} />;
  }

  const passed = result.score >= PASS_SCORE;
  const fullSong = key === FULL_SONG;
  const lastSection = key === course.sections.length;
  const comment = !passed
    ? result.comment
    : fullSong
      ? "곡 하나를 끝까지 연주했어요"
      : lastSection
        ? "전체 곡 연주가 열렸어요"
        : "다음 구간이 열렸어요";

  const listen = (
    <AssistButton disabled={!recordingUrl} onClick={player.toggle}>
      {player.playing ? "멈추기" : "듣기"}
    </AssistButton>
  );
  const replay = () =>
    navigate(`/course/${course.id}/play/${key}/${part}`, { replace: true });

  return (
    <>
      <ScreenBody className="px-5 pt-3">
        <Gauge passed={passed} score={result.score} />
        <div className="flex flex-col items-center pt-1">
          <p className="font-bold text-4xl/12 text-label-strong">
            {result.score}점
          </p>
          <Typography color="semantic.label.alternative" variant="label2">
            {comment}
          </Typography>
          <div className="pt-4">
            <Button
              color="assistive"
              onClick={() => setDetailOpen(true)}
              size="medium"
              sx={{
                backgroundColor: "var(--color-surface)",
                borderRadius: "999px",
              }}
            >
              채점 내역 보기
            </Button>
          </div>
        </div>
        <Typography
          as="h2"
          className="whitespace-pre-line pt-10"
          color="semantic.label.strong"
          variant="heading1"
          weight="bold"
        >
          {compareText(result)}
        </Typography>
        <div className="flex items-end gap-4 pt-6">
          {result.previousScore !== undefined && (
            <>
              <ScoreBar
                barClassName="bg-label-assistive text-label-strong"
                icon={note}
                iconClassName="size-10"
                label="지난번"
                score={result.previousScore}
              />
              <Typography
                className="pb-1"
                color="semantic.label.alternative"
                variant="label1"
                weight="medium"
              >
                VS
              </Typography>
            </>
          )}
          <ScoreBar
            barClassName={
              passed
                ? "bg-accent text-label-strong"
                : "bg-status-progress text-background"
            }
            icon={passed ? notes : notesGray}
            iconClassName="size-15"
            label="이번"
            score={result.score}
          />
        </div>
      </ScreenBody>

      <div className="shrink-0 pb-safe-bottom">
        {passed ? (
          <div className="grid grid-cols-[2fr_2fr_3fr] gap-2.5 px-5 pt-3 pb-5">
            {listen}
            <AssistButton onClick={replay}>다시</AssistButton>
            <Button
              fullWidth
              onClick={() =>
                navigate(`/course/${course.id}`, {
                  replace: true,
                  state: fullSong
                    ? null
                    : { open: lastSection ? FULL_SONG : Number(key) + 1 },
                })
              }
              size="large"
            >
              {fullSong ? "코스 맵" : lastSection ? "전체 곡" : "다음 구간"}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 px-5 pt-3 pb-5">
            {listen}
            <AssistButton onClick={replay}>다시 연주</AssistButton>
            <div className="col-span-2">
              <Button
                fullWidth
                onClick={() =>
                  navigate(
                    fullSong
                      ? `/course/${course.id}`
                      : `/course/${course.id}/practice/${key}/${part}`,
                    { replace: true },
                  )
                }
                size="large"
              >
                {fullSong ? "구간 연습하러 가기" : "파트별 연습부터 다시"}
              </Button>
            </div>
          </div>
        )}
      </div>

      <BottomSheet
        footer={
          <ActionArea variant="strong">
            <ActionAreaButton
              onClick={() => setDetailOpen(false)}
              sx={{
                backgroundColor: "var(--color-press)",
                color: "var(--color-label-strong)",
              }}
              variant="main"
            >
              닫기
            </ActionAreaButton>
          </ActionArea>
        }
        onOpenChange={setDetailOpen}
        open={detailOpen}
        title="채점 내역"
      >
        <dl className="flex flex-col gap-5">
          {result.items.map((item) => (
            <div key={item.label}>
              <div className="flex justify-between pb-2 text-label-strong">
                <Typography as="dt" variant="body2">
                  {item.label}
                </Typography>
                <Typography as="dd" variant="body2" weight="bold">
                  {item.score}점
                </Typography>
              </div>
              <ProgressTrack
                barClassName={
                  item.score >= PASS_SCORE
                    ? "bg-label-strong"
                    : "bg-status-progress"
                }
                className="h-1.5 bg-press"
                label={item.label}
                value={item.score / 100}
              />
            </div>
          ))}
        </dl>
      </BottomSheet>
    </>
  );
}

// 21 통과(681:15005) · 22 다시 연습(681:15175) · 23·24 채점 내역 시트(708:14600 · 708:14839)
function ResultScreen() {
  const target = usePracticeTarget();
  return target ? <Result target={target} /> : <NotFoundScreen />;
}

export default ResultScreen;
