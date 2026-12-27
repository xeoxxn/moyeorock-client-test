import {
  FormControl,
  FormErrorMessage,
  FormField,
  FormLabel,
  FormMessage,
  TextField,
  TextFieldButton,
} from "@wanteddev/wds";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import BottomActionArea from "@/components/ui/BottomActionArea";
import { fieldLabelSx } from "@/components/ui/FieldLabel";
import ScreenBody from "@/components/ui/ScreenBody";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useScreenHeader } from "@/components/ui/useScreenHeader";
import StepHeading from "@/features/onboarding/components/StepHeading";
import { isNicknameTaken } from "@/lib/course/mockCourses";
import { startAsNewUser } from "@/lib/course/store";
import type { LoginMethod } from "@/lib/course/types";

interface NicknameLocationState {
  /** 카카오 닉네임(약관 동의) 또는 이메일 가입 이름 — 서버가 임시 닉네임으로 쓰는 값 */
  nickname?: string;
  loginMethod?: LoginMethod;
}

type CheckResult = "available" | "taken";

// 가입의 마지막 단계(질문 + 입력). 입력칸 안 "중복 확인"을 통과한 닉네임일 때만 넘어가고, 닉네임을
// 고치면 다시 확인해야 한다.
function OnboardingNicknameScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as NicknameLocationState | null;
  const initialNickname = state?.nickname ?? "";
  const [nickname, setNickname] = useState(initialNickname);
  // 어떤 닉네임을 확인했는지까지 들고 있어야 입력이 바뀌면 결과를 무효로 볼 수 있다.
  const [checked, setChecked] = useState<{
    nickname: string;
    result: CheckResult;
  } | null>(null);

  useScreenHeader(useMemo(() => <ScreenHeader />, []));

  const trimmed = nickname.trim();
  const result = checked?.nickname === trimmed ? checked.result : undefined;

  const checkNickname = () => {
    setChecked({
      nickname: trimmed,
      result: isNicknameTaken(trimmed) ? "taken" : "available",
    });
  };

  // 새로 가입한 사람은 코스가 없는 홈(Figma 03)에서 시작한다.
  const finish = () => {
    startAsNewUser({
      loginMethod: state?.loginMethod ?? "email",
      nickname: trimmed,
    });
    navigate("/onboarding/complete", { replace: true });
  };

  return (
    <>
      <ScreenBody className="px-5 pt-5">
        <div className="mb-8">
          <StepHeading
            description="홈과 마이페이지에 보이는 이름이에요"
            title="어떻게 불러드릴까요?"
          />
        </div>
        <FormField>
          <FormLabel sx={fieldLabelSx}>닉네임</FormLabel>
          <FormControl>
            <TextField
              autoComplete="nickname"
              invalid={result === "taken"}
              onChange={(event) => setNickname(event.target.value)}
              placeholder="닉네임을 입력해 주세요"
              positive={result === "available"}
              trailingButton={
                <TextFieldButton
                  disabled={trimmed === "" || result !== undefined}
                  onClick={checkNickname}
                >
                  중복 확인
                </TextFieldButton>
              }
              value={nickname}
              width="100%"
            />
          </FormControl>
          {result === "taken" ? (
            <FormErrorMessage>
              이미 다른 사람이 쓰고 있는 닉네임이에요
            </FormErrorMessage>
          ) : (
            <FormMessage
              color={
                result === "available"
                  ? "semantic.status.positive"
                  : "semantic.label.alternative"
              }
            >
              {result === "available"
                ? "사용할 수 있는 닉네임이에요"
                : "중복 확인을 해 주세요"}
            </FormMessage>
          )}
        </FormField>
      </ScreenBody>
      <BottomActionArea
        disabled={result !== "available"}
        label="다음"
        onClick={finish}
      />
    </>
  );
}

export default OnboardingNicknameScreen;
