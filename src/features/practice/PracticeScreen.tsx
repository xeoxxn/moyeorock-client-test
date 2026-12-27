import { useToast } from "@wanteddev/wds";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import NotFoundScreen from "@/app/NotFoundScreen";
import AssistButton from "@/components/ui/AssistButton";
import ScreenBody from "@/components/ui/ScreenBody";
import { useScreenHeader } from "@/components/ui/useScreenHeader";
import { ChordBoard } from "@/features/practice/components/ChordBoard";
import ChordChanges from "@/features/practice/components/ChordChanges";
import ChordChips from "@/features/practice/components/ChordChips";
import FeedbackSheet from "@/features/practice/components/FeedbackSheet";
import LeadFretboard from "@/features/practice/components/LeadFretboard";
import LeadScore from "@/features/practice/components/LeadScore";
import LeadTab, { type Speed } from "@/features/practice/components/LeadTab";
import PracticeHeader from "@/features/practice/components/PracticeHeader";
import RecordPanel from "@/features/practice/components/RecordPanel";
import StepTitle from "@/features/practice/components/StepTitle";
import StrokeIntro from "@/features/practice/components/StrokeIntro";
import StrumBlocks from "@/features/practice/components/StrumBlocks";
import StrumHand from "@/features/practice/components/StrumHand";
import StrumScore from "@/features/practice/components/StrumScore";
import { LOW_STRING_PLACE } from "@/features/practice/fretboardLayout";
import {
  createPracticeSteps,
  type LeadView,
  type PracticeStep,
  type StrumView,
} from "@/features/practice/practiceSteps";
import { usePlayhead } from "@/features/practice/usePlayhead";
import { usePracticeTarget } from "@/features/practice/usePracticeTarget";
import { useRecorder } from "@/features/practice/useRecorder";
import {
  gradeChord,
  gradeMelody,
  gradeStrumming,
  type StepFeedback,
} from "@/lib/course/grading";
import { markStrokeIntroSeen, useAppState } from "@/lib/course/store";
import type { Section } from "@/lib/course/types";
import {
  BASE_BPM,
  type Chord,
  EIGHTHS_PER_BAR,
  getChord,
} from "@/lib/guitar/music";
import { playMelody, playStrumming } from "@/lib/guitar/sound";

const STRUM_TITLE: Record<StrumView, [title: string, description: string]> = {
  blocks: ["선에 닿을 때 쳐 보세요", "블록이 덮은 줄만 쳐요"],
  changes: ["코드가 바뀌는 때를 보세요", "세로선이 지나가는 박자에 맞춰 쳐요"],
  hand: ["손은 계속 움직여요", "빈 동그라미에서는 줄을 치지 않고 지나가요"],
  score: ["악보를 보고 쳐 보세요", ""],
};

const LEAD_TITLE: Record<LeadView, [title: string, description: string]> = {
  fretboard: ["지금 누를 곳을 보세요", "빨간 원을 치고 나면 빈 원으로 옮겨요"],
  score: ["악보를 보고 쳐 보세요", "위는 오선보, 아래는 타브 악보예요"],
  tab: [
    "선에 닿을 때 쳐 보세요",
    "숫자는 프렛, 막대 길이는 소리를 내는 길이에요",
  ],
};

function chordHint(chord: Chord): string {
  const [first] = chord.muted;
  if (first === undefined) return "모든 줄을 위에서 아래로 쳐요";
  return chord.muted.length === 1
    ? `×가 붙은 ${LOW_STRING_PLACE} 6번 줄은 빼고 5번 줄부터 쳐요`
    : `×가 붙은 6번, 5번 줄은 빼고 4번 줄부터 쳐요`;
}

interface StepProps {
  step: PracticeStep;
  section: Section;
  nextLabel: string;
  onNext: () => void;
}

