import type { Part, Section } from "@/lib/course/types";
import type { ChordName, LeadNote } from "@/lib/guitar/music";

// 파트별 연습의 단계 목록. 17·18의 레퍼런스 시안은 서로 다른 것을 가르쳐서(손 → 악보 → 코드 바꾸기 →
// 흐름) 하나만 고르지 않고 쉬운 것부터 차례로 이어 붙였다. 빼고 싶은 단계는 아래 배열에서 지우면 된다.

export type StrumView = "hand" | "score" | "changes" | "blocks";
export type LeadView = "fretboard" | "score" | "tab";

export type PracticeStep =
  | { kind: "chord"; chord: ChordName; next?: ChordName }
  | { kind: "strum"; view: StrumView }
  | { kind: "lead"; view: LeadView; notes: LeadNote[]; startBar: number };

const STRUM_VIEWS: StrumView[] = ["hand", "score", "changes", "blocks"];
const LEAD_VIEWS: LeadView[] = ["fretboard", "score", "tab"];
const NOTES_PER_BAR = 4;
/** 리드는 두 마디씩 끊어 익힌다 */
const LEAD_BARS = 2;

export function createPracticeSteps(
  section: Section,
  part: Part,
): PracticeStep[] {
  if (part === "backing") {
    const chords = [...new Set(section.chords)];
    return [
      ...chords.map(
        (chord, index): PracticeStep => ({
          chord,
          kind: "chord",
          next: chords[index + 1],
        }),
      ),
      ...STRUM_VIEWS.map((view): PracticeStep => ({ kind: "strum", view })),
    ];
  }
  const size = LEAD_BARS * NOTES_PER_BAR;
  const groups = Math.ceil(section.melody.length / size);
  return Array.from({ length: groups }, (_, group) =>
    LEAD_VIEWS.map(
      (view): PracticeStep => ({
        kind: "lead",
        notes: section.melody.slice(group * size, (group + 1) * size),
        startBar: section.startBar + group * LEAD_BARS,
        view,
      }),
    ),
  ).flat();
}
