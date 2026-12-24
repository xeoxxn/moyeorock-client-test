import { Typography } from "@wanteddev/wds";
import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import LoaderLogo from "@/components/ui/LoaderLogo";
import { useScreenBackdrop } from "@/components/ui/useScreenHeader";
import { cn } from "@/lib/cn";
import { createCourse } from "@/lib/course/store";

const STEPS = ["악보 읽기", "코드와 스트로크 찾기", "마디 순서로 구간 나누기"];
const STEP_MS = 1600;
/** 분석 서버가 붙기 전이라 어떤 악보든 12구간(48마디) 코스로 만든다. */
const SECTION_COUNT = 12;

// 06 코스 만드는 중(680:12608). 악보 분석은 목업이라 정해진 시간마다 단계를 넘기고, 끝나면 코스 맵으로 간다.
function CourseBuildingScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const title = (location.state as { title?: string } | null)?.title;
  const [step, setStep] = useState(0);

  useScreenBackdrop("cover-blue");

  useEffect(() => {
    if (!title) return;
    const timer = window.setTimeout(() => {
      if (step < STEPS.length - 1) {
        setStep(step + 1);
        return;
      }
      const course = createCourse(title, SECTION_COUNT);
      navigate(`/course/${course.id}`, { replace: true });
    }, STEP_MS);
    return () => window.clearTimeout(timer);
  }, [navigate, step, title]);

  // 주소로 바로 들어오면 만들 곡이 없다.
  if (!title) return <Navigate replace to="/course/new" />;

  return (
    <div className="flex flex-1 flex-col items-center px-5">
      <div className="shrink basis-1/5" />
      <LoaderLogo />
      <Typography
        as="h1"
        className="mt-6"
        color="semantic.label.strong"
        variant="heading1"
        weight="bold"
      >
        코스를 만들고 있어요
      </Typography>
      <Typography
        className="mt-1 max-w-full truncate"
        color="semantic.label.alternative"
        variant="label2"
      >
        {title}
      </Typography>
      <ol
        aria-live="polite"
        className="mt-8 flex w-full flex-col gap-4 rounded-2xl bg-surface p-5"
      >
        {STEPS.map((label, index) => {
          const done = index < step;
          const current = index === step;
          return (
            <li
              className={cn(
                "flex justify-between",
                current ? "text-label-strong" : "text-label-alternative",
              )}
              key={label}
            >
              <Typography as="span" variant="body2">
                {label}
              </Typography>
              <Typography
                as="span"
                sx={
                  current
                    ? { color: "var(--color-status-progress)" }
                    : undefined
                }
                variant="label1"
                weight="medium"
              >
                {done ? "완료" : current ? "진행 중" : "대기"}
              </Typography>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default CourseBuildingScreen;