// 한 단계 — 그림(단계마다 다름) + 보조 버튼 + 녹음 자리. 녹음을 멈추거나 박자가 끝까지 가면 채점 시트를 연다.
function StepView({ nextLabel, onNext, section, step }: StepProps) {
  const toast = useToast();
  const { strokeIntroSeen } = useAppState();
  const [introOpen, setIntroOpen] = useState(
    step.kind === "strum" && !strokeIntroSeen,
  );
  const [showFingers, setShowFingers] = useState(false);
  const [speed, setSpeed] = useState<Speed>("100");
  const [mode, setMode] = useState<"idle" | "example" | "recording">("idle");
  const [micOn, setMicOn] = useState(false);
  const [feedback, setFeedback] = useState<StepFeedback | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const recorder = useRecorder(1);
  const stopSound = useRef<(() => void) | null>(null);
  // 마이크 권한을 묻는 동안 두 번 눌리지 않게
  const starting = useRef(false);

  const isLead = step.kind === "lead";
  const bpm =
    isLead && step.view === "tab" ? (BASE_BPM * Number(speed)) / 100 : BASE_BPM;
  const total = isLead
    ? step.notes.length
    : section.chords.length * EIGHTHS_PER_BAR;
  const playhead = usePlayhead({ bpm, eighthsPerUnit: isLead ? 2 : 1, total });
  const { position, running } = playhead;

  useEffect(() => () => stopSound.current?.(), []);

  const stopExample = () => {
    stopSound.current?.();
    stopSound.current = null;
    playhead.stop();
    setMode("idle");
  };

  const toggleExample = () => {
    if (mode === "example") {
      stopExample();
      return;
    }
    stopSound.current = isLead
      ? playMelody(step.notes, bpm)
      : playStrumming(section.chords.map(getChord), bpm);
    setMode("example");
    playhead.start(() => {
      stopSound.current = null;
      setMode("idle");
    });
  };

  const finishRecording = async () => {
    playhead.stop();
    setMode("idle");
    const recording = await recorder.stop();
    // 단계 연습의 녹음은 채점에만 쓰고 남기지 않는다.
    if (recording) URL.revokeObjectURL(recording.url);
    setFeedback(
      step.kind === "chord"
        ? gradeChord(getChord(step.chord), step.next)
        : isLead
          ? gradeMelody()
          : gradeStrumming(),
    );
    setSheetOpen(true);
  };

  const toggleRecording = async () => {
    if (mode === "recording") {
      await finishRecording();
      return;
    }
    if (starting.current) return;
    starting.current = true;
    if (mode === "example") stopExample();
    const on = await recorder.start();
    starting.current = false;
    setMicOn(on);
    if (!on) toast({ content: "마이크 없이 이어가요. 소리는 듣지 못해요" });
    setMode("recording");
    if (step.kind !== "chord") playhead.start(finishRecording);
  };

  const recording = mode === "recording";
  const bar = Math.min(
    Math.floor(position / EIGHTHS_PER_BAR),
    section.chords.length - 1,
  );
  const slot = running ? Math.floor(position) % EIGHTHS_PER_BAR : null;
  const exampleButton = (
    <AssistButton disabled={recording} onClick={toggleExample}>
      {mode === "example" ? "멈추기" : "예시 듣기"}
    </AssistButton>
  );

  let content: ReactNode;
  if (step.kind === "chord") {
    const chord = getChord(step.chord);
    content = (
      <>
        <ChordChips
          chords={section.chords}
          currentIndex={section.chords.indexOf(step.chord)}
        />
        <StepTitle
          description={chordHint(chord)}
          title={`${chord.name} 코드를 잡아 보세요`}
        />
        <div className="px-5 pt-2">
          <ChordBoard chord={chord} showFingers={showFingers} />
        </div>
        <div className="mx-auto w-50">
          <AssistButton onClick={() => setShowFingers(!showFingers)}>
            손가락 예시 {showFingers ? "숨기기" : "보기"}
          </AssistButton>
        </div>
      </>
    );
  } else if (step.kind === "strum") {
    const [title, description] = STRUM_TITLE[step.view];
    // 악보는 두 마디씩 넘긴다.
    const page = Math.floor(bar / 2) * 2;
    const pageChords = section.chords.slice(page, page + 2);
    content = (
      <>
        {(step.view === "hand" || step.view === "score") && (
          <ChordChips chords={section.chords} currentIndex={bar} />
        )}
        <StepTitle
          description={
            description ||
            `${pageChords[0]} 코드에서 ${pageChords[1]} 코드로 이어서 쳐요`
          }
          title={title}
        />
        {step.view === "hand" && <StrumHand activeSlot={slot} />}
        {step.view === "score" && (
          <div className="flex flex-col gap-2 px-5">
            {pageChords.map((chord, index) => (
              <StrumScore
                activeSlot={page + index === bar ? slot : null}
                bar={section.startBar + page + index}
                chord={chord}
                current={page + index === bar}
                // biome-ignore lint/suspicious/noArrayIndexKey: 고정 순서 마디 목록
                key={page + index}
              />
            ))}
          </div>
        )}
        {step.view === "changes" && (
          <ChordChanges
            chords={section.chords}
            playing={running}
            position={position}
          />
        )}
        {step.view === "blocks" && (
          <StrumBlocks chords={section.chords} position={position} />
        )}
        <div className="grid grid-cols-2 gap-3 px-5">
          {exampleButton}
          <AssistButton
            disabled={recording}
            onClick={() => {
              if (mode === "example") stopExample();
              setIntroOpen(true);
            }}
          >
            설명 다시 보기
          </AssistButton>
        </div>
      </>
    );
  } else {
    const [title, description] = LEAD_TITLE[step.view];
    const active = Math.min(Math.floor(position), step.notes.length - 1);
    content = (
      <>
        <StepTitle description={description} title={title} />
        {step.view === "fretboard" && (
          <div className="pt-3">
            <LeadFretboard active={active} notes={step.notes} />
          </div>
        )}
        {step.view === "score" && (
          <div className="flex flex-col gap-2.5 px-5 pt-1">
            {[0, 1].map((index) => (
              <LeadScore
                active={Math.floor(active / 4) === index ? active % 4 : null}
                bar={step.startBar + index}
                key={index}
                notes={step.notes.slice(index * 4, (index + 1) * 4)}
              />
            ))}
          </div>
        )}
        {step.view === "tab" && (
          <div className="pt-1">
            <LeadTab
              notes={step.notes}
              onSpeedChange={(next) => {
                // 빠르기를 바꾸면 듣던 예시는 멈춘다. 녹음 중에는 바꾸지 않는다.
                if (recording) return;
                if (mode === "example") stopExample();
                setSpeed(next);
              }}
              position={position}
              speed={speed}
            />
          </div>
        )}
        <div className="mx-auto w-50">{exampleButton}</div>
      </>
    );
  }

  return (
    <>
      <ScreenBody className="flex flex-col gap-4 pt-2">{content}</ScreenBody>
      <RecordPanel
        caption={
          step.kind === "chord"
            ? recording
              ? "듣고 있어요"
              : "버튼을 누르고 코드를 쳐 보세요"
            : recording
              ? "박자에 맞춰 치고 있어요"
              : "버튼을 누르고 쳐 보세요"
        }
        level={micOn ? recorder.level : null}
        onClick={toggleRecording}
        progress={step.kind === "chord" ? undefined : position / total}
        recording={recording}
      />
      <FeedbackSheet
        feedback={feedback}
        nextLabel={nextLabel}
        onClose={() => setSheetOpen(false)}
        onNext={onNext}
        open={sheetOpen}
      />
      {introOpen && (
        <StrokeIntro
          onStart={() => {
            markStrokeIntroSeen();
            setIntroOpen(false);
          }}
        />
      )}
    </>
  );
}

