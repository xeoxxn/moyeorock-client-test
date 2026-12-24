// 방금 한 구간 연주의 녹음 — 결과 화면의 "듣기"가 쓴다. 서버에 올리기 전이라 앱을 새로 열면 사라진다.
let lastUrl: string | null = null;

export function setLastRecording(url: string | null): void {
  if (lastUrl && lastUrl !== url) URL.revokeObjectURL(lastUrl);
  lastUrl = url;
}

export function getLastRecording(): string | null {
  return lastUrl;
}
