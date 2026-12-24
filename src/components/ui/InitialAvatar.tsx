import { cn } from "@/lib/cn";

// 프로필 사진이 없는 앱이라 이름 첫 글자를 동그라미에 담는다 — 홈(44) · 마이페이지(72).
const SIZE_CLASS = {
  large: "size-18 text-number",
  medium: "size-11 text-base",
} as const;

interface InitialAvatarProps {
  name: string;
  size: keyof typeof SIZE_CLASS;
}

function InitialAvatar({ name, size }: InitialAvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-press font-bold text-label-strong",
        SIZE_CLASS[size],
      )}
    >
      {name.slice(0, 1)}
    </span>
  );
}

export default InitialAvatar;
