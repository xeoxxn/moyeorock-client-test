import {
  createContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

export type SetScreenHeader = Dispatch<SetStateAction<ReactNode>>;

export const ScreenHeaderContext = createContext<SetScreenHeader | null>(null);

/** 화면 위쪽에 까는 그라데이션. 헤더 뒤까지 깔려야 해서 화면이 아니라 ScreenLayout이 그린다. */
export type ScreenBackdrop = "cover-red" | "cover-blue";

export type SetScreenBackdrop = Dispatch<SetStateAction<ScreenBackdrop | null>>;

export const ScreenBackdropContext = createContext<SetScreenBackdrop | null>(
  null,
);
