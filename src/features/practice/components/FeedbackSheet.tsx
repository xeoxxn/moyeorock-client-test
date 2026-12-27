import { ActionArea, ActionAreaButton, Typography } from "@wanteddev/wds";

import BottomSheet from "@/components/ui/BottomSheet";
import type { StepFeedback } from "@/lib/course/grading";

// 14 맞음 · 15 틀림 — 맞으면 "다시 치기 / 다음", 틀리면 "건너뛰기 / 다시 해 보기". 그냥 닫으면 같은 단계에 남는다.
interface FeedbackSheetProps {
  feedback: StepFeedback | null;
  open: boolean;
  nextLabel: string;
  onClose: () => void;
  onNext: () => void;
}

function FeedbackSheet({
  feedback,
  nextLabel,
  onClose,
  onNext,
  open,
}: FeedbackSheetProps) {
  if (!feedback) return null;
  const { correct } = feedback;
  return (
    <BottomSheet
      footer={
        <ActionArea variant="neutral">
          <ActionAreaButton
            onClick={correct ? onClose : onNext}
            sx={{
              backgroundColor: "var(--color-press)",
              boxShadow: "none",
              color: "var(--color-label-strong)",
            }}
            variant="alternative"
          >
            {correct ? "다시 치기" : "건너뛰기"}
          </ActionAreaButton>
          <ActionAreaButton onClick={correct ? onNext : onClose} variant="main">
            {correct ? nextLabel : "다시 해 보기"}
          </ActionAreaButton>
        </ActionArea>
      }
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      open={open}
    >
      <Typography
        as="h2"
        sx={{
          color: correct
            ? "var(--color-status-positive)"
            : "var(--color-accent-text)",
        }}
        variant="heading2"
        weight="bold"
      >
        {feedback.title}
      </Typography>
      <Typography
        className="mt-2 whitespace-pre-line"
        color="semantic.label.alternative"
        variant="body2"
      >
        {feedback.description}
      </Typography>
    </BottomSheet>
  );
}

export default FeedbackSheet;
