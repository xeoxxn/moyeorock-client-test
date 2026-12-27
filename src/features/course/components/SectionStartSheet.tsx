import {
  ActionArea,
  ActionAreaButton,
  Typography,
  WithInteraction,
} from "@wanteddev/wds";
import { useState } from "react";

import BottomSheet from "@/components/ui/BottomSheet";
import { cn } from "@/lib/cn";
import { barRange } from "@/lib/course/store";
import type { Part, Section } from "@/lib/course/types";

const PARTS: { value: Part; label: string; description: string }[] = [
  { description: "코드와 스트로크", label: "백킹", value: "backing" },
  { description: "악보 보고 멜로디", label: "리드", value: "lead" },
];

const STAGES: Record<Part, string[]> = {
  backing: ["코드 익히기", "스트로크 연습", "구간 연주와 채점"],
  lead: ["지판에서 자리 익히기", "악보 보고 치기", "구간 연주와 채점"],
};

// 10-C 구간 시작(682:13612) — 백킹/리드를 고르고 시작한다. 전체 곡은 연습 단계 없이 바로 연주한다.
interface SectionStartSheetProps {
  title: string;
  section: Section;
  fullSong: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStart: (part: Part) => void;
}

function SectionStartSheet({
  fullSong,
  onOpenChange,
  onStart,
  open,
  section,
  title,
}: SectionStartSheetProps) {
  const [part, setPart] = useState<Part>("backing");
  const stages = fullSong ? ["전체 곡 연주와 채점"] : STAGES[part];

  return (
    <BottomSheet
      footer={
        <ActionArea variant="strong">
          <ActionAreaButton onClick={() => onStart(part)} variant="main">
            시작하기
          </ActionAreaButton>
        </ActionArea>
      }
      onOpenChange={onOpenChange}
      open={open}
    >
      <Typography
        as="h2"
        color="semantic.label.strong"
        variant="heading1"
        weight="bold"
      >
        {title}
      </Typography>
      <Typography color="semantic.label.alternative" variant="label2">
        {barRange(section)}
        {!fullSong && ` · 코드 ${section.chords.join(" ")}`}
      </Typography>
      <div
        aria-label="연습할 파트"
        className="mt-5 grid grid-cols-2 gap-3"
        role="radiogroup"
      >
        {PARTS.map((option) => {
          const selected = option.value === part;
          return (
            <WithInteraction key={option.value} variant="light">
              {/* biome-ignore lint/a11y/useSemanticElements: 설명이 든 카드라 WDS Radio 대신 버튼으로 그린다 */}
              <button
                aria-checked={selected}
                className={cn(
                  "flex h-22 flex-col items-start justify-center gap-1 rounded-2xl border-2 px-4",
                  selected
                    ? "border-accent bg-accent/16"
                    : "border-transparent bg-press",
                )}
                onClick={() => setPart(option.value)}
                role="radio"
                type="button"
              >
                <Typography
                  as="span"
                  color="semantic.label.strong"
                  variant="body1"
                  weight="bold"
                >
                  {option.label}
                </Typography>
                <Typography
                  as="span"
                  color="semantic.label.alternative"
                  variant="label2"
                >
                  {option.description}
                </Typography>
              </button>
            </WithInteraction>
          );
        })}
      </div>
      <ol className="mt-5 flex flex-col gap-2">
        {stages.map((stage, index) => (
          <li className="flex items-center justify-between" key={stage}>
            <Typography as="span" color="semantic.label.strong" variant="body2">
              {stage}
            </Typography>
            <Typography
              as="span"
              color="semantic.label.alternative"
              variant="label1"
              weight="medium"
            >
              {index + 1}단계
            </Typography>
          </li>
        ))}
      </ol>
    </BottomSheet>
  );
}

export default SectionStartSheet;
