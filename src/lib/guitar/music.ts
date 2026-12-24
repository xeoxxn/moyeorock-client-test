// 기타 연습 화면이 같이 쓰는 음악 데이터 — 코드 잡는 법, 스트로크 패턴, 멜로디 음, 음높이 계산.
// 줄 번호는 기타 표기 그대로 1(가장 얇은 줄) ~ 6(가장 굵은 줄)이다.

export type StringNumber = 1 | 2 | 3 | 4 | 5 | 6;
export type Finger = 1 | 2 | 3 | 4;

export const STRINGS: StringNumber[] = [1, 2, 3, 4, 5, 6];

export const FINGER_NAME: Record<Finger, string> = {
  1: "검지",
  2: "중지",
  3: "약지",
  4: "새끼",
};

/** 개방현 MIDI 음높이 — 표준 조율 E A D G B E */
const OPEN_MIDI: Record<StringNumber, number> = {
  1: 64,
  2: 59,
  3: 55,
  4: 50,
  5: 45,
  6: 40,
};

export interface ChordFinger {
  string: StringNumber;
  fret: number;
  finger: Finger;
}

export interface Chord {
  name: string;
  fingers: ChordFinger[];
  /** ○ 누르지 않고 치는 줄 */
  open: StringNumber[];
  /** × 치지 않는 줄 */
  muted: StringNumber[];
}

export const CHORDS = {
  Am: {
    fingers: [
      { finger: 1, fret: 1, string: 2 },
      { finger: 2, fret: 2, string: 4 },
      { finger: 3, fret: 2, string: 3 },
    ],
    muted: [6],
    name: "Am",
    open: [5, 1],
  },
  C: {
    fingers: [
      { finger: 1, fret: 1, string: 2 },
      { finger: 2, fret: 2, string: 4 },
      { finger: 3, fret: 3, string: 5 },
    ],
    muted: [6],
    name: "C",
    open: [3, 1],
  },
  D: {
    fingers: [
      { finger: 1, fret: 2, string: 3 },
      { finger: 2, fret: 2, string: 1 },
      { finger: 3, fret: 3, string: 2 },
    ],
    muted: [6, 5],
    name: "D",
    open: [4],
  },
  Em: {
    fingers: [
      { finger: 2, fret: 2, string: 5 },
      { finger: 3, fret: 2, string: 4 },
    ],
    muted: [],
    name: "Em",
    open: [6, 3, 2, 1],
  },
  // 처음 배우는 사람용 작은 F — 검지로 1·2번 줄을 같이 누른다.
  F: {
    fingers: [
      { finger: 1, fret: 1, string: 1 },
      { finger: 1, fret: 1, string: 2 },
      { finger: 2, fret: 2, string: 3 },
      { finger: 3, fret: 3, string: 4 },
    ],
    muted: [6, 5],
    name: "F",
    open: [],
  },
  G: {
    fingers: [
      { finger: 1, fret: 2, string: 5 },
      { finger: 2, fret: 3, string: 6 },
      { finger: 3, fret: 3, string: 1 },
    ],
    muted: [],
    name: "G",
    open: [4, 3, 2],
  },
} satisfies Record<string, Chord>;

export type ChordName = keyof typeof CHORDS;

export function getChord(name: ChordName): Chord {
  return CHORDS[name];
}

/** 코드에서 실제로 치는 가장 굵은 줄(× 바로 다음 줄) */
export function lowestPlayedString(chord: Chord): StringNumber {
  return (6 - chord.muted.length) as StringNumber;
}

/** 치는 줄의 음높이, 굵은 줄부터 */
export function chordMidi(chord: Chord): number[] {
  const notes: number[] = [];
  for (let string = lowestPlayedString(chord); string >= 1; string -= 1) {
    const fret =
      chord.fingers.find((finger) => finger.string === string)?.fret ?? 0;
    notes.push(OPEN_MIDI[string as StringNumber] + fret);
  }
  return notes;
}

export type Stroke = "down" | "up" | "rest";

/** 한 마디 8분음표 여덟 칸의 스트로크 — 1 (&) 2 & (3) & 4 & */
export const STRUM_PATTERN: Stroke[] = [
  "down",
  "rest",
  "down",
  "up",
  "rest",
  "up",
  "down",
  "up",
];

export const EIGHTHS_PER_BAR = 8;
export const BASE_BPM = 70;

/** 박자 글자 — 1 & 2 & … 치지 않는 칸은 괄호로 감싼다. */
export function beatLabel(index: number, bracketRest = false): string {
  const slot = index % EIGHTHS_PER_BAR;
  const label = slot % 2 === 0 ? String(slot / 2 + 1) : "&";
  return bracketRest && STRUM_PATTERN[slot] === "rest" ? `(${label})` : label;
}

export interface LeadNote {
  string: StringNumber;
  fret: number;
}

/** 멜로디는 5~8프렛 자리에서 친다 — 프렛마다 맡은 손가락이 하나씩이다. */
export const LEAD_FRETS = [5, 6, 7, 8] as const;

export function leadFinger(fret: number): Finger {
  return Math.min(Math.max(fret - 4, 1), 4) as Finger;
}

export function noteMidi(note: LeadNote): number {
  return OPEN_MIDI[note.string] + note.fret;
}

const DIATONIC_OF_SEMITONE = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];

/**
 * 오선보에서 맨 윗줄(F5)보다 몇 칸 아래인지(위면 음수). 기타 악보는 실제 소리보다 한 옥타브 높게 적는다.
 */
export function staffStepsBelowTop(note: LeadNote): number {
  const written = noteMidi(note) + 12;
  const diatonic =
    Math.floor(written / 12) * 7 + DIATONIC_OF_SEMITONE[written % 12];
  const topLine = Math.floor(77 / 12) * 7 + DIATONIC_OF_SEMITONE[77 % 12];
  return topLine - diatonic;
}
