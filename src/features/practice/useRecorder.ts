import { useCallback, useEffect, useRef, useState } from "react";

import { getAudioContext } from "@/lib/guitar/sound";

export interface Recording {
  url: string;
  /** 파형 막대 높이(0~1) */
  peaks: number[];
}

const LEVEL_INTERVAL_MS = 50;

/** 레벨 목록을 막대 개수에 맞게 줄인다(칸마다 가장 큰 값). */
export function toPeaks(levels: number[], count: number): number[] {
  const loudest = Math.max(...levels, 0.01);
  return Array.from({ length: count }, (_, index) => {
    const from = Math.floor((index * levels.length) / count);
    const to = Math.max(
      from + 1,
      Math.floor(((index + 1) * levels.length) / count),
    );
    return Math.max(0, ...levels.slice(from, to)) / loudest;
  });
}

// 마이크 녹음 — 녹음 파일과 지금 소리 크기를 준다. start는 마이크를 켰으면 true, 권한이 없거나 못 켜면
// false를 돌려준다(채점이 목업이라 화면은 마이크 없이도 이어진다).
export function useRecorder(barCount: number) {
  const [level, setLevel] = useState(0);
  const [levels, setLevels] = useState<number[]>([]);
  const session = useRef<{
    stream: MediaStream;
    recorder: MediaRecorder;
    timer: number;
    source: MediaStreamAudioSourceNode;
    levels: number[];
    chunks: Blob[];
  } | null>(null);
  const mounted = useRef(true);

  const start = useCallback(async (): Promise<boolean> => {
    try {
      const audio = getAudioContext();
      const stream = await navigator.mediaDevices.getUserMedia({
        // 사람 목소리용 보정은 기타 소리를 깎아서 끈다.
        audio: {
          autoGainControl: false,
          echoCancellation: false,
          noiseSuppression: false,
        },
      });
      // 권한을 묻는 사이 화면을 떠났으면 바로 끈다.
      if (!mounted.current) {
        for (const track of stream.getTracks()) track.stop();
        return false;
      }
      const source = audio.createMediaStreamSource(stream);
      const analyser = audio.createAnalyser();
      source.connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      const recorder = new MediaRecorder(stream);
      const collected: number[] = [];
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => chunks.push(event.data);
      const timer = window.setInterval(() => {
        analyser.getFloatTimeDomainData(samples);
        const rms = Math.sqrt(
          samples.reduce((sum, value) => sum + value * value, 0) /
            samples.length,
        );
        const next = Math.min(1, rms * 5);
        collected.push(next);
        setLevel(next);
        setLevels([...collected]);
      }, LEVEL_INTERVAL_MS);
      recorder.start();
      session.current = {
        chunks,
        levels: collected,
        recorder,
        source,
        stream,
        timer,
      };
      setLevels([]);
      return true;
    } catch {
      return false;
    }
  }, []);

  /** 녹음을 끝내고 파일을 돌려준다. 마이크를 못 켰으면 null. */
  const stop = useCallback(async (): Promise<Recording | null> => {
    const current = session.current;
    if (!current) return null;
    session.current = null;
    window.clearInterval(current.timer);
    current.source.disconnect();
    setLevel(0);
    await new Promise<void>((resolve) => {
      current.recorder.onstop = () => resolve();
      current.recorder.stop();
    });
    for (const track of current.stream.getTracks()) track.stop();
    const blob = new Blob(current.chunks, { type: current.recorder.mimeType });
    return {
      peaks: toPeaks(current.levels, barCount),
      url: URL.createObjectURL(blob),
    };
  }, [barCount]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const current = session.current;
      if (!current) return;
      session.current = null;
      window.clearInterval(current.timer);
      current.recorder.stop();
      for (const track of current.stream.getTracks()) track.stop();
    };
  }, []);

  return { level, levels, start, stop };
}
