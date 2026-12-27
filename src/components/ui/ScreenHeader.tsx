import { TopNavigation, TopNavigationButton } from "@wanteddev/wds";
import { IconChevronLeft, IconClose } from "@wanteddev/wds-icon";
import { useNavigate } from "react-router-dom";

// 하위 화면의 상단 바 — WDS TopNavigation. 홈(HomeHeader) · 코스 맵(MapHeader) · 연습(PracticeHeader)은
// 모양이 달라 각자 그리고, 뒤로가기 버튼은 모두 BackButton을 쓴다.
// - normal: 뒤로가기 + 가운데 제목(없으면 비움)
// - close: 흐름의 끝(가입 완료) — 뒤로가기 없이 오른쪽 닫기만
type ScreenHeaderProps =
  | { variant: "close"; onClose: () => void }
  | { variant?: "normal"; title?: string; onBack?: () => void };

export function BackButton({ onBack }: { onBack?: () => void }) {
  const navigate = useNavigate();
  return (
    <TopNavigationButton
      aria-label="뒤로 가기"
      onClick={onBack ?? (() => navigate(-1))}
    >
      <IconChevronLeft />
    </TopNavigationButton>
  );
}

function ScreenHeader(props: ScreenHeaderProps) {
  if (props.variant === "close") {
    return (
      <TopNavigation
        background={false}
        trailingContent={
          <TopNavigationButton aria-label="닫기" onClick={props.onClose}>
            <IconClose />
          </TopNavigationButton>
        }
        variant="normal"
      />
    );
  }

  return (
    <TopNavigation
      background={false}
      leadingContent={<BackButton onBack={props.onBack} />}
      variant="normal"
    >
      {props.title}
    </TopNavigation>
  );
}

export default ScreenHeader;
