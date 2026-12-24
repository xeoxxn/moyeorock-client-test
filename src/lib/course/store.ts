import { useSyncExternalStore } from "react";

import {
  COVER_TONES,
  createSections,
  DEMO_COURSES,
  DEMO_NOTIFICATIONS,
  DEMO_SCORES,
} from "@/lib/course/mockCourses";
import type {
  AppNotification,
  Course,
  LoginMethod,
  Part,
  PerformanceResult,
  Profile,
  Section,
} from "@/lib/course/types";

// 앱 상태(프로필·코스·연속 연습·점수·알림). 서버가 붙기 전이라 localStorage에 둔다 — 붙으면 이 파일의
// 함수 안이 API 호출로 바뀐다. 새로 가입한 사람은 빈 상태(Figma 03)로, 그 밖에는 데모 데이터(02)로 시작한다.

interface AppState {
  profile: Profile;
  courses: Course[];
  streakDays: number;
  /** 마지막으로 구간을 통과한 날(YYYY-MM-DD) */
  lastPracticeDate: string | null;
  /** `코스/구간/파트` → 지난 점수 */
  scores: Record<string, number>;
  /** `코스/구간/파트` → 방금 받은 결과 */
  results: Record<string, PerformanceResult>;
  notifications: AppNotification[];
  pushEnabled: boolean;
  /** 스트로크 처음 설명(16)을 봤는지 */
  strokeIntroSeen: boolean;
}

const STORAGE_KEY = "moyeorock:guitar";

/** 전체 곡 연주를 구간 번호 자리에 쓰는 값 */
export const FULL_SONG = "full";
export type SectionKey = number | typeof FULL_SONG;

function dateKey(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function demoState(): AppState {
  return {
    courses: DEMO_COURSES,
    lastPracticeDate: dateKey(),
    notifications: DEMO_NOTIFICATIONS,
    profile: { loginMethod: "kakao", nickname: "서준" },
    pushEnabled: true,
    results: {},
    scores: DEMO_SCORES,
    streakDays: 1,
    strokeIntroSeen: false,
  };
}

function load(): AppState {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return { ...demoState(), ...JSON.parse(saved) };
  } catch {
    // 못 읽으면 데모 상태로 시작한다.
  }
  return demoState();
}

let state = load();
const listeners = new Set<() => void>();

function update(patch: Partial<AppState>): void {
  state = { ...state, ...patch };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 저장하지 못해도 이번 실행 동안은 그대로 쓴다.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, () => state);
}

export function useCourse(courseId: string | undefined): Course | undefined {
  return useAppState().courses.find((course) => course.id === courseId);
}

export function getProfile(): Profile {
  return state.profile;
}

/** 이메일 로그인 — 이미 쓰던 사람으로 보고 데모 데이터를 연다. */
export function startAsReturningUser(loginMethod: LoginMethod): void {
  const demo = demoState();
  update({ ...demo, profile: { ...demo.profile, loginMethod } });
}

/** 가입을 마친 새 사용자 — 코스 없는 홈(03)에서 시작한다. */
export function startAsNewUser(profile: Profile): void {
  update({
    ...demoState(),
    courses: [],
    lastPracticeDate: null,
    notifications: [],
    profile,
    scores: {},
    streakDays: 0,
  });
}

/** 지금 이어지는 연속 연습일 — 어제도 오늘도 연습하지 않았으면 끊긴 것이다. */
export function currentStreak(app: AppState): number {
  const { lastPracticeDate, streakDays } = app;
  return lastPracticeDate === dateKey() || lastPracticeDate === dateKey(-1)
    ? streakDays
    : 0;
}

export function practicedToday(app: AppState): boolean {
  return app.lastPracticeDate === dateKey();
}

export function createCourse(title: string, sectionCount: number): Course {
  const course: Course = {
    id: `course-${Date.now()}`,
    passedCount: 0,
    sections: createSections(sectionCount),
    title,
    tone: COVER_TONES[state.courses.length % COVER_TONES.length],
  };
  update({
    courses: [course, ...state.courses],
    notifications: [
      {
        courseId: course.id,
        id: `ready-${course.id}`,
        message: `${title} 코스가 만들어졌어요`,
        time: "방금",
        unread: true,
      },
      ...state.notifications,
    ],
  });
  return course;
}

const scoreKey = (courseId: string, section: SectionKey, part: Part) =>
  `${courseId}/${section}/${part}`;

export function getPreviousScore(
  courseId: string,
  section: SectionKey,
  part: Part,
): number | undefined {
  return state.scores[scoreKey(courseId, section, part)];
}

export function getResult(
  app: AppState,
  courseId: string,
  section: SectionKey,
  part: Part,
): PerformanceResult | undefined {
  return app.results[scoreKey(courseId, section, part)];
}

export const PASS_SCORE = 70;

/** 채점 결과를 남기고, 통과했으면 다음 구간을 열고 연속 연습일을 잇는다. */
export function saveResult(
  courseId: string,
  section: SectionKey,
  part: Part,
  result: PerformanceResult,
): void {
  const key = scoreKey(courseId, section, part);
  const patch: Partial<AppState> = {
    results: { ...state.results, [key]: result },
    scores: { ...state.scores, [key]: result.score },
  };
  if (result.score >= PASS_SCORE) {
    if (section !== FULL_SONG) {
      patch.courses = state.courses.map((course) =>
        course.id === courseId
          ? { ...course, passedCount: Math.max(course.passedCount, section) }
          : course,
      );
    }
    if (!practicedToday(state)) {
      patch.streakDays = currentStreak(state) + 1;
      patch.lastPracticeDate = dateKey();
    }
  }
  update(patch);
}

export function readNotification(id: string): void {
  update({
    notifications: state.notifications.map((item) =>
      item.id === id ? { ...item, unread: false } : item,
    ),
  });
}

export function setPushEnabled(pushEnabled: boolean): void {
  update({ pushEnabled });
}

export function markStrokeIntroSeen(): void {
  if (!state.strokeIntroSeen) update({ strokeIntroSeen: true });
}

/** 회원 탈퇴 — 이 기기에 남은 기록을 지운다. */
export function clearAppState(): void {
  update(demoState());
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 지우지 못해도 다음 로그인에서 새로 덮어쓴다.
  }
}

// ── 구간 표시 ────────────────────────────────────────────────────────────

/** 지금 연습할 구간. 모두 통과했으면 undefined(전체 곡 연주 차례). */
export function currentSection(course: Course): Section | undefined {
  return course.sections[course.passedCount];
}

export function barRange({
  endBar,
  startBar,
}: Pick<Section, "startBar" | "endBar">): string {
  return `${startBar}–${endBar}마디`;
}

/** 주소의 구간 자리(1, 2 … 또는 full)를 구간 데이터로. 전체 곡은 모든 구간을 이어 붙인다. */
export function resolveSection(
  course: Course,
  param: string | undefined,
): { key: SectionKey; section: Section; title: string } | undefined {
  if (param === FULL_SONG) {
    return {
      key: FULL_SONG,
      section: {
        chords: course.sections.flatMap((section) => section.chords),
        endBar: course.sections[course.sections.length - 1].endBar,
        melody: course.sections.flatMap((section) => section.melody),
        number: course.sections.length + 1,
        startBar: 1,
      },
      title: "전체 곡",
    };
  }
  const section = course.sections.find((item) => String(item.number) === param);
  return section
    ? { key: section.number, section, title: `${section.number}구간` }
    : undefined;
}
