# Figma "UI 최종 디자인" — WDS(원티드 디자인 시스템) 사용 컨벤션

> 종류: 살아있는 참고 문서. 새 화면을 구현할 때마다 이 문서부터 확인하고, 새로 확정되는 내용을 추가한다.
> 대상 파일: [컨퍼런스 디자인](https://www.figma.com/design/NrVoqKgMPnr2rQ4sOYFV46) (`fileKey: NrVoqKgMPnr2rQ4sOYFV46`), 페이지 "기타 연습 앱 MVP" (`nodeId: 679:10893`)
> - 스플래시와 로그인만 이전 페이지 "UI 최종 디자인"(`404:10893`)의 디자인을 그대로 쓴다.

## 배경

2026-12에 밴드 모임 앱에서 **기타 연습 앱**으로 바꿨다. 악보와 mp3를 올리면 구간별 코스가 만들어지고, 구간마다 백킹·리드를 단계별로 연습한 뒤 녹음해 채점받는다. 색과 글자는 이전 다크 디자인을 이어 쓴다: 중립 검정 바탕(#101012)에 포인트는 주홍(#C64537) 하나, 테두리·그림자 없이 톤 차이와 여백으로 구분한다.

Figma는 Noto Sans KR로 그려져 있다. 코드는 WDS 기본 글꼴(Pretendard)을 그대로 쓴다.

시안이 여러 개인 화면은 이렇게 골랐다.

| 화면 | 고른 시안 |
|---|---|
| 코스 맵 | A3 스테이지맵, 아래에서 위로(짧은 코스 `694:14130`, 긴 코스 `694:14285`) |
| 백킹 연습 단계 | 17-A~D(`733:14708` · `733:14959` · `733:15141` · `733:15403`)를 모두 단계로 쓴다. 코드 잡기 → B → A → C → D |
| 리드 연습 단계 | 18-A~C(`735:14900` · `735:15053` · `735:15238`)를 모두 단계로 쓴다. C → B → A를 두 번 |

## 화면 구현 시 반드시 지킬 것

1. **Figma의 "화면" ≠ 라우트 1개.** 시트(구간 시작·맞았어요·틀렸어요·채점 내역), 빈 홈, 스트로크 설명, 스플래시는 같은 화면 안의 상태다. 새 라우트를 만들지 않는다.
2. **상태 표시줄(9:41)·홈 막대는 구현하지 않는다.** 실기기 흉내 장식이다. 상단 안전영역은 `ScreenLayout`의 `pt-safe-top`이 맡는다.
3. **색·크기를 화면 파일에 하드코딩하지 않는다.** `src/index.css`의 토큰(아래 표)이나 WDS `Typography`/색 토큰 문자열만 쓴다. 새 값이 필요하면 `@theme`에 토큰을 추가한다.
4. **WDS를 무조건 쓴다.** 버튼·입력·목록·탭·배지·아바타·시트는 WDS 컴포넌트에 `sx`로 색·여백만 맞춘다. 맨 `<input>/<select>/<textarea>`는 쓰지 않는다(악보·음원 고르기의 숨긴 `<input type="file">`만 예외).
5. **고정 픽셀 임의값 금지.** `h-[52px]` 대신 Tailwind 스케일(`h-13`·`size-30`·`h-90`)이나 분수(`h-1/3`). 커버 글자처럼 크기에 비례해야 하면 컨테이너 쿼리 단위(`cover-label`). WDS `sx`의 길이는 rem.
6. **에셋은 `src/assets/`에 받아 둔다.** Figma 임시 URL은 7일 뒤 만료된다. 맵 배경 `map/`, 결과 `result/`, 코드 손 그림·높은음자리표 `chord/`, 알림 아이콘 `notify/`, 시작 화면 사진 `photo/`.
7. **앱 데이터는 `src/lib/course/store.ts`의 `useAppState`로 읽는다.** 아직 서버가 없어 localStorage(`moyeorock:guitar`)에 둔다. 목업 코스는 `mockCourses.ts`, 채점은 `grading.ts`(목업, 주소에 `?grade=fail`을 붙여 열면 불합격), 코드·스트로크·멜로디는 `src/lib/guitar/music.ts`다.
8. **기타 줄 방향은 `fretboardLayout.ts`의 `LOW_STRING_ON_TOP` 하나로 정한다.** 시안대로 지판은 6번 줄이 위다. 타브 악보는 표기 관례대로 1번 줄이 위다.
9. **글자 위계**: 화면·대표 이름 22 Bold > 구역 제목 20 Bold > 목록·카드 항목 이름 16 Bold(큰 카드도 16) > 선반 타일 이름·필드 라벨 14 Medium > 본문 15 > 보조 13 > 작은 라벨 12. 시간·날짜·통계 숫자만 예외로 `font-number`(Archivo Black)로 크게. 구역은 선 대신 여백으로 나누고 구역 제목은 모두 `SectionHeader`.
10. **문구는 짧게**("다시 고르기" → "변경", "~하기" 남발 금지).

## WDS 함정 (실제로 앱이 깨졌던 것)

- **`useAlert`에 문자열 라벨을 넘기면 앱 전체가 내려간다.** WDS가 `confirm`/`cancel`을 `Slot`으로 감싸므로 React 엘리먼트여야 한다. 확인은 `ConfirmSheet`를 쓴다.
- **`Typography`에 `text-*` 색 클래스를 붙여도 먹지 않는다.** `color`를 안 넘기면 WDS가 `color: inherit`을 넣어 클래스를 이긴다. `color="semantic.…"`을 넘기거나, 토큰에만 있는 색은 `sx={{ color: "var(--color-…)" }}`로 준다.
- **`Modal`은 닫기 아이콘을 기본으로 넣는다.** 빼려면 `trailingContent={null}`을 넘긴다(`undefined`는 기본값이 된다). `BottomSheet`가 처리한다.
- **손잡이(handle) 바텀 시트는 바깥 누르기·Esc·아래로 끌기를 "닫기"가 아니라 "아래로 접기"(100px만 남기고 열린 채)로 처리한다.** 접힌 시트는 화면을 옮겨도 남아 다음 화면 데이터로 다시 그려진다. `BottomSheet`·`ConfirmSheet`는 `onVisibilityChange`로 접히는 순간 닫는다(`closeWhenHidden`) — 시트를 새로 만들 때도 이 둘을 쓴다.
- **WDS `List`의 margin은 Tailwind 클래스를 이긴다.** `<List className="-mx-5">`는 먹지 않는다 — 시트 여백만큼 당기려면 `<div className="-mx-5"><List>…</List></div>`로 감싼다.
- **`ModalContent`는 좌우 여백을 주지 않는다.** 여백은 `ModalContentItem`이 준다 — 시트는 `BottomSheet`를 쓰면 이미 처리돼 있다.
- **Tailwind 클래스로 WDS 컴포넌트 모양(radius 등)을 덮을 수 없다.** WDS 스타일(emotion)이 우선한다. 꼭 바꿔야 하면 `sx`로.

## 색 — Foundation 토큰 ↔ 코드

`src/index.css`가 `html[data-theme='dark']`의 WDS 시맨틱 변수를 이 팔레트로 덮어써서 WDS 컴포넌트도 같은 색을 쓴다. 화면에서는 Tailwind 별칭만 쓴다.

| Figma 변수 | 값 | Tailwind | WDS 시맨틱 |
|---|---|---|---|
| bg/base | `#101012` | `bg-background` | `background.normal.alternative` |
| bg/elevated | `#1C1C1F` | `bg-surface` | `background.normal.normal` · `background.elevated.normal` |
| bg/press | `#28282C` | `bg-press` | — |
| text/primary · secondary · tertiary | `#F4F4F5` · `#A1A1AA` · `#7A7A83` | `text-label-strong` · `text-label-alternative` · `text-label-assistive` | `label.strong`(=normal) · `label.alternative` · `label.assistive` |
| line/divider | 흰 8% | `border-line-neutral` | `line.normal.neutral` |
| accent/red · stage/surface | `#C64537` | `bg-accent` | `primary.normal` |
| accent/text | `#E35A44` | `text-accent-text` | — ('내 팀'·'D-8'·'1명' 같은 주홍 글자) |
| status/positive · progress · negative | `#5B9BFF` · `#FF9F3D` · `#E35A44` | `*-status-*` | — |
| cover/red · blue · green · violet · teal | `#3F1A1C` · `#18253D` · `#16301F` · `#2A1F3D` · `#12333A` | `bg-cover-*` | — |

그라데이션은 유틸리티로 뺐다: `cover-glow-{red,blue}`(화면 위쪽 글로우), `cover-sheen`(커버 광택), `streak-card`(연속 연습 카드), `stage-map`(맵 배경), `onboarding-scrim`. 위쪽 글로우는 `ScreenLayout`이 헤더 뒤까지 깔고, 화면은 `useScreenBackdrop(...)`으로 고르기만 한다.

## Typography — Figma 텍스트 스타일 ↔ WDS `variant`

| Figma `모여락/*` | 크기 | WDS | 비고 |
|---|---|---|---|
| Display | 28 Bold | `title2` bold | |
| Title | 22 Bold | `heading1` bold | 화면·대표 이름, 피드백 문장 |
| Heading | 20 Bold | `heading2` bold | 구역 제목(`SectionHeader` size medium) |
| Body Strong | 16 Bold | `body1` bold | 목록·카드 항목 이름 |
| Body | 15 Regular | `body2` regular | 본문·알림 문장 |
| Label | 14 Medium | `label1` medium | 필드 라벨·선반 타일 이름·"수정"·"전체 보기" |
| Meta | 13 Regular | `label2` regular | 보조 줄 |
| Caption | 12 Medium | `caption1` medium | 요일·시간·작은 라벨 |
| Number | Archivo Black 22 / 52 | `font-number text-number` / `text-number-lg` | 연속 일수·통계·코드 이름 |

WDS non-title `bold`는 600이다(Figma Bold 700과 차이는 그대로 둔다). 색은 `color="semantic.label.strong"`처럼 dot-path로 넘긴다.

## 공통 컴포넌트

| 쓰임 | 코드 | WDS 바탕 |
|---|---|---|
| 헤더 · 구역 제목 | `components/ui/ScreenHeader` · `SectionHeader` | TopNavigation · SectionHeader |
| 하단 버튼 | `components/ui/BottomActionArea` | ActionArea |
| 회색 보조 버튼(예시 듣기·다시 연주) | `components/ui/AssistButton` | Button |
| 시트 | `components/ui/BottomSheet` · `ConfirmSheet` | Modal bottom |
| 진행 막대 · 숫자 통계 · 이니셜 | `components/ui/ProgressTrack` · `Stat` · `InitialAvatar` | — |
| 코스 커버 · 파형 · 로고 | `components/music/Cover` · `Waveform` · `Brand` | — |
| 기다리는 화면 로고 | `components/ui/LoaderLogo` | — (CSS `loader-logo-bars`) |

연습 화면에서만 쓰는 지판·악보·녹음 부품은 `src/features/practice/components/`에 있다. 화면 뼈대는 `useScreenHeader(<ScreenHeader/>)` + `useScreenBackdrop(...)` + `<ScreenBody>` + (있으면) `<BottomActionArea>`다. 헤더 JSX는 `useMemo`로 감싼다.

## 녹음과 소리

- 녹음은 `useRecorder`(MediaRecorder)가 맡는다. 마이크를 못 쓰면 토스트로 알리고 녹음 없이 이어 간다. 이때 듣기는 꺼진다.
- 예시 소리는 `src/lib/guitar/sound.ts`가 Web Audio로 만든다. 음원 파일은 없다.
- 채점과 코드 판정은 목업이다. 서버가 붙으면 `grading.ts`를 바꾼다.

## 로딩 애니메이션

보드 `589:24247`(Loader/Logo). 애니메이션은 `src/index.css` 맨 아래에 있고, 동작 줄이기(`prefers-reduced-motion`)에서는 멈춘다.

- **LoaderLogo**: 주홍 피크 + 진한 막대 3개. 막대가 왼쪽부터 0.2초 간격으로 `scaleY 1 → 1.5 / 1.2 / 1.4 → 1`(ease-out-back `cubic-bezier(0.45, 1.45, 0.8, 1)`), 2.4초 반복, 가운데 기준. **목표 배율은 막대가 피크 밖으로 나가지 않게 맞춘 값이라 바꾸지 않는다.** 피크와 막대를 따로 그려야 해서 `BrandSymbol`(막대 구멍을 뚫은 한 덩어리)이 아니라 `brandPaths.ts`의 외곽선 + 막대 `<rect>`로 그린다.

## 앱 첫 진입 — 스플래시(00) → 로그인(08)

`src/app/AppSplash.tsx`가 `ScreenLayout`의 `overlay`로 앱 컬럼 전체를 덮는다. 진행 단계는 `src/app/intro.ts`(`useIntroPhase`)에 있고 로그인 화면이 같이 본다.

1. 인증 확인(`src/lib/auth/session.ts`의 `hasSession` — 백엔드 연동 전이라 localStorage 표시)을 하는 동안 주홍 바탕 + 검은 세로 로고(로그인 로고의 1.5배)를 가운데 띄우고 막대 웨이브를 **한 번** 돌린다(0.3초부터 0.18초 간격, LoaderLogo와 같은 배율·곡선). 갈 화면은 처음부터 스플래시 뒤에 깔아 둔다.
2. 로그인 전이면 0.8초 ease-in-out으로 주홍 바탕이 사라지고, 로고가 작아지며 로그인 화면 로고 자리로 옮겨 가고(공유 요소), 색이 검정에서 원래 색(피크 주홍 · 막대 진한색 · 워드마크 흰색)으로 돌아온다. 로그인 화면은 그동안 자기 로고를 숨기고 사진·부제·버튼을 페이드인한다.
3. 이미 로그인했으면 로고째 페이드아웃하고 열려던 화면(기본 홈)을 보여 준다.

로그인 표시는 이메일 로그인·가입 완료(09)에서 남기고 로그아웃·탈퇴에서 지운다. 안드로이드 홈 화면 실행 스플래시가 이 화면과 이어지도록 `public/manifest.webmanifest`의 `background_color`는 `#C64537`이다(`theme_color`는 `#101012` 그대로).

## 아이콘

전부 `@wanteddev/wds-icon`을 쓴다. WDS에 없는 것만 Figma에서 받는다: 알림 아이콘 `src/assets/notify/*`, 결과 화면 그림 `src/assets/result/*`, 맵 배경 그림 `src/assets/map/*`.

## 라우팅 컨벤션

`src/app/router.tsx`가 섹션별 `src/features/<섹션>/routes.tsx`를 합친다. 각 routes 파일 머리 주석에 그 섹션의 화면 흐름을 적어 둔다. 새 화면을 추가할 때 그 주석도 함께 고친다.

| 경로 | 화면 |
|---|---|
| `/` · `/notifications` · `/mine` | 홈 · 알림 · 마이페이지 |
| `/course/new` · `/course/building` · `/course/:courseId` | 코스 만들기 · 만드는 중 · 코스 맵 |
| `/course/:courseId/practice/:section/:part?step=n` | 연습 단계(`part`는 `backing` · `lead`) |
| `/course/:courseId/play/:section/:part` | 구간 연주(`section`이 `full`이면 전체 곡) |
| `/course/:courseId/result/:section/:part` | 채점 결과 |

1. 화면 파일은 `src/features/<섹션>/<화면이름>Screen.tsx`. 섹션은 onboarding · home · course · practice · mine이다. 하단 탭은 없다.
2. 헤더는 화면 안에서 `useScreenHeader(<ScreenHeader … />)`.
3. 연습 단계는 쿼리(`?step=n`)로 남긴다.
