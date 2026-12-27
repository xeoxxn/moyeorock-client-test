import { Typography, useToast } from "@wanteddev/wds";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import NotFoundScreen from "@/app/NotFoundScreen";
import ProgressTrack from "@/components/ui/ProgressTrack";
import { BackButton } from "@/components/ui/ScreenHeader";
import MapBackground from "@/features/course/components/MapBackground";
import MapNode, { type NodeStatus } from "@/features/course/components/MapNode";
import SectionStartSheet from "@/features/course/components/SectionStartSheet";
import { createMapLayout, MAP_WIDTH, rem } from "@/features/course/mapLayout";
import {
  barRange,
  FULL_SONG,
  resolveSection,
  type SectionKey,
  useCourse,
} from "@/lib/course/store";
import type { Course, Part } from "@/lib/course/types";

function MapHeader({ course }: { course: Course }) {
  const navigate = useNavigate();
  const total = course.sections.length;
  return (
    <header className="absolute inset-x-0 top-0 z-10 bg-background/60 pt-safe-top backdrop-blur-sm">
      <div className="flex h-14 items-center gap-2 px-5">
        <BackButton onBack={() => navigate("/")} />
        <Typography
          as="h1"
          className="min-w-0 flex-1 truncate"
          color="semantic.label.strong"
          variant="body1"
          weight="bold"
        >
          {course.title}
        </Typography>
        <Typography
          color="semantic.label.alternative"
          variant="label1"
          weight="medium"
        >
          {course.passedCount} / {total} 구간
        </Typography>
      </div>
      <div className="px-5 pb-5">
        <ProgressTrack
          className="h-2 bg-press"
          label="코스 진행"
          value={course.passedCount / total}
        />
      </div>
    </header>
  );
}

function CourseMap({ course }: { course: Course }) {
  const navigate = useNavigate();
  const toast = useToast();
  const location = useLocation();
  // 결과 화면의 "다음 구간"은 바로 시작 시트를 연 채로 돌아온다.
  const nextSection = (location.state as { open?: SectionKey } | null)?.open;
  const [selected, setSelected] = useState(
    () =>
      (nextSection !== undefined &&
        resolveSection(course, String(nextSection))) ||
      undefined,
  );
  const [sheetOpen, setSheetOpen] = useState(selected !== undefined);
  const scrollRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLDivElement>(null);
  const layout = useMemo(() => createMapLayout(course), [course]);
  const total = course.sections.length;
  const songOpen = course.passedCount >= total;
  const currentPoint = layout.nodes[course.passedCount] ?? layout.song;

  // 긴 코스는 지금 구간이 화면 가운데 오게 연다.
  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    const marker = currentRef.current;
    if (!scroller || !marker) return;
    scroller.scrollTop = marker.offsetTop - scroller.clientHeight * 0.55;
  }, []);

  // 뒤로 왔을 때 시트가 다시 열리지 않게 넘겨받은 상태는 한 번 쓰고 비운다.
  useEffect(() => {
    if (nextSection !== undefined) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, navigate, nextSection]);

  const select = (key: SectionKey, locked: boolean) => {
    if (locked) {
      toast({ content: "앞 구간을 통과하면 열려요" });
      return;
    }
    setSelected(resolveSection(course, String(key)));
    setSheetOpen(true);
  };

  const start = (part: Part) => {
    if (!selected) return;
    navigate(
      selected.key === FULL_SONG
        ? `/course/${course.id}/play/${FULL_SONG}/${part}`
        : `/course/${course.id}/practice/${selected.key}/${part}`,
    );
  };

  return (
    <div className="relative h-full">
      <MapHeader course={course} />
      <div
        className="scrollbar-hidden h-full overflow-y-auto overflow-x-hidden"
        ref={scrollRef}
      >
        <div
          className="relative min-h-full"
          style={{ height: rem(layout.height) }}
        >
          <MapBackground height={layout.height} />
          <svg
            aria-hidden
            className="absolute bottom-0 left-1/2 max-w-none -translate-x-1/2"
            fill="none"
            style={{ height: rem(layout.height), width: rem(MAP_WIDTH) }}
            viewBox={`0 0 ${MAP_WIDTH} ${layout.height}`}
          >
            {layout.segments.map((segment) => (
              <path
                className={segment.passed ? "stroke-accent" : "stroke-map-path"}
                d={segment.path}
                key={segment.key}
                strokeLinecap="round"
                strokeWidth={10}
              />
            ))}
          </svg>
          <div
            className="absolute"
            ref={currentRef}
            style={{ bottom: rem(currentPoint.bottom) }}
          />
          {course.sections.map((section, index) => {
            const status: NodeStatus =
              index < course.passedCount
                ? "passed"
                : index === course.passedCount
                  ? "current"
                  : "locked";
            return (
              <MapNode
                caption={barRange(section)}
                key={section.number}
                onClick={() => select(section.number, status === "locked")}
                point={layout.nodes[index]}
                status={status}
                title={`${section.number}구간`}
              />
            );
          })}
          <MapNode
            onClick={() => select(FULL_SONG, !songOpen)}
            point={layout.song}
            song
            status={songOpen ? "current" : "locked"}
            title="전체 곡 연주"
          />
        </div>
      </div>
      {selected && (
        <SectionStartSheet
          fullSong={selected.key === FULL_SONG}
          onOpenChange={setSheetOpen}
          onStart={start}
          open={sheetOpen}
          section={selected.section}
          title={selected.title}
        />
      )}
    </div>
  );
}

// 코스 맵(09-A3 694:14130 · 10-A3 694:14285) — 1구간이 맨 아래에서 시작해 위로 올라간다.
function CourseMapScreen() {
  const { courseId } = useParams();
  const course = useCourse(courseId);
  return course ? (
    <CourseMap course={course} key={course.id} />
  ) : (
    <NotFoundScreen />
  );
}

export default CourseMapScreen;
