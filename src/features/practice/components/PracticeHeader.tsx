import { Typography } from "@wanteddev/wds";

import ProgressTrack from "@/components/ui/ProgressTrack";
import { BackButton } from "@/components/ui/ScreenHeader";

// 연습 단계의 상단 바 — 제목 대신 진행 막대와 "2 / 8"
interface PracticeHeaderProps {
  current: number;
  total: number;
}

function PracticeHeader({ current, total }: PracticeHeaderProps) {
  return (
    <header className="flex h-14 items-center gap-3 px-5">
      <BackButton />
      <ProgressTrack
        className="h-2 flex-1 bg-press"
        label="연습 진행"
        value={current / total}
      />
      <Typography
        className="min-w-10 text-right"
        color="semantic.label.alternative"
        variant="label1"
        weight="medium"
      >
        {current} / {total}
      </Typography>
    </header>
  );
}

export default PracticeHeader;
