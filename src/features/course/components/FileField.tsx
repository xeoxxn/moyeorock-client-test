import { TextButton, Typography, WithInteraction } from "@wanteddev/wds";
import { IconDocumentText, IconUpload } from "@wanteddev/wds-icon";
import { type ReactNode, useRef } from "react";

import FieldLabel from "@/components/ui/FieldLabel";

// 파일 올리기 칸(04) — 비었으면 점선 상자, 올렸으면 파일 이름 + "변경"(05). 파일 고르기만 숨긴
// <input type="file">을 쓴다(WDS에 파일 입력이 없다).
interface FileFieldProps {
  label: string;
  icon: "audio" | "score";
  accept: string;
  emptyLabel: string;
  emptyHint: string;
  fileName?: string;
  fileMeta: string;
  onPick: (file: File) => void;
  /** 파일 정보 아래에 더 보여 줄 것(음원 파형) */
  children?: ReactNode;
}

function FileField({
  accept,
  children,
  emptyHint,
  emptyLabel,
  fileMeta,
  fileName,
  icon,
  label,
  onPick,
}: FileFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const open = () => inputRef.current?.click();

  return (
    <div className="flex flex-col gap-2">
      <FieldLabel>{label}</FieldLabel>
      <input
        accept={accept}
        aria-label={label}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onPick(file);
          // 같은 파일을 다시 골라도 change가 나게 비운다.
          event.target.value = "";
        }}
        ref={inputRef}
        type="file"
      />
      {fileName === undefined ? (
        <WithInteraction variant="light">
          <button
            className="flex h-32 w-full flex-col items-center justify-center rounded-xl border border-label-assistive border-dashed bg-surface text-label-strong"
            onClick={open}
            type="button"
          >
            {icon === "score" ? (
              <IconDocumentText className="mb-2 size-7" />
            ) : (
              <IconUpload className="mb-2 size-7" />
            )}
            <Typography as="span" variant="body1" weight="bold">
              {emptyLabel}
            </Typography>
            <Typography
              as="span"
              color="semantic.label.alternative"
              variant="label2"
            >
              {emptyHint}
            </Typography>
          </button>
        </WithInteraction>
      ) : (
        <div className="rounded-xl bg-surface p-4">
          <div className="flex items-center gap-4">
            {icon === "score" && (
              <IconDocumentText className="size-7 shrink-0 text-label-strong" />
            )}
            <div className="min-w-0 flex-1">
              <Typography
                as="p"
                className="truncate"
                color="semantic.label.strong"
                variant="body1"
                weight="bold"
              >
                {fileName}
              </Typography>
              <Typography
                as="p"
                color="semantic.label.alternative"
                variant="label2"
              >
                {fileMeta}
              </Typography>
            </div>
            <TextButton color="assistive" onClick={open} size="small">
              변경
            </TextButton>
          </div>
          {children}
        </div>
      )}
    </div>
  );
}

export default FileField;
