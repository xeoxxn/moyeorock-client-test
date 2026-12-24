import type { Part, PerformanceResult } from "@/lib/course/types";
import type { Chord } from "@/lib/guitar/music";
import { FINGER_NAME } from "@/lib/guitar/music";

// 채점 목업 — 아직 채점 서버가 없어서 소리를 듣지 않고 정해진 결과를 돌려준다. 기본은 맞음·통과고, 틀림·
// 다시 연습 화면(Figma 15 · 22 · 24)은 주소에 `?grade=fail`을 붙여서 본다. 서버가 붙으면 이 파일의 함수가
// 녹음(Blob)을 보내고 답을 기다리는 API 호출로 바뀐다.

export interface StepFeedback {
  correct: boolean;
  title: string;
  description: string;
}

/** 앱을 연 주소에 붙어 있으면 새로 고칠 때까지 유지된다(화면을 옮기면 주소의 ?grade가 사라지므로). */
const forcedFail =
  new URLSearchParams(window.location.search).get("grade") === "fail";

export function gradeChord(chord: Chord, next?: string): StepFeedback {
  if (forcedFail) {
    const finger = chord.fingers[0];
    return {
      correct: false,
      description: `${FINGER_NAME[finger.finger]}를 세워서 ${finger.fret}프렛 쇠막대 가까이\n눌러 보세요.`,
      title: `${finger.string}번 줄 소리가 안 났어요`,
    };
  }
  return {
    correct: true,
    description: next
      ? `다음은 ${next} 코드예요. 손가락을 떼고 천천히\n자리를 옮겨 보세요.`
      : "코드를 다 익혔어요. 이제 오른손으로\n스트로크를 연습해요.",
    title: "맞았어요!",
  };
}

export function gradeStrumming(): StepFeedback {
  return forcedFail
    ? {
        correct: false,
        description:
          "3박에서는 줄을 치지 않고 내려갔다가\n올라오면서 쳐 보세요.",
        title: "3박의 업 스트로크가 빠졌어요",
      }
    : {
        correct: true,
        description: "박자에 맞게 잘 쳤어요.\n이대로 이어서 가 볼까요?",
        title: "맞았어요!",
      };
}

export function gradeMelody(): StepFeedback {
  return forcedFail
    ? {
        correct: false,
        description: "새끼손가락을 8프렛 쇠막대 가까이\n세워서 눌러 보세요.",
        title: "2번 줄 8프렛 소리가 안 났어요",
      }
    : {
        correct: true,
        description: "음을 모두 맞게 쳤어요.\n이대로 이어서 가 볼까요?",
        title: "맞았어요!",
      };
}

export function gradePerformance(
  part: Part,
  previousScore: number | undefined,
): PerformanceResult {
  const labels =
    part === "backing" ? ["코드", "스트로크", "박자"] : ["음", "길이", "박자"];
  const scores = forcedFail ? [72, 48, 54] : [90, 82, 83];
  const score = Math.round(
    scores.reduce((sum, value) => sum + value, 0) / scores.length,
  );
  return {
    comment: forcedFail
      ? part === "backing"
        ? "3박의 업 스트로크가 자주 빠졌어요"
        : "음을 끝까지 누르지 않고 일찍 뗐어요"
      : "",
    items: labels.map((label, index) => ({ label, score: scores[index] })),
    previousScore,
    score,
  };
}