function PracticeFlow({
  target,
}: {
  target: NonNullable<ReturnType<typeof usePracticeTarget>>;
}) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { course, key, part, section } = target;
  const steps = useMemo(
    () => createPracticeSteps(section, part),
    [part, section],
  );
  const stepNumber = Math.min(
    Math.max(Math.trunc(Number(searchParams.get("step"))) || 1, 1),
    steps.length,
  );
  const step = steps[stepNumber - 1];
  const nextStep = steps[stepNumber];

  useScreenHeader(
    useMemo(
      () => <PracticeHeader current={stepNumber} total={steps.length} />,
      [stepNumber, steps.length],
    ),
  );

  const goNext = () => {
    if (nextStep) {
      setSearchParams({ step: String(stepNumber + 1) }, { replace: true });
    } else {
      navigate(`/course/${course.id}/play/${key}/${part}`, { replace: true });
    }
  };

  return (
    <StepView
      key={stepNumber}
      nextLabel={
        !nextStep
          ? "구간 연주"
          : nextStep.kind === "chord"
            ? "다음 코드"
            : "다음 연습"
      }
      onNext={goNext}
      section={section}
      step={step}
    />
  );
}

// 파트별 연습 — 코드(11~15) · 스트로크(16, 17-A~D) · 리드(18-A~C). 단계 순서는 practiceSteps.ts가 정한다.
function PracticeScreen() {
  const target = usePracticeTarget();
  return target ? <PracticeFlow target={target} /> : <NotFoundScreen />;
}

export default PracticeScreen;
