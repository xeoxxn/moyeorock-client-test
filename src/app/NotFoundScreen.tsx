import { Button, Typography } from "@wanteddev/wds";
import { useNavigate } from "react-router-dom";

// 없는 주소나 지워진 코스로 들어왔을 때. 코스 화면들도 코스를 못 찾으면 이 화면을 그린다.
function NotFoundScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 text-center">
      <Typography
        as="h1"
        color="semantic.label.strong"
        variant="heading2"
        weight="bold"
      >
        찾을 수 없는 화면이에요
      </Typography>
      <Typography color="semantic.label.alternative" variant="body2">
        주소가 바뀌었거나 없는 코스예요.
      </Typography>
      <div className="pt-4">
        <Button
          color="assistive"
          onClick={() => navigate("/", { replace: true })}
          size="medium"
        >
          홈으로
        </Button>
      </div>
    </div>
  );
}

export default NotFoundScreen;
