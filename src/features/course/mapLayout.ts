import type { Course } from "@/lib/course/types";

// 코스 맵(09-A3 · 10-A3)의 자리 계산 — 1구간이 맨 아래, 전체 곡이 맨 위다. 단위는 Figma px이고 y는
// 바닥에서 잰 높이라, 코스가 짧아도 길이 화면 아래쪽에 붙는다. 화면에는 rem()으로 바꿔 쓴다.
export const MAP_WIDTH = 402;
const CENTER = MAP_WIDTH / 2;
/** 좌우로 구불거리는 폭과 구간마다 도는 각도 */
const SWING = 98;
const TURN = 1.05;
const FIRST_NODE_BOTTOM = 153;
const NODE_GAP = 112;
const SONG_GAP = 122;
/** 맨 위 전체 곡 가운데에서 맵 꼭대기까지(헤더 포함) */
const TOP_SPACE = 195;

export interface MapPoint {
  /** 화면 가운데에서 떨어진 거리 */
  dx: number;
  /** 바닥에서 잰 가운데 높이 */
  bottom: number;
}

export interface MapLayout {
  nodes: MapPoint[];
  song: MapPoint;
  height: number;
  /** 구간 사이 길. passed는 이미 지나온 길 */
  segments: { path: string; passed: boolean; key: number }[];
}

export function createMapLayout(course: Course): MapLayout {
  const nodes = course.sections.map((section, index) => ({
    bottom: FIRST_NODE_BOTTOM + index * NODE_GAP,
    dx: SWING * Math.sin(TURN * index),
    key: section.number,
  }));
  const song = { bottom: nodes[nodes.length - 1].bottom + SONG_GAP, dx: 0 };
  const height = song.bottom + TOP_SPACE;
  const points = [...nodes, song];
  const segments = points.slice(1).map((to, index) => {
    const from = points[index];
    const x0 = CENTER + from.dx;
    const y0 = height - from.bottom;
    const x1 = CENTER + to.dx;
    const y1 = height - to.bottom;
    return {
      key: index,
      passed: index < course.passedCount,
      path: `M${x0} ${y0}C${x0} ${y0 - 58} ${x1} ${y1 + 58} ${x1} ${y1}`,
    };
  });
  return { height, nodes, segments, song };
}

export const rem = (px: number) => `${px / 16}rem`;
