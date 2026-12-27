import type { CoverTone } from "@/components/music/Cover";
import type { ChordName, LeadNote } from "@/lib/guitar/music";

/** 백킹 = 코드와 스트로크, 리드 = 악보 보고 멜로디 */
export type Part = "backing" | "lead";

export interface Section {
  /** 1부터. 전체 곡 연주는 구간이 아니라 FULL_SONG으로 다룬다. */
  number: number;
  startBar: number;
  endBar: number;
  /** 마디마다 코드 하나(네 마디) */
  chords: ChordName[];
  /** 마디마다 4분음표 네 개(네 마디 = 16개) */
  melody: LeadNote[];
}

export interface Course {
  id: string;
  title: string;
  tone: CoverTone;
  sections: Section[];
  /** 앞에서부터 통과한 구간 수 */
  passedCount: number;
}

export interface ScoreItem {
  label: string;
  score: number;
}

export interface PerformanceResult {
  score: number;
  /** 같은 구간을 지난번에 연주한 점수 */
  previousScore?: number;
  comment: string;
  items: ScoreItem[];
}

export type LoginMethod = "email" | "kakao";

export interface Profile {
  nickname: string;
  loginMethod: LoginMethod;
}

export interface AppNotification {
  id: string;
  message: string;
  time: string;
  unread: boolean;
  courseId?: string;
}
