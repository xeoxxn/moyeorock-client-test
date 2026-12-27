import { useEffect, useRef, useState } from "react";

/** 녹음 다시 듣기 — 누를 때마다 처음부터 재생하거나 멈춘다. 화면을 떠나면 멈춘다. */
export function useAudioPlayer(url: string | null) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      audioRef.current = null;
      setPlaying(false);
    },
    [],
  );

  const stop = () => {
    audioRef.current?.pause();
    audioRef.current = null;
    setPlaying(false);
  };

  const toggle = () => {
    if (playing || !url) {
      stop();
      return;
    }
    const audio = new Audio(url);
    audio.onended = stop;
    audioRef.current = audio;
    setPlaying(true);
    audio.play().catch(stop);
  };

  return { playing, stop, toggle };
}
