import type { CoverTone } from "@/components/music/Cover";
import type { AppNotification, Course, Section } from "@/lib/course/types";
import type { ChordName, LeadNote } from "@/lib/guitar/music";

// 목업 코스 — 악보 분석 서버가 붙기 전까지 구간마다 코드 진행과 멜로디를 돌려 가며 채운다(실제 곡의
// 악보가 아니다).

const BARS_PER_SECTION = 4;

const PROGRESSIONS: ChordName[][] = [
  ["C", "G", "Am", "F"],
  ["G", "D", "Em", "C"],
  ["Am", "F", "C", "G"],
  ["Em", "C", "G", "D"],
];

// Figma 18 리드 연습의 17·18마디 + 이어지는 두 마디
const MELODY: LeadNote[] = [
  { fret: 5, string: 2 },
  { fret: 8, string: 2 },
  { fret: 5, string: 1 },
  { fret: 8, string: 2 },
  { fret: 7, string: 3 },
  { fret: 5, string: 3 },
  { fret: 7, string: 4 },
  { fret: 5, string: 3 },
  { fret: 5, string: 2 },
  { fret: 5, string: 1 },
  { fret: 8, string: 2 },
  { fret: 5, string: 2 },
  { fret: 7, string: 3 },
  { fret: 5, string: 2 },
  { fret: 7, string: 3 },
  { fret: 5, string: 3 },
];

export function createSections(count: number): Section[] {
  return Array.from({ length: count }, (_, index) => ({
    chords: PROGRESSIONS[index % PROGRESSIONS.length],
    endBar: (index + 1) * BARS_PER_SECTION,
    melody: MELODY,
    number: index + 1,
    startBar: index * BARS_PER_SECTION + 1,
  }));
}

const course = (
  id: string,
  title: string,
  tone: CoverTone,
  sectionCount: number,
  passedCount: number,
): Course => ({
  id,
  passedCount,
  sections: createSections(sectionCount),
  title,
  tone,
});

export const DEMO_COURSES: Course[] = [
  course("basket-case", "Basket Case", "red", 4, 1),
  course("antifreeze", "Antifreeze", "blue", 12, 4),
  course("plastic-love", "Plastic Love", "violet", 9, 7),
  course("hype-boy", "Hype Boy", "teal", 6, 0),
];

/** 지난 점수(`코스/구간/파트`) */
export const DEMO_SCORES: Record<string, number> = {
  "antifreeze/5/backing": 58,
  "basket-case/2/backing": 52,
};

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: "streak",
    message: "오늘 연습하면 연속 2일이 돼요",
    time: "10분 전",
    unread: true,
  },
  {
    courseId: "antifreeze",
    id: "course-ready",
    message: "Antifreeze 코스가 만들어졌어요",
    time: "2시간 전",
    unread: true,
  },
  {
    courseId: "basket-case",
    id: "passed",
    message: "Basket Case 1구간을 통과했어요",
    time: "어제",
    unread: false,
  },
];

export const COVER_TONES: CoverTone[] = [
  "red",
  "blue",
  "violet",
  "teal",
  "green",
];

const TAKEN_NICKNAMES = ["기타왕", "하늘", "민재"];

export function isNicknameTaken(nickname: string): boolean {
  return TAKEN_NICKNAMES.includes(nickname);
}
