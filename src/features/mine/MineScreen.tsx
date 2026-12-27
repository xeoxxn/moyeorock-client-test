import {
  ListCell,
  ListCellContent,
  Switch,
  Typography,
  useToast,
} from "@wanteddev/wds";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import ConfirmSheet from "@/components/ui/ConfirmSheet";
import InitialAvatar from "@/components/ui/InitialAvatar";
import { rowClick } from "@/components/ui/listCellEvents";
import ScreenHeader from "@/components/ui/ScreenHeader";
import SectionHeader from "@/components/ui/SectionHeader";
import Stat from "@/components/ui/Stat";
import { useScreenHeader } from "@/components/ui/useScreenHeader";
import { clearSession } from "@/lib/auth/session";
import {
  clearAppState,
  currentStreak,
  setPushEnabled,
  useAppState,
} from "@/lib/course/store";

const LOGIN_LABEL = { email: "이메일로 로그인", kakao: "카카오로 로그인" };

// 08 마이페이지(680:13051). 로그아웃·탈퇴는 아래 시트로 한 번 더 묻는다.
function MineScreen() {
  const navigate = useNavigate();
  const toast = useToast();
  const app = useAppState();
  const [confirm, setConfirm] = useState<"logout" | "withdraw" | null>(null);

  useScreenHeader(useMemo(() => <ScreenHeader title="마이페이지" />, []));

  const passed = app.courses.reduce(
    (sum, course) => sum + course.passedCount,
    0,
  );
  const leave = (withdraw: boolean) => {
    if (withdraw) clearAppState();
    clearSession();
    navigate("/login", { replace: true });
  };
  const closeConfirm = (open: boolean) => {
    if (!open) setConfirm(null);
  };

  return (
    <div className="scrollbar-hidden flex min-h-0 flex-1 flex-col overflow-y-auto pb-safe-bottom">
      <div className="flex items-center gap-4 px-5 pt-5">
        <InitialAvatar name={app.profile.nickname} size="large" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <Typography
            as="h1"
            className="truncate"
            color="semantic.label.strong"
            variant="heading1"
            weight="bold"
          >
            {app.profile.nickname}
          </Typography>
          <Typography color="semantic.label.alternative" variant="label2">
            {LOGIN_LABEL[app.profile.loginMethod]}
          </Typography>
        </div>
      </div>
      <div className="flex px-5 pt-8 pb-2">
        <Stat label="연속 연습일" value={currentStreak(app)} />
        <Stat label="코스" value={app.courses.length} />
        <Stat label="통과한 구간" value={passed} />
      </div>

      <SectionHeader title="설정" />
      {/* 스위치 행은 스위치만 누른다 — WDS ListCell은 role="switch"를 대신 눌러 주지 않는다. */}
      <ListCell
        alignItems="center"
        disableInteraction
        fillWidth
        trailingContent={
          <ListCellContent variant="switch">
            <Switch
              aria-label="푸시 알림"
              checked={app.pushEnabled}
              onCheckedChange={setPushEnabled}
              // 켜짐은 시안대로 파랑 — 주홍은 경고처럼 보인다.
              sx={{ "--semantic-primary-normal": "var(--color-switch-on)" }}
            />
          </ListCellContent>
        }
      >
        푸시 알림
      </ListCell>
      <ListCell
        alignItems="center"
        fillWidth
        onClick={rowClick(() =>
          toast({ content: "개인정보 약관은 준비 중이에요" }),
        )}
        trailingContent={<ListCellContent variant="chevron" />}
      >
        개인정보 약관
      </ListCell>

      <div className="mt-auto pt-10 pb-6">
        <div className="mx-5 mb-3 border-line-neutral border-t" />
        <ListCell fillWidth onClick={rowClick(() => setConfirm("logout"))}>
          로그아웃
        </ListCell>
        <ListCell fillWidth onClick={rowClick(() => setConfirm("withdraw"))}>
          <span className="text-label-assistive">회원 탈퇴</span>
        </ListCell>
      </div>

      <ConfirmSheet
        confirmLabel="로그아웃"
        description="다시 로그인하면 이어서 쓸 수 있어요."
        onConfirm={() => leave(false)}
        onOpenChange={closeConfirm}
        open={confirm === "logout"}
        title="로그아웃할까요?"
      />
      <ConfirmSheet
        confirmLabel="탈퇴"
        description="코스와 연습 기록이 모두 삭제되고 되돌릴 수 없어요."
        onConfirm={() => leave(true)}
        onOpenChange={closeConfirm}
        open={confirm === "withdraw"}
        title="정말 탈퇴할까요?"
      />
    </div>
  );
}

export default MineScreen;
