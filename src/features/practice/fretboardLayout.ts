import type { StringNumber } from "@/lib/guitar/music";

/**
 * 코드 그림에서 굵은 6번 줄을 맨 위에 그린다(Figma 11~18 시안 — 기타를 안고 내려다본 방향). 표준 타브처럼
 * 6번 줄을 맨 아래로 바꾸려면 false로 바꾼다. 흐르는 타브(18-A)와 타브 악보(18-B)는 원래 1번 줄이 위다.
 */
const LOW_STRING_ON_TOP = true;

/** 위에서 몇 번째 줄인지(0~5) */
export function stringRow(string: StringNumber): number {
  return LOW_STRING_ON_TOP ? 6 - string : string - 1;
}

export const LOW_STRING_PLACE = LOW_STRING_ON_TOP ? "맨 위" : "맨 아래";

/** 굵은 줄일수록 두껍게(1번 1.5 ~ 6번 3.7) */
export function stringWidth(string: StringNumber, scale = 1): number {
  return (1.06 + string * 0.44) * scale;
}
