import { Typography } from "@wanteddev/wds";
import { IconCheckThick, IconLockFill, IconPlay } from "@wanteddev/wds-icon";

import electricGuitar from "@/assets/map/electric-guitar.svg";
import { type MapPoint, rem } from "@/features/course/mapLayout";
import { cn } from "@/lib/cn";

export type NodeStatus = "current" | "locked" | "passed";

const FACE_CLASS = {
  locked: "bg-press text-label-assistive",
  open: "bg-accent text-label-strong",
  song: "bg-status-progress",
};

interface MapNodeProps {
  point: MapPoint;
  status: NodeStatus;
  title: string;
  /** 구간의 마디 범위. 전체 곡은 없다. */
  caption?: string;
  song?: boolean;
  onClick: () => void;
}

// 맵의 동그란 단추 — 앞면 아래로 8px 내려온 같은 색 어두운 옆면이 두께다. 이름은 길이 비는 쪽(가운데보다
// 오른쪽에 있으면 왼쪽)에 두고, 지금 구간만 이름 대신 "N구간 시작" 말풍선을 단다.
function MapNode({
  caption,
  onClick,
  point,
  song = false,
  status,
  title,
}: MapNodeProps) {
  const labelOnLeft = !song && point.dx > -1;
  const face = song
    ? FACE_CLASS.song
    : FACE_CLASS[status === "locked" ? "locked" : "open"];
  const bubble = status === "current" && !song;

  return (
    <button
      aria-label={[title, caption, status === "locked" && "잠김"]
        .filter(Boolean)
        .join(", ")}
      className="group absolute -translate-x-1/2 translate-y-1/2"
      onClick={onClick}
      style={{
        bottom: rem(point.bottom),
        left: `calc(50% + ${rem(point.dx)})`,
      }}
      type="button"
    >
      <span
        className={cn(
          "relative block",
          song ? "size-22.5" : "size-17.5",
          "transition-transform group-active:translate-y-1",
        )}
      >
        <span
          className={cn("absolute inset-0 translate-y-2 rounded-full", face)}
        >
          <span className="absolute inset-0 rounded-full bg-static-black/40" />
        </span>
        <span
          className={cn(
            "absolute inset-0 flex items-center justify-center rounded-full",
            face,
          )}
        >
          <span
            className={cn(
              "absolute rounded-full bg-static-white/12",
              song ? "size-18" : "size-13",
            )}
          />
          {song ? (
            <img alt="" className="relative" src={electricGuitar} />
          ) : status === "passed" ? (
            <IconCheckThick className="relative size-7" />
          ) : status === "current" ? (
            <IconPlay className="relative size-7" />
          ) : (
            <IconLockFill className="relative size-7" />
          )}
        </span>
      </span>

      <span
        className={cn(
          "absolute top-1/2 flex -translate-y-1/2 flex-col whitespace-nowrap",
          labelOnLeft ? "right-full mr-4 items-end" : "left-full ml-4",
        )}
      >
        {bubble ? (
          <span className="relative rounded-xl bg-label-strong px-3.5 py-1.5">
            <span
              className={cn(
                "absolute top-1/2 size-3 -translate-y-1/2 rotate-45 bg-label-strong",
                labelOnLeft ? "-right-1.5" : "-left-1.5",
              )}
            />
            <Typography
              as="span"
              className="relative"
              sx={{ color: "var(--color-accent)" }}
              variant="label1"
              weight="bold"
            >
              {title} 시작
            </Typography>
          </span>
        ) : (
          <>
            <Typography
              as="span"
              color="semantic.label.strong"
              variant={song ? "body1" : "label1"}
              weight={song ? "bold" : "medium"}
            >
              {title}
            </Typography>
            {caption && (
              <Typography
                as="span"
                className="opacity-75"
                color="semantic.label.strong"
                variant="caption1"
              >
                {caption}
              </Typography>
            )}
          </>
        )}
      </span>
    </button>
  );
}

export default MapNode;
