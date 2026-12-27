import { Button, Typography, WithInteraction } from "@wanteddev/wds";
import { IconBell, IconPlus, IconSetting } from "@wanteddev/wds-icon";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";

import Cover from "@/components/music/Cover";
import BottomActionArea from "@/components/ui/BottomActionArea";
import HeaderIconButton from "@/components/ui/HeaderIconButton";
import InitialAvatar from "@/components/ui/InitialAvatar";
import ProgressTrack from "@/components/ui/ProgressTrack";
import ScreenBody from "@/components/ui/ScreenBody";
import SectionHeader from "@/components/ui/SectionHeader";
import {
  useScreenBackdrop,
  useScreenHeader,
} from "@/components/ui/useScreenHeader";
import StreakCard from "@/features/home/components/StreakCard";
import { useAppState } from "@/lib/course/store";
import type { Course } from "@/lib/course/types";

function CourseTile({ course }: { course: Course }) {
  const navigate = useNavigate();
  const total = course.sections.length;
  return (
    <WithInteraction variant="light">
      <button
        className="flex min-w-0 flex-col text-left"
        onClick={() => navigate(`/course/${course.id}`)}
        type="button"
      >
        <Cover
          className="aspect-square w-full rounded-sm"
          title={course.title}
          tone={course.tone}
        />
        <Typography
          as="span"
          className="mt-2 w-full truncate"
          color="semantic.label.strong"
          variant="body1"
          weight="bold"
        >
          {course.title}
        </Typography>
        <Typography
          as="span"
          color="semantic.label.alternative"
          variant="label2"
        >
          {course.passedCount} / {total} 구간
        </Typography>
        <ProgressTrack
          className="mt-1.5 h-1 w-full bg-press"
          label={`${course.title} 진행`}
          value={course.passedCount / total}
        />
      </button>
    </WithInteraction>
  );
}

function EmptyCourses() {
  return (
    <div className="mx-5 flex h-33 flex-col items-center justify-center gap-1 rounded-2xl bg-surface px-5 text-center">
      <Typography color="semantic.label.strong" variant="body1" weight="bold">
        아직 만든 코스가 없어요
      </Typography>
      <Typography color="semantic.label.alternative" variant="label2">
        악보와 mp3를 올리면 코스를 만들어 드려요
      </Typography>
    </div>
  );
}

// 02 홈(680:11205) · 03 코스 없음(680:11867). 하단 탭 없이 헤더의 알림·설정과 코스 타일이 길목이다.
function HomeScreen() {
  const navigate = useNavigate();
  const app = useAppState();
  const { courses, notifications, profile } = app;
  const empty = courses.length === 0;
  const hasUnread = notifications.some((item) => item.unread);

  useScreenBackdrop("cover-red");
  useScreenHeader(
    useMemo(
      () => (
        <header className="flex items-center gap-3 py-1.5 pr-2.5 pl-5">
          <InitialAvatar name={profile.nickname} size="medium" />
          <div className="flex min-w-0 flex-1 flex-col">
            <Typography
              as="h1"
              className="truncate"
              color="semantic.label.strong"
              variant="body1"
              weight="bold"
            >
              {profile.nickname}
            </Typography>
            <Typography
              as="p"
              color="semantic.label.alternative"
              variant="label2"
            >
              {empty ? "첫 코스를 만들어 보세요" : "오늘도 한 구간 연습해요"}
            </Typography>
          </div>
          <div className="flex gap-2">
            <HeaderIconButton
              dot={hasUnread}
              icon={<IconBell />}
              label="알림"
              onClick={() => navigate("/notifications")}
            />
            <HeaderIconButton
              icon={<IconSetting />}
              label="마이페이지"
              onClick={() => navigate("/mine")}
            />
          </div>
        </header>
      ),
      [empty, hasUnread, navigate, profile.nickname],
    ),
  );

  return (
    <>
      <ScreenBody>
        <div className="px-5 pt-2">
          <StreakCard app={app} />
        </div>
        <SectionHeader
          title={empty ? "내 코스" : "연습 중인 코스"}
          trailing={
            <Button
              color="assistive"
              leadingContent={<IconPlus />}
              onClick={() => navigate("/course/new")}
              size="small"
              sx={{
                backgroundColor: "var(--color-press)",
                borderRadius: "999px",
                color: "var(--color-label-strong)",
              }}
            >
              만들기
            </Button>
          }
        />
        {empty ? (
          <EmptyCourses />
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-3 px-5">
            {courses.map((course) => (
              <CourseTile course={course} key={course.id} />
            ))}
          </div>
        )}
      </ScreenBody>
      {empty && (
        <BottomActionArea
          label="코스 만들기"
          onClick={() => navigate("/course/new")}
        />
      )}
    </>
  );
}

export default HomeScreen;
