import { useParams } from "react-router-dom";

import { FULL_SONG, resolveSection, useCourse } from "@/lib/course/store";
import type { Part } from "@/lib/course/types";

/** 주소(코스 · 구간 · 파트)를 데이터로. 없는 코스·구간이거나 아직 잠긴 구간이면 undefined. */
export function usePracticeTarget() {
  const params = useParams();
  const course = useCourse(params.courseId);
  const target = course && resolveSection(course, params.section);
  if (!course || !target) return undefined;

  const locked =
    target.key === FULL_SONG
      ? course.passedCount < course.sections.length
      : target.key > course.passedCount + 1;
  if (locked) return undefined;

  const part: Part = params.part === "lead" ? "lead" : "backing";
  return { ...target, course, part };
}
