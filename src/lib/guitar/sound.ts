import {
  type Chord,
  chordMidi,
  type LeadNote,
  noteMidi,
  STRUM_PATTERN,
} from "@/lib/guitar/music";

// "예시 듣기" 소리 — 녹음 파일 없이 기타 줄 소리를 만들어 낸다(Karplus–Strong: 짧은 잡음을 줄 길이만큼
// 되먹이며 깎아 뜯은 줄처럼 들리게 하는 방식).

let context: AudioContext | null = null;

/** 브라우저는 누른 순간에만 소리를 허락한다 — 버튼 핸들러 안에서 부른다. */
export function getAudioContext(): AudioContext {
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
  return context;
}

const NOTE_SEC = 1.8;
const buffers = new Map<number, AudioBuffer>();

function pluckBuffer(audio: AudioContext, midi: number): AudioBuffer {
  const cached = buffers.get(midi);
  if (cached) return cached;
  const { sampleRate } = audio;
  const period = Math.round(sampleRate / (440 * 2 ** ((midi - 69) / 12)));
  const buffer = audio.createBuffer(1, sampleRate * NOTE_SEC, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < period; i += 1) data[i] = Math.random() * 2 - 1;
  for (let i = period; i < data.length; i += 1) {
    const previous = i > period ? data[i - period - 1] : 0;
    data[i] = (data[i - period] + previous) * 0.498;
  }
  buffers.set(midi, buffer);
  return buffer;
}

interface Pluck {
  midi: number;
  atSec: number;
  gain: number;
}

/** 음들을 예약해 치고, 멈추는 함수를 돌려준다. */
function play(plucks: Pluck[]): () => void {
  const audio = getAudioContext();
  const master = audio.createGain();
  master.connect(audio.destination);
  const start = audio.currentTime + 0.03;
  for (const { atSec, gain, midi } of plucks) {
    const source = audio.createBufferSource();
    const level = audio.createGain();
    source.buffer = pluckBuffer(audio, midi);
    level.gain.value = gain;
    source.connect(level).connect(master);
    source.start(start + atSec);
  }
  return () => {
    master.gain.setTargetAtTime(0, audio.currentTime, 0.03);
    window.setTimeout(() => master.disconnect(), 300);
  };
}

function strum(chord: Chord, atSec: number, up: boolean): Pluck[] {
  const notes = chordMidi(chord);
  const ordered = up ? [...notes].reverse().slice(0, 4) : notes;
  return ordered.map((midi, index) => ({
    atSec: atSec + index * (up ? 0.008 : 0.014),
    gain: up ? 0.13 : 0.18,
    midi,
  }));
}

export function playStrumming(chords: Chord[], bpm: number): () => void {
  const eighth = 30 / bpm;
  return play(
    chords.flatMap((chord, bar) =>
      STRUM_PATTERN.flatMap((stroke, index) =>
        stroke === "rest"
          ? []
          : strum(
              chord,
              (bar * STRUM_PATTERN.length + index) * eighth,
              stroke === "up",
            ),
      ),
    ),
  );
}

export function playMelody(notes: LeadNote[], bpm: number): () => void {
  return play(
    notes.map((note, index) => ({
      atSec: (index * 60) / bpm,
      gain: 0.45,
      midi: noteMidi(note),
    })),
  );
}
