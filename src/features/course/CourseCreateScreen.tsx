import { Typography } from "@wanteddev/wds";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Waveform from "@/components/music/Waveform";
import BottomActionArea from "@/components/ui/BottomActionArea";
import ScreenBody from "@/components/ui/ScreenBody";
import ScreenHeader from "@/components/ui/ScreenHeader";
import TextInputField from "@/components/ui/TextInputField";
import { useScreenHeader } from "@/components/ui/useScreenHeader";
import FileField from "@/features/course/components/FileField";
import { formatTime } from "@/lib/format";

function formatSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))}KB`
    : `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}

/** 음원 길이 — 브라우저가 못 읽는 파일이면 null */
function readDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const finish = (duration: number | null) => {
      URL.revokeObjectURL(url);
      resolve(duration);
    };
    audio.onloadedmetadata = () =>
      finish(Number.isFinite(audio.duration) ? audio.duration : null);
    audio.onerror = () => finish(null);
    audio.src = url;
  });
}

// 04 코스 만들기(680:12067) · 05 파일 올림(680:12267). 제목·악보·음원이 다 있어야 만들 수 있다.
function CourseCreateScreen() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [score, setScore] = useState<File | null>(null);
  const [audio, setAudio] = useState<{
    file: File;
    durationSec: number | null;
  } | null>(null);

  useScreenHeader(useMemo(() => <ScreenHeader title="코스 만들기" />, []));

  const pickAudio = async (file: File) => {
    setAudio({ durationSec: null, file });
    const durationSec = await readDuration(file);
    setAudio((current) =>
      current?.file === file ? { durationSec, file } : current,
    );
  };

  return (
    <>
      <ScreenBody className="flex flex-col gap-6 px-5 pt-4">
        <TextInputField
          label="곡 제목"
          maxLength={40}
          onChange={setTitle}
          placeholder="곡 제목을 입력해 주세요"
          value={title}
        />
        <FileField
          accept="application/pdf,image/*"
          emptyHint="PDF 또는 사진"
          emptyLabel="악보 올리기"
          fileMeta={
            score
              ? `${score.type === "application/pdf" ? "PDF" : "사진"} · ${formatSize(score.size)}`
              : ""
          }
          fileName={score?.name}
          icon="score"
          label="악보"
          onPick={setScore}
        />
        <div className="flex flex-col gap-3">
          <FileField
            accept="audio/mpeg,.mp3"
            emptyHint="mp3 파일"
            emptyLabel="음원 올리기"
            fileMeta={
              audio
                ? [
                    audio.durationSec !== null && formatTime(audio.durationSec),
                    formatSize(audio.file.size),
                  ]
                    .filter(Boolean)
                    .join(" · ")
                : ""
            }
            fileName={audio?.file.name}
            icon="audio"
            label="음원"
            onPick={pickAudio}
          >
            <Waveform className="mt-3 h-10 w-full text-label-assistive" />
          </FileField>
          <Typography color="semantic.label.alternative" variant="label2">
            악보의 마디 순서대로 구간을 나눠 코스를 만들어요.
          </Typography>
        </div>
      </ScreenBody>
      <BottomActionArea
        disabled={!title.trim() || !score || !audio}
        label="코스 만들기"
        onClick={() =>
          navigate("/course/building", {
            replace: true,
            state: { title: title.trim() },
          })
        }
      />
    </>
  );
}

export default CourseCreateScreen;
