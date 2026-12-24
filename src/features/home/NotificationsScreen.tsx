import { ListCell, Typography } from "@wanteddev/wds";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";

import notifyIcon from "@/assets/notify/invite.svg";
import { rowClick } from "@/components/ui/listCellEvents";
import ScreenBody from "@/components/ui/ScreenBody";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useScreenHeader } from "@/components/ui/useScreenHeader";
import { readNotification, useAppState } from "@/lib/course/store";
import type { AppNotification } from "@/lib/course/types";

// 07 알림(680:12645) — 누르면 읽음으로 바뀌고 관련 코스(없으면 홈)로 간다.
function NotificationsScreen() {
  const navigate = useNavigate();
  const { notifications } = useAppState();

  useScreenHeader(useMemo(() => <ScreenHeader title="알림" />, []));

  const open = (item: AppNotification) => {
    readNotification(item.id);
    navigate(item.courseId ? `/course/${item.courseId}` : "/");
  };

  if (notifications.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center pb-20">
        <Typography color="semantic.label.alternative" variant="body2">
          아직 알림이 없어요
        </Typography>
      </div>
    );
  }

  return (
    <ScreenBody className="pt-3">
      {notifications.map((item) => (
        <ListCell
          alignItems="flex-start"
          fillWidth
          key={item.id}
          leadingContent={
            <span className="flex size-10 items-center justify-center">
              <img alt="" className="size-7" src={notifyIcon} />
            </span>
          }
          onClick={rowClick(() => open(item))}
          sx={{ gap: "0.875rem", paddingBlock: "1rem" }}
          trailingContent={
            <span className="flex w-1.5 justify-center pt-2">
              {item.unread && (
                <span
                  aria-label="안 읽음"
                  className="size-1.5 rounded-full bg-accent"
                  role="img"
                />
              )}
            </span>
          }
          verticalPadding="none"
        >
          <span className="flex flex-col gap-0.5">
            <Typography
              as="span"
              color="semantic.label.strong"
              variant="body2"
              weight="regular"
            >
              {item.message}
            </Typography>
            <Typography
              as="span"
              color="semantic.label.assistive"
              variant="caption1"
              weight="medium"
            >
              {item.time}
            </Typography>
          </span>
        </ListCell>
      ))}
    </ScreenBody>
  );
}

export default NotificationsScreen;
