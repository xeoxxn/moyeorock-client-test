import { Typography, WithInteraction } from "@wanteddev/wds";
import { useNavigate } from "react-router-dom";

import { BrandSymbol } from "@/components/music/Brand";
import {
  barRange,
  currentSection,
  currentStreak,
  practicedToday,
  type useAppState,
} from "@/lib/course/store";

// 연속 연습 카드(02 · 03) — 연속일과 이어서 연습할 구간, 다음 목표 한 줄. 누르면 그 코스의 맵으로 간다.
function StreakCard({ app }: { app: ReturnType<typeof useAppState> }) {
  const navigate = useNavigate();
  const streak = currentStreak(app);
  const today = practicedToday(app);
  const course =
    app.courses.find((item) => currentSection(item)) ?? app.courses[0];
  const section = course && currentSection(course);

  // 오늘 이미 통과했으면 내일 목표를, 아직이면 오늘 목표를 적는다. 코스가 없으면 첫 목표다.
  const goalDay = streak === 0 ? "오늘" : today ? "내일" : "오늘";
  const goal =
    streak === 0
      ? "한 구간만 연습해도 연속 1일"
      : `${today ? "하루 더" : "한 구간"} 연습하면 연속 ${streak + 1}일`;

  return (
    <WithInteraction variant="light">
      <button
        className="streak-card relative block w-full overflow-hidden rounded-lg p-5 text-left text-static-white"
        onClick={() =>
          navigate(course ? `/course/${course.id}` : "/course/new")
        }
        type="button"
      >
        <BrandSymbol className="absolute -top-2 -right-9 h-52 text-background opacity-10" />
        <span className="relative flex flex-col">
          <Typography
            as="span"
            className="opacity-90"
            color="semantic.static.white"
            variant="label1"
            weight="medium"
          >
            연속 연습
          </Typography>
          <span className="flex items-center gap-4">
            <span className="flex shrink-0 items-baseline font-number text-number-lg">
              {streak}
              <span className="font-bold text-3xl">일</span>
            </span>
            <span className="flex min-w-0 flex-col">
              <Typography
                as="span"
                className="truncate"
                color="semantic.static.white"
                variant="body1"
                weight="bold"
              >
                {course ? course.title : "아직 연습 전이에요"}
              </Typography>
              <Typography
                as="span"
                className="opacity-90"
                color="semantic.static.white"
                variant="label2"
              >
                {!course
                  ? "첫 코스를 만들어 보세요"
                  : section
                    ? `${section.number}구간 · ${barRange(section)}`
                    : "전체 곡 연주"}
              </Typography>
            </span>
          </span>
          <span className="mt-3 flex items-center gap-2 border-static-white/20 border-t pt-3">
            <Typography
              as="span"
              className="opacity-75"
              color="semantic.static.white"
              variant="caption1"
            >
              {goalDay}
            </Typography>
            <Typography
              as="span"
              color="semantic.static.white"
              variant="label1"
              weight="medium"
            >
              {goal}
            </Typography>
          </span>
        </span>
      </button>
    </WithInteraction>
  );
}

export default StreakCard;
