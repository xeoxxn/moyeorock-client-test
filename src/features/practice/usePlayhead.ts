import { useCallback, useEffect, useRef, useState } from "react";

// 박자선 — start를 부르면 0에서 total까지 bpm에 맞춰 흐르고, 끝까지 가면 onEnd를 부른다. 악보·블록·
// 손 움직임 그림이 모두 이 위치 하나를 본다. 단위는 8분음표(eighthsPerUnit 1) 또는 4분음표(2)다.
interface PlayheadOptions {
  total: number;
  bpm: number;
  eighthsPerUnit: 1 | 2;
}

export function usePlayhead({ bpm, eighthsPerUnit, total }: PlayheadOptions) {
  const [position, setPosition] = useState(0);
  const [running, setRunning] = useState(false);
  const frame = useRef(0);

  const stop = useCallback(() => {
    window.cancelAnimationFrame(frame.current);
    setRunning(false);
    setPosition(0);
  }, []);

  const start = useCallback(
    (onEnd: () => void) => {
      window.cancelAnimationFrame(frame.current);
      const unitMs = (30_000 / bpm) * eighthsPerUnit;
      const startedAt = performance.now();
      setPosition(0);
      setRunning(true);
      const tick = () => {
        const next = (performance.now() - startedAt) / unitMs;
        if (next >= total) {
          setRunning(false);
          setPosition(0);
          onEnd();
          return;
        }
        setPosition(next);
        frame.current = window.requestAnimationFrame(tick);
      };
      frame.current = window.requestAnimationFrame(tick);
    },
    [bpm, eighthsPerUnit, total],
  );

  useEffect(() => () => window.cancelAnimationFrame(frame.current), []);

  return { position, running, start, stop };
}
