# DESIGN.md — 커플이 아님을 증명하세요

> 이 문서 하나만 읽고 작업해도 네 명 모두 같은 결과를 내도록 쓴 공통 디자인 기준이다.
> 규칙 강도: **[MUST]** 반드시 / **[SHOULD]** 권장(어기면 PR 설명에 이유, D3) / **[NEVER]** 금지
> 수치는 폭 **360px** 기준으로 먼저 적고, 390px·480px에서 달라지는 점만 따로 적는다.

---

## 바로 복사해서 쓰는 블록

### A. `src/styles/tokens.css` — `:root` 변수

```css
:root {
  /* ── Primitive (Figma 팔레트, 3.5 절차로만 추가) ─ 컴포넌트에서 직접 사용 [NEVER] ── */
  --px-black-900:#181818;
  --px-white-100:#FFFFFF;
  --px-gray-200:  #C3C8D0;
  --px-gray-400: #98A1AE;
  --px-gray-600:  #738091;
  --px-gray-700:  #5A6472;
  --px-gray-800:  #434B56;
  --px-gray-900:  #2D3239;
  --px-red-500:  #E13B3F;
  --px-yellow-400:#FFD60B;
  --px-green-400:#759A3B;
  --px-green-600:#448108;
  --px-green-800:#185F29;
  --px-blue-500: #5F95D2;
  --px-blue-200: #B7CFEA;
  --px-tan-300:  #EAC47B;
  --px-brown-500:#B17D45;
  --px-brown-800:#6B3F36;

  /* ── Semantic ── */
  --color-bg:          var(--px-black-900);
  --color-surface:     var(--px-green-800);
  --color-surface-main: var(--px-gray-900); /* 메인 상자(메인 카드) 면 (v1.3.4) */
  --color-text:        var(--px-white-100);
  --color-text-muted:  var(--px-gray-200);
  --color-primary:     var(--px-green-600);
  --color-button-primary:   var(--px-red-500);  /* 주 버튼 면 (v1.4, 미리보기 확정) */
  --color-button-secondary: var(--px-gray-800); /* 보조 버튼 면 (v1.4, 미리보기 확정) */
  --color-on-primary:  var(--px-white-100);
  --color-accent:      var(--px-yellow-400);
  --color-on-accent:   var(--px-black-900);
  --color-border:      var(--px-white-100);
  --color-focus:       var(--px-blue-200);
  --color-danger:      var(--px-red-500);
  --color-success:     var(--px-green-400);
  --color-disabled:    var(--px-gray-400);
  --color-on-disabled: var(--px-black-900);
  --color-disabled-label: var(--px-gray-800); /* 못 누르는 버튼 글자 (v1.3.1) */
  --color-shadow:      var(--px-gray-400);
  --color-backdrop:    var(--px-black-900);
  --color-hud-score:   var(--px-blue-500);
  --color-hud-time:    var(--px-yellow-400);
  --color-hud-solo:    var(--px-green-400);

  /* ── 그래픽 아웃라인 (6.5) ── */
  --color-outline:       var(--px-gray-900);
  --outline-opacity:     0.6;
  --press-opacity:       0.1; /* 누른 버튼: 면 위에 --color-outline 을 10% 덮는다 (9.1) */

  /* ── 게임 상태 ── */
  --color-state-locked:  var(--px-gray-400);
  --color-state-open:    var(--px-yellow-400);
  --color-state-playing: var(--px-green-400);
  --color-state-done:    var(--px-white-100);

  /* ── Typography ── */
  --font-family: "Galmuri11", system-ui, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
  --font-weight-regular: 400;
  --font-weight-bold: 700;
  --font-title-l: 48px;   /* 12px × 4 */
  --font-title-m: 36px;   /* 12px × 3 */
  --font-title-s: 24px;   /* 12px × 2 */
  --font-title-xs: 12px;  /* 12px × 1 · 배지·장식 전용 */
  --font-body:    16px;   /* D5 예외: 본문·UI·입력창 고정 */
  --font-note:    14px;   /* D5 예외 (v1.3.6): 작은 안내 — 입장 인증 "※ 장난 인증이에요" */
  --lh-title-l: 64px;
  --lh-title-m: 48px;
  --lh-title-s: 32px;
  --lh-title-xs: 16px;
  --lh-body:    24px;
  --lh-note:    20px;
  --measure: 24em;        /* 한 줄 최대 24자(한글) */

  /* ── Pixel grid & spacing ── */
  --dot: 4px;        /* UI 도트 */
  --dot-art: 2px;    /* 게임 그래픽(배경·캐릭터·아이템) 도트 */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-7: 32px;
  --space-8: 40px;
  --space-9: 48px;
  --space-10: 64px;
  --radius-0: 0;
  --border-width: 4px;

  /* ── Shadow (블러 0) ── */
  --shadow-none: 0 0 0 0 transparent;
  --shadow-pixel: var(--shadow-none); /* v1.2.5 그림자 전부 없앰 (예전 값: 8px 8px 0 0 var(--color-shadow)) */
  --shadow-focus:
    0 -8px 0 0 var(--color-focus), 0 8px 0 0 var(--color-focus),
    -8px 0 0 0 var(--color-focus), 8px 0 0 0 var(--color-focus),
    -4px -4px 0 0 var(--color-focus), 4px -4px 0 0 var(--color-focus),
    -4px 4px 0 0 var(--color-focus), 4px 4px 0 0 var(--color-focus);

  /* ── Layout ── */
  --layout-max: 480px;
  --layout-side: 20px;
  --header-h: 56px;
  --hud-h: 72px;
  --controls-h: 144px;
  --touch-min: 48px;
  --tile-w: 96px;
  --tile-h: 104px;
  --tile-gap: 16px;

  /* ── z-index ── */
  --z-base: 0;
  --z-hud: 100;
  --z-header: 200;
  --z-modal: 300;
  --z-toast: 400;

  /* ── Motion ── */
  --dur-0: 0ms;
  --dur-1: 100ms;
  --dur-2: 200ms;
  --dur-3: 400ms;
  --dur-blink: 1000ms;
  --dur-toast: 3000ms;
  --dur-verify: 1200ms;
  --ease-step-1: steps(1, end);
  --ease-step-2: steps(2, end);
  --ease-step-4: steps(4, end);
}
```

### B. 전역 기본 스타일

`index.html`

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#181818" />
<link rel="preload" href="/fonts/Galmuri11.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="/fonts/Galmuri11-Bold.woff2" as="font" type="font/woff2" crossorigin />
```

`src/styles/base.css`

```css
/* 갈무리11 self-host (galmuri@2.40.3 패키지 dist 파일을 수정 없이 복사) */
@font-face {
  font-family: "Galmuri11";
  src: url("/fonts/Galmuri11.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Galmuri11";
  src: url("/fonts/Galmuri11-Bold.woff2") format("woff2");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}

*, *::before, *::after { box-sizing: border-box; }

html {
  background: var(--color-bg);
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
}

body {
  margin: 0;
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-family);
  font-size: var(--font-body);
  line-height: var(--lh-body);
  font-weight: var(--font-weight-regular);
  letter-spacing: 0;
  word-break: keep-all;
  overflow-wrap: break-word;
}

h1, h2, h3, p, ul, ol, figure { margin: 0; }

/* 제목 크기·행간 (4.5 요소별 적용표) */
h1 { font-size: var(--font-title-s); line-height: var(--lh-title-s); font-weight: var(--font-weight-bold); }
h2 { font-size: var(--font-title-s); line-height: var(--lh-title-s); font-weight: var(--font-weight-bold); }
h3 { font-size: var(--font-title-s); line-height: var(--lh-title-s); font-weight: var(--font-weight-regular); }
img, svg, canvas { display: block; }
button, input, textarea { font: inherit; color: inherit; letter-spacing: 0; }
button { background: none; border: 0; padding: 0; cursor: pointer; border-radius: var(--radius-0); }
input { font-size: var(--font-body); border-radius: var(--radius-0); }

/* 480px 가운데 정렬 앱 컨테이너 (D9) */
.app {
  width: 100%;
  max-width: var(--layout-max);
  min-height: 100vh;
  min-height: 100dvh;
  margin-inline: auto;
  padding-top: env(safe-area-inset-top);
  padding-right: max(var(--layout-side), env(safe-area-inset-right));
  padding-bottom: env(safe-area-inset-bottom);
  padding-left: max(var(--layout-side), env(safe-area-inset-left));
}

/* D7: 픽셀 렌더링은 이 클래스로만 */
.is-pixel { image-rendering: pixelated; }

/* D1: 계단 모서리 + 포커스 링 공통 유틸리티 (box-shadow만 사용) */
:where(.u-px-box) {
  --px-fill: var(--color-bg); /* 박스 면 색. 면을 칠하는 박스는 이 변수로 칠한다 (6.5.1) */
  --px-bc: var(--color-border);
  --px-ring: var(--shadow-none);
  --px-drop: var(--shadow-none);
}
.u-px-box {
  border: 0;
  border-radius: var(--radius-0);
  /* 계단 2칸 모서리 (v1.3): 바깥 테두리는 모서리에서 한 칸씩 짧게 + 면의 네 귀퉁이 한 칸을 테두리 색으로 칠한다 */
  box-shadow:
    0 calc(-2 * var(--border-width)) 0 calc(-1 * var(--border-width)) var(--px-bc),
    0 calc(2 * var(--border-width)) 0 calc(-1 * var(--border-width)) var(--px-bc),
    calc(-2 * var(--border-width)) 0 0 calc(-1 * var(--border-width)) var(--px-bc),
    calc(2 * var(--border-width)) 0 0 calc(-1 * var(--border-width)) var(--px-bc),
    var(--px-ring),
    var(--px-drop);
  /* 귀퉁이 칸. 각 부품의 background 한 줄이 지우지 못하게 !important */
  background-image:
    linear-gradient(var(--px-bc), var(--px-bc)), linear-gradient(var(--px-bc), var(--px-bc)),
    linear-gradient(var(--px-bc), var(--px-bc)), linear-gradient(var(--px-bc), var(--px-bc)) !important;
  background-size: var(--border-width) var(--border-width) !important;
  background-position: left top, right top, left bottom, right bottom !important;
  background-repeat: no-repeat !important;
}
.u-px-box:focus-visible {
  outline: 4px solid transparent; /* 강제 색상 모드 대비용, 화면엔 안 보임 */
  outline-offset: 4px;
  --px-ring: var(--shadow-focus);
}
.u-px-box--raised { --px-drop: var(--shadow-pixel); }
/* 6.5.1 그래픽 아웃라인을 박스에도: 면 색 위에 진한 회색 60%를 덮은 색 = 그 면 색의 어두운 버전 */
.u-px-box { --px-outline: color-mix(in srgb, var(--color-outline) calc(var(--outline-opacity) * 100%), var(--px-fill));
  /* 메인 상자 테두리: 진한 회색 대신 검은색(--color-bg)을 60%로 면 위에 덮는다 (v1.3.4) */
  --px-outline-main: color-mix(in srgb, var(--color-bg) calc(var(--outline-opacity) * 100%), var(--px-fill)); }
.u-px-box--outline { --px-bc: var(--px-outline); }

.u-visually-hidden {
  position: absolute !important;
  width: 1px; height: 1px;
  margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}

/* 허용 애니메이션 (11장 목록 외 금지) */
@keyframes px-hop   { 0% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes px-blink { 0% { opacity: 1; } 50% { opacity: 0; } }
@keyframes px-rise  { from { transform: translateY(32px); } to { transform: translateY(0); } }
@keyframes px-sheet { from { transform: translateY(100%); } to { transform: translateY(0); } }
@keyframes px-toast { from { transform: translateY(16px); } to { transform: translateY(0); } }
@keyframes px-dot   { 0% { opacity: 0; } 33.333% { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0ms !important;
  }
}
```

> 중괄호 안의 `clip-path: inset(50%)`는 스크린리더 전용 텍스트를 숨기는 표준 기법이다. 계단 모서리용 clip-path가 아니므로 D1 위반이 아니다.

---

## 0. 문서 정보

| 항목 | 값 |
|---|---|
| 버전 | v1.4.2 |
| 수정일 | 2026-12-19 |
| 소유자 | 디자이너 (D12) |
| 기준 | 문서와 코드가 다르면 이 문서가 기준 (D8) |

### 변경 이력

| 버전 | 날짜 | 변경 내용 | 작성 | 승인(디자이너) |
|---|---|---|---|---|
| v0.1 | 2026-12-19 | 초안 작성 |  |  |
| v0.2 | 2026-12-19 | '시간 지남' 상태 삭제(열린 게임은 닫히지 않음), 게임 일정 확정(12/25 12:00부터 2시간마다 5개), 12px 배지·장식 허용(`--font-title-xs`), 팔레트 13색으로 개정(`--px-skin-300` 추가) |  |  |
| v0.3 | 2026-12-19 | 팔레트 전체 채도 25% 낮춤(이미지 3 톤 기준). 3.1·3.4 값 갱신. 사용 가능한 조합은 v0.2와 같음 |  |  |
| v0.4 | 2026-12-19 | 팔레트를 이미지 3 실측 색으로 교체(NES 값 폐기), 배경 #181818, red-500은 AA 통과용 밝기 보정. 3.1·3.4 갱신 |  |  |
| v0.5 | 2026-12-19 | 팔레트를 팀 Figma 팔레트 11색 + 배경·흰색으로 교체. surface 진초록, primary 초록, 빨강은 16px 글자 금지(오류 문장은 흰 글자+빨간 아이콘), 실패 배지 muted로 변경 |  |  |
| v0.6 | 2026-12-19 | 3.5 색 추가·변경·삭제 절차 추가. 색 개수 고정 상한을 절차 관리로 변경, Figma 팔레트 프레임을 원본으로 지정 |  |  |
| v0.7 | 2026-12-19 | 게임 그래픽 도트 2px(`--dot-art`) 추가, 이미지 4 레퍼런스 추가, 게임 무대 그래픽 2배 고정과 배경 크기(220도트 폭) 규칙, 명세서 양식 2번 갱신 |  |  |
| v0.8 | 2026-12-19 | 3.5 절차로 gray-200 #C3C8D0, gray-600 #738091 추가(Figma Rectangle 14·15). 흰색 출처를 Figma Rectangle 12로 갱신. 용도는 Q13 |  |  |
| v0.9 | 2026-12-19 | gray-700 #5A6472, gray-800 #434B56, gray-900 #2D3239 추가(Figma Rectangle 16~18). 3.5 "비슷한 색" 밝기 기준을 0.1 이내 → 0.1 미만으로 개정 |  |  |
| v1.0 | 2026-12-19 | 6.5 그래픽 아웃라인 추가(gray-900 #2D3239, 60%, 안쪽 1도트). 반투명 금지·외곽선 금지·SVG opacity 금지 규칙에 아웃라인 예외 추가, 아이콘 3:1 기준을 아웃라인 안쪽 도트로 변경 |  |  |
| v1.1 | 2026-12-19 | 공용 컴포넌트 초안 추가: 9.13 카드 `Card`, 9.14 상태 문장 `StatusMessage`, 9.15 포인트 `Point`, 9.16 순위 줄 `RankRow`. 9.6 헤더 오른쪽 슬롯에 요소(포인트 등) 허용. 값은 미리보기(`/playground.html`)에서 디자이너가 확정 |  |  |
| v1.2 | 2026-12-19 | 6.5.1 추가: 그래픽 아웃라인(면 색 + 진한 회색 60%)을 UI 박스에도 쓰는 방식. `--px-fill`·`--px-outline`·`.u-px-box--outline`, 버튼 `--btn-outline` |  |  |
| v1.4.2 | 2026-12-19 | 화면 위 이동 색인 탭: 위쪽 두 모서리를 도트 계단으로(픽셀 느낌, radius 안 씀), 탭끼리 테두리 한 줄만큼 겹침, 고른 탭 맨 앞 |  |  |
| v1.4.1 | 2026-12-19 | 미리보기 카드 확정: 사이트 공용 카드를 메인 카드(면 gray-900 + 검은색 60% 테두리)로. 게임 카드 상태 테두리(열림 노랑·완료 흰색) 없앰 |  |  |
| v1.4 | 2026-12-19 | 미리보기 확정: 주 버튼 면 빨강(`--color-button-primary` red-500), 보조 버튼 면 gray-800(`--color-button-secondary`). 흰 글자/빨강 대비 4.29 — 3.4 표의 [NEVER] 조합을 디자이너 결정으로 버튼에 한해 허용 |  |  |
| v1.3.8 | 2026-12-19 | 입장 인증 체크 박스: 테두리 4 → 2px, 모서리 1칸 계단(살짝 둥글게) |  |  |
| v1.3.7 | 2026-12-19 | 입장 인증 체크 박스: 계단 없이 각진 네모, 테두리 = 면 위 흰색 60%. 반투명 예외 목록 정리. 문제 상자 아래 장난 안내도 14px |  |  |
| v1.3.6 | 2026-12-19 | 강조 라벨 20px 취소(라벨은 본문 16px). 대신 작은 안내 14px/20px(`--font-note`·`--lh-note`) 추가 — 입장 인증 장난 안내. 입장 인증 체크 박스 32 → 16px |  |  |
| v1.3.5 | 2026-12-19 | 강조 라벨 20px/28px(`--font-label-l`·`--lh-label-l`) 추가 — D5 예외, 입장 인증 "저는 커플이 아닙니다"에만 |  |  |
| v1.3.4 | 2026-12-19 | 메인 카드 = 면 gray-900(`--color-surface-main`) + 테두리 검은색 60%(`--px-outline-main`). 게임판 "저는 커플이 아닙니다" 상자에 적용 |  |  |
| v1.3.3 | 2026-12-19 | 메인(검정) 카드 테두리 = 면 위에 검은색 60% (`--card-outline-color`) |  |  |
| v1.3.2 | 2026-12-19 | 카드 기본 모양을 검정 면(`bg`)으로, 진초록(`surface`)은 두 번째 모양 |  |  |
| v1.3.1 | 2026-12-19 | 못 누르는 버튼 글자 검정 → gray-800 (`--color-disabled-label` 추가). 배지·단어 타일의 `--color-on-disabled`는 그대로 |  |  |
| v1.3 | 2026-12-19 | 계단 모서리 1칸 → 2칸 (`.u-px-box`). 바깥 테두리를 모서리에서 한 칸씩 짧게, 면 귀퉁이 한 칸은 테두리 색으로. 모든 네모 요소에 적용 |  |  |
| v1.2.5 | 2026-12-19 | 회색 그림자 전부 없앰: `--shadow-pixel`을 `--shadow-none`으로 (결과 점수 카드·게임판 카드·카드 `raised`·게임 타일) |  |  |
| v1.2.4 | 2026-12-19 | 주 버튼 뒤 회색 그림자(`--shadow-pixel`) 없앰. 카드 그림자는 유지 |  |  |
| v1.2.3 | 2026-12-19 | 누른 버튼 덮개 gray-900 30% → 10% (`--press-opacity` 0.1) |  |  |
| v1.2.2 | 2026-12-19 | 아이콘 버튼 테두리 전부 없앰. 누른 버튼은 면 위에 gray-900 30%(`--press-opacity`)를 덮는다. 반투명 예외에 누름 추가 |  |  |
| v1.2.1 | 2026-12-19 | 공용 부품(버튼·배지·바텀시트·카드) 테두리를 6.5.1 그래픽 아웃라인으로 기본 적용. 흰 테두리 → 면 색의 어두운 버전 |  |  |
| v1.1.2 | 2026-12-19 | h1을 36/48 → 24/32(`--font-title-s`)로. 상점·랭킹처럼 짧은 화면 제목이 폰에서 너무 크고, 긴 제목은 두 줄로 넘쳐서. h2와 크기가 같고 굵기·위치로 구분. 큰 글자(36·48)는 인증서·입장 로고 제목 같은 장식에만 |  |  |
| v1.1.1 | 2026-12-19 | 보조 글자 `--color-text-muted`를 blue-200 → gray-200으로 변경 (밝기 비슷한 회색, bg 대비 11.10 → 10.56·surface 대비 4.85 → 4.61 모두 통과). 포커스 링은 blue-200 유지 |  |  |
| v1.0.1 | 2026-12-19 | B 블록에 h1·h2·h3 크기·행간 규칙 추가 (4.5 적용표와 일치, 빠져 있어 제목이 브라우저 기본 32px + 본문 행간 24px로 겹쳤음) |  |  |

### 팀 결정 사항 요약 (문서 전체에서 최우선)

| ID | 요약 |
|---|---|
| D1 | 계단 모서리와 포커스 링은 box-shadow로 그린다 (clip-path 사용 안 함). v1.3부터 계단은 2칸 — 바깥 테두리를 모서리에서 한 칸씩 짧게 하고, 면의 네 귀퉁이 한 칸은 테두리 색 배경 조각으로 칠한다 |
| D2 | `image-rendering: pixelated`는 아이콘·픽셀 이미지에만 적용. 폰트 스무딩 속성 사용 안 함 |
| D3 | [SHOULD]를 어기면 PR 설명에 이유. [MUST]·[NEVER]를 어기려면 먼저 문서를 개정 |
| D4 | 폰트는 갈무리11 하나만, Regular 400·Bold 700, SIL OFL 1.1. 다른 폰트 추가 [NEVER] (fallback 스택 제외) |
| D5 | 제목·배지·장식 = 24/36/48px. 본문·UI·입력창 = 16px 고정. 작은 안내 14px(`--font-note`, v1.3.6 예외 — 12 배수가 아니라 도트가 살짝 번질 수 있음, 입장 인증 장난 안내에만). 입력창 16px 미만 [NEVER], 12px 미만 텍스트 [NEVER] |
| D6 | 공통 UI 아이콘은 SVG + `shape-rendering: crispEdges`, 정수 배율로만 확대 |
| D7 | 전역 pixelated 금지, `.is-pixel` 클래스로만 적용 |
| D8 | 문서와 코드가 다르면 DESIGN.md가 기준. 코드가 맞으면 문서를 먼저 고친다 |
| D9 | 폭 360~480px 하나로 설계, 480px 초과 시 480px 가운데 정렬 |
| D10 | 입장 인증은 "로봇이 아닙니다" 패러디. 실제 서비스의 로고·이름·모양은 쓰지 않고, 장난임이 드러나야 함 |
| D11 | 파일 이름은 영어 snake_case, 상태는 정해진 접미사로만 표시 |
| D12 | 디자이너 = 문서·토큰·아이콘·에셋 소유 및 최종 승인. 개발자 = 구현, 없는 토큰·컴포넌트는 요청. 화면이 바뀌는 PR은 실제 폰 스크린샷 확인 후 병합 |

### 레퍼런스 사용 범위

| 이미지 | 쓰는 것 | 쓰지 않는 것 |
|---|---|---|
| 이미지 1 (아이콘 격자 + `MERRY CHRISTMAS`) | 아이콘 스타일(평면 도트, 어두운 배경). 외곽선 없는 방식은 v1.0부터 따르지 않음 (6.5) | 개별 아이콘 형태 그대로 따라 하기 |
| 이미지 2 (캐릭터 6종) | 빨강·초록 색상 계열, 그림자 쪽이 어두운 음영 방식 | 캐릭터 형태·크기 |
| 이미지 3 (초록 트리 맵 + `1UP`·`L=01`) | HUD 배치와 표현: 색 있는 라벨 + 흰 숫자, 0으로 채운 고정 자릿수, 화면 맨 위 한 줄. v0.4에서 팔레트 근거로 썼으나 v0.5부터 팀 Figma 팔레트로 대체 | 개별 색상값, 플랫폼·사다리 구조, 캐릭터 |
| 이미지 4 (숲 배경 게임 영상, v0.7 추가) | 게임 그래픽의 도트 크기: 화면 폭에 약 160도트 (스크린샷 928px에서 도트 약 5.8px 실측) | 색, 나무·땅·구름 형태, 캐릭터, 로고·워터마크, 체중 표시 같은 화면 내용 |

- [MUST] 레퍼런스 이미지 파일 자체를 서비스·문서 산출물에 넣지 않는다. (이미지 1에는 스톡 사이트 워터마크가 있다.)
- [MUST] 레퍼런스에서 뽑은 것은 원칙뿐이다. 아이콘·화면은 모두 새로 그린다.
- 이미지에서 직접 읽을 수 없는 값에는 **(추정)** 을 붙였다.

**체크 포인트**
- 이 문서와 D1~D12가 충돌하면 D1~D12를 따른다.
- 레퍼런스 원본을 결과물에 넣지 않았다.

---

## 1. 컨셉 & 무드

**3줄 요약**
1. 크리스마스를 혼자 보내는 사람들이 모여 12월 25일 12:00부터 2시간마다 하나씩 열리는 선물 상자(미니게임) 5개를 함께 여는 8비트 파티.
2. 검정 밤하늘 위에 차분한 8비트 게임 색 도트 아이콘이 반짝이는, 깔끔하고 작은 픽셀 세계.
3. 솔로를 놀리는 게 아니라 "우리끼리도 꽤 재밌다"는 자조 섞인 유머.

**키워드 5개:** 8비트 / 선물 상자 달력 / 솔로 연대 / 깔끔한 도트 / 장난스러운 인증

**피해야 할 무드 3개**
1. 우울·외로움 강조: 비 오는 창가, 혼자 우는 표정, 회색 톤 전체 화면.
2. 커플 혐오·분노: 깨진 하트를 부수는 연출, 커플 저주 문구.
3. 고급·감성 크리스마스: 그라데이션 조명, 보케, 블러, 실사 질감.

**체크 포인트**
- 화면 하나를 보고 "놀림받는 느낌"이 들면 다시 그린다.

---

## 2. 화면 흐름

### 게임 일정 (KST)

| 순서 | game_id | 열리는 시각 |
|---|---|---|
| 1 | g01 | 2026-12-25 12:00 |
| 2 | g02 | 2026-12-25 14:00 |
| 3 | g03 | 2026-12-25 16:00 |
| 4 | g04 | 2026-12-25 18:00 |
| 5 (마지막) | g05 | 2026-12-25 20:00 |

- 로비 타일은 5개다. 360·390px: 3열 × 2줄(둘째 줄 2개, 왼쪽 정렬). 480px: 4열 × 2줄(둘째 줄 1개).
- 12:00 전 로비는 타일 5개가 모두 잠김이고 카운트다운은 12:00을 향한다. 카운트다운 HH는 2자리이고 99시간 이상 남으면 `99:59:59`로 멈춘다.

```
입장 인증 → 로비 → 미니게임 → 게임 결과 → 로비
                                   └(마지막 게임 결과) → 솔로 인증서
```

| 화면 | 목적 | 필수 요소 | 다음 화면으로 가는 조건 |
|---|---|---|---|
| 입장 인증 | 장난 인증으로 분위기에 들어오게 한다 | 헤더(뒤로 없음), h1, 입장 인증 위젯(D10), 닉네임 입력창, 장난 안내 문구, 입장 버튼(primary) | 위젯 통과 + 닉네임 1~8자 입력 → 입장 버튼 활성 → 로비 |
| 로비 | 시간별 게임을 고르고 다음 게임까지 기다린다 | 헤더, 카운트다운 타이머, 참여자 수 표시, 게임 타일 그리드 | 상태가 열림·진행 중인 타일을 탭 → 미니게임. 마지막 게임 결과를 본 뒤에는 "인증서 보기" 버튼 노출 → 솔로 인증서 |
| 미니게임 | 게임을 플레이한다 | HUD, 게임 무대, 조작 영역(게임에 따라 없음) | 게임 종료(성공·실패) → 게임 결과. HUD 일시정지 → 바텀시트 "로비로 나가기" → 로비(타일 상태: 진행 중) |
| 게임 결과 | 성공·실패와 점수를 보여준다 | 게임 결과 카드 | "로비로" → 로비. 마지막 게임이면 "솔로 인증서 받기" → 솔로 인증서 |
| 솔로 인증서 | 기록을 이미지로 저장·공유한다 | 헤더, 인증서 미리보기, 저장 버튼, 공유 버튼, 로비로 버튼 | "로비로" → 로비 |

- [MUST] 화면 전환은 페이지 이동 애니메이션 없이 즉시 바꾼다 (11장 목록에 없음).
- 닉네임을 입장 인증 화면에서 받는 것과 인증서 발급 조건은 (추정)이며 17장 Q5·Q11에 올렸다.

**체크 포인트**
- 다섯 화면 모두 필수 요소가 빠짐없이 있다.
- 다음 화면 조건 외의 경로(예: 잠긴 타일로 게임 진입)가 없다.

---

## 3. Color

### 3.1 Primitive (v0.9 기준 18색)

**출처 (v0.5):** 팀 Figma 팔레트 프레임(Frame 1)의 색 11개를 Plugin API로 정확히 읽은 값 + 배경 #181818 + 흰색 #FFFFFF. 이전 버전의 NES·이미지 실측 값은 모두 폐기했다.

| 토큰 | HEX | 주 역할 | 출처 |
|---|---|---|---|
| `--px-black-900` | #181818 | 배경 | 팀 결정 (Figma 프레임 배경은 #191919) |
| `--px-white-100` | #FFFFFF | 텍스트·테두리 | Figma Rectangle 12 |
| `--px-gray-200` | #C3C8D0 | 보조 텍스트 (v1.1.1) | Figma Rectangle 14 (v0.8 추가) |
| `--px-gray-400` | #98A1AE | 비활성·잠김·그림자 | Figma Rectangle 11 |
| `--px-gray-600` | #738091 | 미정 (17장 Q13) | Figma Rectangle 15 (v0.8 추가) |
| `--px-gray-700` | #5A6472 | 미정 (17장 Q13) | Figma Rectangle 16 (v0.9 추가) |
| `--px-gray-800` | #434B56 | 미정 (17장 Q13) | Figma Rectangle 17 (v0.9 추가) |
| `--px-gray-900` | #2D3239 | 미정 (17장 Q13) | Figma Rectangle 18 (v0.9 추가) |
| `--px-red-500` | #E13B3F | 오류 테두리·아이콘, 24px 이상 글자 | Figma Rectangle 1 |
| `--px-yellow-400` | #FFD60B | 강조(accent), 열림 상태 | Figma Rectangle 2 |
| `--px-green-400` | #759A3B | 성공, 진행 중 상태 | Figma Rectangle 3 |
| `--px-green-600` | #448108 | primary 버튼 면 | Figma Rectangle 4 |
| `--px-green-800` | #185F29 | 카드·시트·토스트 면(surface) | Figma Rectangle 10 |
| `--px-blue-500` | #5F95D2 | HUD `SCORE` 라벨 | Figma Rectangle 7 |
| `--px-blue-200` | #B7CFEA | 포커스 링 | Figma Rectangle 8 |
| `--px-tan-300` | #EAC47B | 피부·에셋 | Figma Rectangle 5 |
| `--px-brown-500` | #B17D45 | 에셋 | Figma Rectangle 9 |
| `--px-brown-800` | #6B3F36 | 에셋 | Figma Rectangle 6 |

- [NEVER] 이 표에 등록되지 않은 색을 어디에도 쓰지 않는다 (게임 에셋 포함). 이전 버전 값도 쓰지 않는다.
- [MUST] 색을 추가·변경·삭제할 때는 3.5 절차를 따른다. 색 개수는 고정 상한 대신 3.5 절차로 관리한다.
- [MUST] `--px-tan-300`, `--px-brown-500`, `--px-brown-800`은 아이콘·게임 에셋 전용이다. semantic 토큰에 연결하지 않는다.
- [NEVER] 그라데이션, 노이즈, 블러, 반투명 겹침으로 새 색을 만들지 않는다. `opacity`는 0과 1만 쓴다 (11장). **예외:** 6.5 그래픽 아웃라인(gray-900 60%)·메인 상자 테두리(black-900 60%, 9.13)·누른 버튼(gray-900 10%, 9.1)·입장 인증 체크 박스 테두리(white-100 60%, 9.7). 모두 면 색 위에 한 색을 덮어 불투명한 결과 색으로 쓴다.

### 3.2 Semantic

| 토큰 | 역할 | → Primitive |
|---|---|---|
| `--color-bg` | 페이지 배경, 게임 타일 배경 | `--px-black-900` |
| `--color-surface` | 카드·바텀시트·토스트·위젯 면 | `--px-green-800` |
| `--color-text` | 기본 텍스트 | `--px-white-100` |
| `--color-surface-main` | 메인 상자·메인 카드 면 (v1.3.4) | `--px-gray-900` |
| `--color-button-primary` | 주 버튼 면 (v1.4) | `--px-red-500` |
| `--color-button-secondary` | 보조 버튼 면 (v1.4) | `--px-gray-800` |
| `--color-text-muted` | 캡션, placeholder, 보조 라벨 | `--px-gray-200` |
| `--color-primary` | primary 버튼 면 | `--px-green-600` |
| `--color-on-primary` | primary 위 텍스트·아이콘 | `--px-white-100` |
| `--color-accent` | 배지 면, 강조 텍스트 | `--px-yellow-400` |
| `--color-on-accent` | accent·success·비활성 면 위 텍스트 | `--px-black-900` |
| `--color-border` | 기본 테두리 | `--px-white-100` |
| `--color-focus` | 포커스 링 | `--px-blue-200` |
| `--color-danger` | 오류 테두리·아이콘, 24px 이상 오류 글자 (16px 글자 [NEVER]) | `--px-red-500` |
| `--color-success` | 성공 텍스트·아이콘 (bg 위에서만) | `--px-green-400` |
| `--color-disabled` | 비활성 면·테두리 | `--px-gray-400` |
| `--color-on-disabled` | 비활성 면 위 텍스트 (배지·타일) | `--px-black-900` |
| `--color-disabled-label` | 못 누르는 버튼 글자 (v1.3.1) | `--px-gray-800` |
| `--color-shadow` | 픽셀 오프셋 그림자 | `--px-gray-400` |
| `--color-backdrop` | 바텀시트 뒤 배경 (불투명) | `--px-black-900` |
| `--color-hud-score` | HUD `SCORE` 라벨 | `--px-blue-500` |
| `--color-hud-time` | HUD `TIME` 라벨 | `--px-yellow-400` |
| `--color-hud-solo` | HUD `SOLO` 라벨 | `--px-green-400` |

### 3.3 게임 상태 색

| 상태 | 토큰 | → Primitive | 색 외 구분 수단 (12장) |
|---|---|---|---|
| 잠김 | `--color-state-locked` | `--px-gray-400` | 선물 상자 아이콘 `tile_locked.svg` + 자물쇠 `state_locked.svg` |
| 열림 | `--color-state-open` | `--px-yellow-400` | 게임 아이콘 + 느낌표 `state_open.svg` + 픽셀 그림자 |
| 진행 중 | `--color-state-playing` | `--px-green-400` | 게임 아이콘 + 재생 `state_playing.svg` |
| 완료 | `--color-state-done` | `--px-white-100` | 게임 아이콘 + 체크 `state_done.svg` |

### 3.4 대비값 (WCAG 2.x, v0.5 색으로 직접 계산)

텍스트 기준 AA = 4.5:1 이상. 24px 이상 큰 글자 = 3:1 이상. 테두리·아이콘(비텍스트) = 3:1 이상.

| 텍스트 \ 배경 | bg #181818 | surface #185F29 | primary #448108 | accent #FFD60B |
|---|---|---|---|---|
| white-100 | 17.76 ✅ | 7.76 ✅ | 4.78 ✅ | 1.41 **[NEVER]** |
| blue-200 | 11.10 ✅ | 4.85 ✅ | 2.99 **[NEVER]** | 1.13 **[NEVER]** |
| gray-200 | 10.56 ✅ | 4.61 ✅ | 2.85 **[NEVER]** | 1.19 **[NEVER]** |
| gray-400 | 6.80 ✅ | 2.97 **[NEVER]** | 1.83 **[NEVER]** | 1.85 **[NEVER]** |
| gray-600 | 4.42 24px 이상만 (16px **[NEVER]**) | 1.93 **[NEVER]** | 1.19 **[NEVER]** | 2.85 **[NEVER]** |
| gray-700 | 2.96 **[NEVER]** | 1.29 **[NEVER]** | 1.25 **[NEVER]** | 4.25 **[NEVER]** |
| gray-800 | 2.01 **[NEVER]** | 1.14 **[NEVER]** | 1.84 **[NEVER]** | 6.25 ✅ |
| gray-900 | 1.38 **[NEVER]** | 1.66 **[NEVER]** | 2.70 **[NEVER]** | 9.14 ✅ |
| red-500 | 4.14 24px 이상만 (16px **[NEVER]**) | 1.81 **[NEVER]** | 1.12 **[NEVER]** | 3.04 **[NEVER]** |
| yellow-400 | 12.58 ✅ | 5.49 ✅ | 3.39 **[NEVER]** | — |
| green-400 | 5.45 ✅ | 2.38 **[NEVER]** | 1.47 **[NEVER]** | 2.31 **[NEVER]** |
| green-600 | 3.71 **[NEVER]** | 1.62 **[NEVER]** | — | 3.39 **[NEVER]** |
| blue-500 | 5.68 ✅ | 2.48 **[NEVER]** | 1.53 **[NEVER]** | 2.21 **[NEVER]** |
| black-900 | — | 2.29 **[NEVER]** | 3.71 **[NEVER]** | 12.58 ✅ |

그 밖의 면 조합

| 텍스트 / 면 | 대비 | 판정 |
|---|---|---|
| black-900 / gray-400 (비활성 버튼, muted 배지) | 6.80 | ✅ |
| white-100 / gray-400 | 2.61 | **[NEVER]** |
| black-900 / gray-200 | 10.56 | ✅ |
| white-100 / gray-200 | 1.68 | **[NEVER]** |
| black-900 / gray-600 | 4.42 | **[NEVER]** |
| white-100 / gray-600 | 4.02 | **[NEVER]** |
| white-100 / gray-700 | 6.00 | ✅ |
| white-100 / gray-800 | 8.83 | ✅ |
| white-100 / gray-900 | 12.91 | ✅ |
| blue-200 / gray-700 | 3.75 | **[NEVER]** |
| blue-200 / gray-800 | 5.52 | ✅ |
| blue-200 / gray-900 | 8.07 | ✅ |
| gray-200 / gray-700 | 3.57 | **[NEVER]** |
| gray-200 / gray-800 | 5.25 | ✅ |
| gray-200 / gray-900 | 7.68 | ✅ |
| yellow-400 / gray-700 | 4.25 | **[NEVER]** |
| yellow-400 / gray-800 | 6.25 | ✅ |
| yellow-400 / gray-900 | 9.14 | ✅ |
| black-900 / gray-700·800·900 | 2.96 / 2.01 / 1.38 | **[NEVER]** |
| black-900 / green-400 (success 배지) | 5.45 | ✅ |
| white-100 / green-400 | 3.26 | **[NEVER]** |
| black-900 / red-500 | 4.14 | **[NEVER]** |
| white-100 / red-500 | 4.29 | **[NEVER]** |
| white-100 / brown-800 | 8.79 | ✅ |

비텍스트 (테두리·포커스 링, 3:1 기준)

| 요소 / 바로 바깥 배경 | 대비 | 판정 |
|---|---|---|
| focus blue-200 / bg | 11.10 | ✅ |
| focus blue-200 / surface | 4.85 | ✅ |
| state-locked gray-400 / bg | 6.80 | ✅ |
| gray-200 / bg | 10.56 | ✅ |
| gray-600 / bg | 4.42 | ✅ |
| gray-700 / bg | 2.96 | **[NEVER]** |
| gray-800 / bg | 2.01 | **[NEVER]** |
| gray-900 / bg | 1.38 | **[NEVER]** |
| state-open yellow-400 / bg | 12.58 | ✅ |
| state-playing green-400 / bg | 5.45 | ✅ |
| state-done white-100 / bg | 17.76 | ✅ |
| danger red-500 테두리 / bg | 4.14 | ✅ |
| primary 면 / bg | 3.71 | ✅ |

- **빨강 규칙:** `--color-danger`(#E13B3F)는 어떤 배경에서도 16px 글자 4.5:1을 넘지 못한다. 16px 오류 문장은 `--color-text` + 빨간 경고 아이콘 + 빨간 테두리로 표시한다.

- [MUST] 새 텍스트·배경 조합은 이 표에서 ✅인 것만 쓴다. 표에 없는 조합은 디자이너에게 요청한다 (15장).
- [NEVER] 컴포넌트 CSS에서 primitive 변수(`--px-*`)나 HEX를 직접 쓰지 않는다. semantic·상태 토큰만 쓴다.

**체크 포인트**
- `src/components`, `src/screens`에서 `#` HEX와 `--px-` 검색 결과가 0건이다.
- 쓴 조합이 모두 3.4 표에서 ✅이다.
- Figma 팔레트 프레임과 3.1 표의 색이 하나도 다르지 않다.

### 3.5 색 추가·변경·삭제 절차

디자인 중에 색이 더 필요해질 수 있다. 그때는 아래 순서를 지킨다. D3에 따라 3.1에 없는 색은 문서를 먼저 고친 뒤에만 쓸 수 있다.

**기준 원본**
- [MUST] 팔레트의 원본은 팀 Figma 파일의 팔레트 프레임(Frame 1)과 이 문서 3.1 표 두 곳이고, 둘은 항상 같아야 한다. 다르면 이 문서가 기준이다 (D8).
- [NEVER] 게임별 팔레트를 따로 만들기. 게임에서 필요한 색도 공통 팔레트(3.1)에 추가한다.

**추가 절차**
1. **요청:** 개발자는 15.3 양식(종류: 색)으로 요청한다. 디자이너가 직접 추가할 때는 2번부터 한다.
2. **기존 색 확인 (디자이너):** 3.1의 색으로 해결되는지 먼저 본다. 비슷한 색이 이미 있으면 그 색을 쓴다. 기준: 기존 색과 HSL 색상 차 15° 이내이고 밝기 차 0.1 **미만**이면 "비슷한 색"이다. 밝기 0.1 간격으로 만든 단계(예: gray-600~900)는 비슷한 색이 아니다.
3. **Figma 등록 (디자이너):** 팔레트 프레임에 사각형을 추가한다. 레이어 이름은 토큰 이름과 같게 짓는다 (예: `px-pink-400`).
4. **이름 짓기:** `--px-{색 이름}-{단계}`. 색 이름은 영어 소문자 한 단어(red, yellow, green, blue, pink, purple, orange, tan, brown, gray), 단계는 밝을수록 작은 100 단위 숫자(100~900). 같은 이름·단계가 있으면 다른 단계를 쓴다.
5. **용도 정하기:** "에셋 전용"과 "UI용(semantic에 연결)" 중 하나로 정한다.
   - UI용이면 3.2 semantic에 연결하고, 쓰일 모든 배경과의 대비를 계산해 3.4 표에 행을 추가한다. 16px 글자는 4.5:1, 24px 이상 글자와 테두리·아이콘은 3:1 이상이어야 한다.
   - 에셋 전용이면 bg(#181818) 대비만 계산해 8.2의 "가장 바깥 도트" 목록에 넣을지 정한다.
6. **문서 반영 (디자이너):** 3.1 표(출처에 Figma 레이어 이름), A 블록 `tokens.css`, 그리고 5번 용도에 해당하는 3.2·3.3·3.4·8.2를 고친다. 버전을 0.1 올리고 변경 이력에 적는다.
7. **구현 (개발자):** 반영된 버전 번호를 PR 설명에 적고 `tokens.css`를 맞춘다.

**변경·삭제**
- [MUST] 색 값 변경도 같은 절차다. 3.4 대비표를 다시 계산하고, AA 판정이 바뀌는 조합이 있으면 변경 이력에 적는다.
- [MUST] 삭제 전에 코드와 에셋에서 그 토큰·HEX 사용처를 검색해 0건으로 만든 뒤 지운다.
- [NEVER] semantic 토큰이 가리키는 primitive를 문서 개정 없이 바꾸기.

**체크 포인트**
- 새 색이 Figma 팔레트 프레임, 3.1 표, `tokens.css` 세 곳에 같은 값으로 있다.
- UI용 새 색은 3.4 표에 대비값이 있다.

---

## 4. Typography

### 4.1 로딩

- [MUST] **self-host**. npm `galmuri@2.40.3` 패키지의 `dist/Galmuri11.woff2`(505KB), `dist/Galmuri11-Bold.woff2`(167KB)를 수정 없이 `public/fonts/`에 복사한다. `dist/LICENSE.txt`는 `public/fonts/OFL.txt`로 함께 둔다.
- [MUST] `font-display: swap`, `index.html`에서 두 파일을 `preload`(맨 앞 B 블록).
- [MUST] fallback 스택: `"Galmuri11", system-ui, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif` (시스템 폰트만, 추가 다운로드 없음).
- [NEVER] `-webkit-font-smoothing`, `-moz-osx-font-smoothing`, `font-smooth` 사용 (D2).
- 폰트 실측값: 1em = 1200 units, 한글 폭 1em, 숫자 `0`·`2~9` 폭 0.667em, `1`은 Regular 0.5em·Bold 0.417em, `tnum`(고정 폭 숫자) 기능 있음.

### 4.2 크기 토큰

| 용도 | 토큰 | 크기 | 행간 토큰 | 행간 |
|---|---|---|---|---|
| 제목 L (인증서 제목, 입장 로고) | `--font-title-l` | 48px | `--lh-title-l` | 64px |
| 제목 M | `--font-title-m` | 36px | `--lh-title-m` | 48px |
| 제목 S, 결과 배지, HUD 숫자 | `--font-title-s` | 24px | `--lh-title-s` | 32px |
| 작은 배지·장식 (12px 설계 크기 1배) | `--font-title-xs` | 12px | `--lh-title-xs` | 16px |
| 작은 안내 (v1.3.6) | `--font-note` | 14px | `--lh-note` | 20px |
| 본문·UI·입력창 | `--font-body` | 16px | `--lh-body` | 24px |

- [MUST] 행간은 모두 4px 배수이고 제목은 크기 × 4/3로 정했다 (폰트 기본 행간 1400/1200 ≈ 1.17em보다 넉넉함).
- [MUST] `letter-spacing: 0`, `word-break: keep-all`, `overflow-wrap: break-word`.
- [NEVER] 위 5개 크기 외의 폰트 크기. 12px 미만 텍스트. 입력창 16px 미만.
- [NEVER] 12px(`--font-title-xs`)을 본문·버튼·입력창·캡션·안내 문장에 쓰기. 12px은 배지와 장식 텍스트 전용이다 (D5).
- 16px은 12px의 1.333배라 도트 굵기가 고르지 않게 보인다. D5 예외로 받아들인다.
- [MUST] 크기 단위는 px (도트 정렬). rem은 쓰지 않는다.

### 4.3 본문 가독성

- [MUST] 문단 1개 최대 **3줄** (360px 기준 한 줄 20자 → 문단 최대 60자).
- [MUST] 한 줄 최대 **24자**: 본문 컨테이너에 `max-inline-size: var(--measure)` (24em = 384px).
- 360px: 본문 폭 320px → 한 줄 20자. 390px: 350px → 21자. 480px: 440px지만 `--measure`로 384px → 24자.

### 4.4 숫자 표시

| 항목 | 자릿수 | 0 채우기 | 형식 예 | 범위 처리 |
|---|---|---|---|---|
| 점수 | 5자리 고정 | 예 | `00000`, `01250` | 최대 `99999`에서 멈춤 |
| HUD 남은 시간 | 5글자 고정 | 예 | `01:05` (MM:SS) | 10초 이하면 깜빡임 (11장) |
| 로비 카운트다운 | 8글자 고정 | 예 | `00:42:07` (HH:MM:SS) | 0이 되면 타일 열림 |
| HUD 참여자 수 | 최대 4자리, 가변 | 아니오 | `128`, `9999+` | 9999 초과 시 `9999+` |
| 로비 참여자 수 | 가변 | 아니오 | `1,234명` | 천 단위 쉼표 |

- [MUST] 점수·시간·카운트다운은 `font-variant-numeric: tabular-nums` (폰트 `tnum` 실측 확인).
- 이미지 3의 `00000`(5자리)과 `L=01`(2자리)처럼 0으로 채운 고정 자릿수를 따른다.

### 4.5 요소별 적용표

| 요소 | 굵기 | 크기 토큰 | 행간 토큰 | 색 |
|---|---|---|---|---|
| 인증서·입장 로고 제목 | 700 | `--font-title-l` | `--lh-title-l` | `--color-text` |
| h1 | 700 | `--font-title-s` | `--lh-title-s` | `--color-text` |
| h2 | 700 | `--font-title-s` | `--lh-title-s` | `--color-text` |
| h3 | 400 | `--font-title-s` | `--lh-title-s` | `--color-text` |
| 배지 (s) | 700 | `--font-title-xs` | `--lh-title-xs` | 배지 variant |
| 배지 (m, 결과 카드) | 700 | `--font-title-s` | `--lh-title-s` | 배지 variant |
| 버튼 | 700 | `--font-body` | `--lh-body` | 버튼 variant |
| 본문 | 400 | `--font-body` | `--lh-body` | `--color-text` |
| 캡션 | 400 | `--font-body` | `--lh-body` | `--color-text-muted` |
| 입력창 | 400 | `--font-body` | `--lh-body` | `--color-text` |
| HUD 라벨 | 700 | `--font-body` | `--lh-body` | `--color-hud-*` |
| HUD 숫자 | 700 | `--font-title-s` | `--lh-title-s` | `--color-text` |

**체크 포인트**
- CSS의 `font-size` 값은 5개 토큰뿐이다.
- 숫자 표시는 4.4 표 형식을 그대로 따른다.

---

## 5. Voice & Tone

### 5.1 말투 원칙

1. **자조는 "우리" 이야기로.** 놀림의 대상은 "오늘 밤 우리(솔로)"의 상황이지 특정 사람이 아니다.
2. **결론은 항상 다정하게.** 농담 뒤에는 "그래도 괜찮다, 함께 있다"로 끝낸다.
3. **짧게.** 한 문장 최대 30자, 한 화면 안내 문구 최대 2문장.

- [MUST] **해요체 존댓말**로 통일한다. 반말 금지.

### 5.2 농담 기준

| 해도 되는 농담 | 하면 안 되는 농담 [NEVER] |
|---|---|
| 혼자라서 생기는 일 ("치킨 한 마리는 원래 1인분이에요") | 커플·특정 집단 비하, 저주 ("커플 다 헤어져라") |
| 산타·눈사람·순록 같은 크리스마스 소재 의인화 | 외모·몸매·나이 평가 |
| 인증 절차 자체의 과장 ("솔로 기운 측정 중") | 성별·성적 지향·결혼 여부에 대한 고정관념 |
| 게임 실패를 소재로 한 가벼운 위로 | 외로움·우울을 비웃는 말 ("그러니까 솔로지") |

### 5.3 화면별 대표 문구

| 화면·상황 | 문구 |
|---|---|
| 입장 h1 | 커플이 아님을 증명하세요 |
| 인증 위젯 라벨 | 저는 커플이 아닙니다 |
| 인증 확인 중 | 솔로 기운 측정 중... |
| 인증 통과 | 통과! 오늘 밤은 우리끼리예요. |
| 장난 안내 | ※ 장난 인증이에요. 진짜 보안 검사가 아니에요. |
| 로비 잠김 토스트 | 아직 포장 중이에요. 14:00에 열어볼 수 있어요. |
| 게임 성공 배지 / 문구 | CLEAR! / 산타보다 손이 빨라요. |
| 게임 실패 배지 / 문구 | 아깝다 / 눈사람도 한 번에는 못 쌓아요. |
| 인증서 본문 | 위 사람은 2026년 크리스마스를 누구보다 알차게 혼자 보냈음을 인증합니다. |

### 5.4 문장부호·이모지

- [MUST] 느낌표는 문장당 최대 1개. `?!`, `!!` 금지.
- [MUST] 말줄임은 마침표 3개 `...`로, 로딩 상태 문구에만 쓴다.
- [MUST] 화면 안 영문 단어(`CLEAR`, `SCORE`, `TIME`, `SOLO`)는 대문자.
- [NEVER] 이모지 (시스템 이모지는 도트 스타일을 깬다. 우리 픽셀 아이콘을 쓴다).
- [NEVER] `~`, `ㅋㅋ`, `ㅠㅠ` 같은 자모·물결 표현.

**체크 포인트**
- 새 문구가 5.2 "하면 안 되는 농담"에 걸리지 않는다.
- 해요체·문장부호 규칙을 지켰다.

---

## 6. Pixel Grid & Spacing

### 6.1 기본 도트 단위

- [MUST] 기본 도트 단위 **4px** (`--dot`). 모든 크기·간격·위치는 4px 배수.
- 아이콘 1x 1도트 = 1px, 2x = 2px, 3x = 3px로 표시되므로 아이콘 내부 도트는 이 규칙의 예외다 (8장).
- [MUST] 게임 그래픽(게임 무대의 배경·캐릭터·아이템) 도트는 **2px** (`--dot-art`)로, UI 도트(4px)의 절반이다. 360·390·480px 모두 같다.
- [MUST] 한 게임 무대 안의 모든 그래픽은 같은 도트 크기(2px)로 그린다. 배경만 도트가 작고 캐릭터는 큰 식으로 섞지 않는다.
- [NEVER] 게임 그래픽을 2배 외의 배율로 확대·축소하기.

### 6.2 Spacing 토큰

| 토큰 | 값 | 주 용도 |
|---|---|---|
| `--space-1` | 4px | 아이콘-텍스트 최소 간격 |
| `--space-2` | 8px | 버튼 안 아이콘-라벨, HUD 칸 사이 |
| `--space-3` | 12px | 입력창 안쪽 위아래 |
| `--space-4` | 16px | 카드 안쪽 여백, 타일 간격 |
| `--space-5` | 20px | 화면 좌우 여백, 버튼 좌우 안쪽 |
| `--space-6` | 24px | 섹션 사이 |
| `--space-7` | 32px | 큰 섹션 사이 |
| `--space-8` | 40px | 화면 위 첫 요소 여백 |
| `--space-9` | 48px | 결과 카드 위아래 |
| `--space-10` | 64px | 입장 화면 로고 위 |

- [MUST] radius는 `--radius-0`(0)만 쓴다. 둥근 느낌은 계단 모서리(D1)로만 낸다. 계단은 2칸(대각선 3도트 빠짐, v1.3).
- 화면 위 이동 색인 탭 (v1.4.2): 위쪽 두 모서리만 도트 계단(2px 도트, 모서리 3도트 지우고 대각선 안쪽 1도트를 테두리 색으로 — `::before`·`::after` box-shadow). 테두리 2px(`--dot-art`) `--color-tab-line`, 아래는 막대 밑줄. 옆 탭과 테두리 한 줄만큼 겹쳐 꽂아 탭 사이 선이 한 줄이 되고, 고른 탭이 맨 앞에 온다.
- [MUST] 테두리 두께 `--border-width` 4px (1도트) 하나.
- [NEVER] CSS `border` 속성으로 테두리를 그리지 않는다. 테두리는 `.u-px-box`(box-shadow)로만 그린다.

### 6.3 그림자

| 토큰 | 값 | 용도 |
|---|---|---|
| `--shadow-none` | `0 0 0 0 transparent` | 그림자 없음 (자리 채움용) |
| `--shadow-pixel` | `var(--shadow-none)` (v1.2.5) | 떠 있는 요소 자리. 지금은 그림자를 쓰지 않아 비어 있다 (예전 값 `8px 8px 0 0 var(--color-shadow)`) |
| `--shadow-focus` | 8겹 (A 블록) | 포커스 링 (D1) |

- [NEVER] blur 반경이 0이 아닌 그림자, `filter: drop-shadow`, `text-shadow`.
- [MUST] box-shadow는 레이아웃 공간을 차지하지 않는다. `.u-px-box` 요소 둘레 **12px**(테두리 4 + 포커스 링 8) 안에 다른 요소를 두지 않는다. 그래서 `.u-px-box` 사이 간격은 최소 `--space-4`(16px), 화면 좌우 여백은 `--space-5`(20px).
- [NEVER] `.u-px-box`에서 12px 이내 조상에 `overflow: hidden` (그림자가 잘림).

### 6.4 z-index

| 토큰 | 값 | 대상 |
|---|---|---|
| `--z-base` | 0 | 일반 콘텐츠, 게임 무대 |
| `--z-hud` | 100 | HUD |
| `--z-header` | 200 | 헤더 |
| `--z-modal` | 300 | 바텀시트와 그 배경 |
| `--z-toast` | 400 | 토스트 |

- [NEVER] 이 5개 외의 z-index 값.

### 6.5 그래픽 아웃라인

색마다 테두리 색을 따로 만들지 않고, 어두운 회색 하나를 반투명으로 덮어 모든 그래픽에 아웃라인을 만든다.

| 항목 | 값 |
|---|---|
| 아웃라인 색 | `--color-outline` → `--px-gray-900` #2D3239 |
| 투명도 | `--outline-opacity` 0.6 (60%) · 누른 버튼은 `--press-opacity` 0.1 (10%, 9.1) |
| 두께 | 1도트 (게임 그래픽 2px, 아이콘은 아이콘 1도트) |
| 위치 | 실루엣 **가장 바깥 1도트 안쪽**에 덮는다. 그래픽 크기는 늘지 않는다 |
| 결과 | 그 자리의 원래 색이 어두워진다. 노랑 #FFD60B → #817427, 흰색 #FFFFFF → #818488, 빨강 #E13B3F → #75363B |

**적용 대상**
- [MUST] 게임 캐릭터, 아이템, 무대 위 사물(나무·집·선물 같은 전경 오브젝트)
- [MUST] 그림 아이콘 (`tile_*`, `state_*`)
- [MUST] 인증서 장식 아이콘
- 제외: 기능 아이콘(`icon_*`, 1색 흰색), 배경의 넓은 면(하늘, 구름, 땅 채움, 무대 전체 바닥)

**그리는 법**
- [MUST] 바깥 윤곽만 그린다. 같은 그래픽 안의 색 경계에는 아웃라인을 넣지 않는다.
- [MUST] 대각선 모서리는 계단식 1도트로 잇고, 모서리 도트를 빼거나 두 겹으로 겹치지 않는다.
- [MUST] 아웃라인 도트의 바깥(그래픽 밖)은 투명이다. 바깥에 그림자·두 번째 테두리를 두지 않는다.
- [MUST] Figma·도트 툴: 채움 레이어 위에 아웃라인 레이어(#2D3239, 레이어 불투명도 60%)를 두고, PNG로 내보낼 때 합쳐서(flatten) 불투명 픽셀로 저장한다.
- [MUST] SVG 아이콘: 채움 도형을 모두 그린 뒤 마지막에 `<path fill="#2D3239" fill-opacity="0.6" …/>` 하나로 아웃라인 도트를 덮는다 (8.3 예외).
- [NEVER] 아웃라인 색·투명도를 그래픽마다 바꾸기. 바꾸려면 이 표를 개정한다 (D3).

**한계 (알고 쓰기)**
- 아웃라인 도트는 #181818 배경 대비가 낮다 (흰색 4.73, 노랑 3.77, 빨강 1.98). 어두운 UI 위에서는 실루엣이 1도트 작아 보인다. 밝은 게임 배경 위에서 윤곽이 가장 잘 산다.
- 어두운 색(green-800, brown-800, gray-700~900)은 덮어도 차이가 작다(채움 대비 1.3~1.4). 이 색이 바깥에 오는 그래픽은 바깥 도트를 다른 색으로 바꿔 윤곽을 살린다.

**체크 포인트**
- 간격·크기 값이 모두 `--space-*` 토큰이다.
- `border-radius`가 0 외의 값으로 쓰인 곳이 없다.
- 6.5 대상 그래픽에 아웃라인(#2D3239 60%, 안쪽 1도트)이 있다.

### 6.5.1 UI 박스에도 같은 아웃라인 (v1.2)

6.5와 같은 방식을 코드로 그리는 박스(버튼·배지·타일·카드)에도 쓴다. 테두리 색을 따로 고르지 않고, **박스의 면 색 위에 진한 회색 60%를 덮은 색**을 테두리로 쓴다. 그래서 어떤 면 색이든 그 색의 어두운 버전이 자동으로 나온다. 결과 색은 6.5 표와 같다 (노랑 → #817427, 빨강 → #75363B).

| 항목 | 값 |
|---|---|
| 면 색 변수 | `--px-fill` (기본 `--color-bg`). 면을 칠하는 박스는 `background: var(--px-fill)`로 칠한다 |
| 아웃라인 색 | `--px-outline` = `color-mix(in srgb, var(--color-outline) 60%, var(--px-fill))` — `.u-px-box`가 요소마다 계산한다 |
| 켜는 법 | `.u-px-box--outline` 클래스 (테두리 `--px-bc`를 `--px-outline`으로) |
| 적용 중 | 공용 부품 — 버튼(9.1)·배지(9.2)·바텀시트(9.4)·카드(9.13). 버튼·카드는 `--btn-outline`·`--card-outline`을 `0`으로 두면 고른 색 테두리로 돌아간다 (미리보기 "테두리 방식"). 아이콘 버튼(뒤로·도움말·일시정지·닫기·확대/축소)은 테두리 없음(9.1) |
| 아직 안 씀 | 각 화면(feature)이 따로 정한 테두리 — 입장 인증 칸·게임판 카드·단어 맞추기 타일 등은 담당자에게 요청 |

- [MUST] 아웃라인 색은 직접 쓰지 않고 `--px-fill`만 정한다. 색 계산은 `.u-px-box` 하나에서만 한다.
- [NEVER] 아웃라인 색·투명도를 박스마다 바꾸기 (6.5와 같다).
- 한계: 6.5와 같다. 어두운 면 색(진초록 면, 배경 검정)은 아웃라인이 거의 안 보인다.

---

## 7. Layout (D9)

### 7.1 폭별 표

| 항목 | 360px | 390px | 480px | 480px 초과 |
|---|---|---|---|---|
| 좌우 여백 | 20px | 20px | 20px | 480px 컨테이너 가운데 정렬, 바깥은 `--color-bg` |
| 콘텐츠 폭 | 320px | 350px | 440px | 440px |
| 로비 타일 열 수 | 3 | 3 | 4 | 4 |
| 타일 크기 | 96×104px | 96×104px | 96×104px | 96×104px |
| gutter (타일 간격) | 16px | 16px | 16px | 16px |
| 그리드 실제 폭 | 320px | 320px (좌우 15px씩 남음) | 432px (좌우 4px씩 남음) | 432px |

- [MUST] 그리드: `display: grid; grid-template-columns: repeat(auto-fill, var(--tile-w)); gap: var(--tile-gap); justify-content: center;`
- [NEVER] 태블릿·데스크톱 전용 미디어 쿼리 (D9). 폭 미디어 쿼리 자체를 쓰지 않고 위 그리드 규칙으로만 열 수가 바뀐다.

### 7.2 안전 영역

- [MUST] viewport meta에 `viewport-fit=cover` (B 블록).
- [MUST] `.app`의 padding: 위 `env(safe-area-inset-top)`, 아래 `env(safe-area-inset-bottom)`, 좌우 `max(20px, env(safe-area-inset-left/right))`.
- [MUST] 화면 아래에 붙는 요소(바텀시트, 조작 영역, 토스트)는 아래 여백에 `env(safe-area-inset-bottom)`을 더한다.

### 7.3 높이 단위

- [MUST] 화면 높이는 `100dvh`를 쓰고, 바로 앞 줄에 `100vh`를 fallback으로 적는다.
- [MUST] 로비·입장·결과·인증서 화면: `min-height: 100dvh` (스크롤 허용).
- [MUST] 미니게임 화면: `height: 100dvh` (스크롤 없음).
- [NEVER] JS로 `window.innerHeight`를 읽어 높이를 맞추는 방식.

### 7.4 게임 화면 틀

위에서부터 HUD → 게임 무대 → 조작 영역.

| 영역 | 360px 높이 | 규칙 |
|---|---|---|
| HUD | 72px 고정 (`--hud-h`) | 항상 있음 (9장 HUD) |
| 게임 무대 | 남은 높이 전부 (`flex: 1 1 auto; min-height: 0`) | 그래픽 배율은 **2배 고정**(1도트 = 2px, 6.1). 무대 폭 = 콘텐츠 폭. 그래픽은 무대 가운데 정렬 |
| 조작 영역 | 144px 고정 (`--controls-h`) + safe-area-inset-bottom | 게임별 명세서에서 사용 여부 결정 |

조작 영역이 없을 때
- [MUST] 조작 영역 요소를 렌더링하지 않고, 무대가 그 높이까지 늘어난다.
- [MUST] 무대 아래 여백 `--space-6`(24px)를 두어 화면 아래 끝(홈 인디케이터)과 붙지 않게 한다.

```css
.game-screen { display: flex; flex-direction: column; height: 100vh; height: 100dvh; }
.game-screen__hud { flex: 0 0 var(--hud-h); position: relative; z-index: var(--z-hud); }
.game-screen__stage { flex: 1 1 auto; min-height: 0; display: grid; place-items: center; }
.game-screen__controls { flex: 0 0 var(--controls-h); }
.game-screen--no-controls .game-screen__stage { padding-bottom: var(--space-6); }
```

- 360px, 화면 높이 640px 기준 무대 높이 = 640 − 72 − 144 = 424px. 390px·480px도 같은 계산이고 폭만 넓어진다.

**게임 그래픽 크기 (2배 고정, 이미지 4의 도트 밀도 기준)**

| 항목 | 도트 수 | 360px 화면 표시 | 390px 화면 표시 | 480px 화면 표시 |
|---|---|---|---|---|
| 게임 안전 영역 폭 (게임 로직·중요한 그림) | 160 | 320px (전부 보임) | 320px | 320px |
| 배경 이미지 폭 | 220 | 가운데 160도트(320px)만 보임 | 가운데 175도트(350px) | 220도트 전부(440px) |
| 게임 안전 영역 높이 | 최대 172 | 최대 344px | 같음 | 같음 |
| 배경 이미지 높이 | 게임 안전 영역 높이 + 위아래 각 24도트 | 넘치는 부분은 위아래로 잘림 | 같음 | 같음 |

- [MUST] 안전 영역 높이 최대 172도트(344px)는 가장 낮은 화면(높이 560px, 주소창 포함)에서 무대 높이 560 − 72 − 144 = 344px를 기준으로 정했다. 조작 영역이 없는 게임은 최대 232도트(464px).
- [MUST] 배경은 PNG 원본을 1도트 = 1px로 그리고(220 × H px), CSS로 정확히 2배(`width: 440px`)로 표시하며 `.is-pixel`을 붙인다. 무대 밖으로 넘친 부분은 무대 요소의 `overflow: hidden`으로 자른다(6.3의 overflow 금지는 `.u-px-box` 둘레에만 해당).
- [MUST] 캐릭터·아이템도 PNG 원본 1도트 = 1px, 표시 2배, 위치는 2px 배수.

**체크 포인트**
- 360·390·480px 세 폭에서 가로 스크롤이 생기지 않는다.
- iPhone 홈 인디케이터가 조작 영역·버튼을 가리지 않는다.

---

## 8. Iconography (공통 UI 아이콘)

### 8.1 그리드와 배율

- [MUST] 아이콘 그리드 **16×16 도트** 하나. (이미지 1 아이콘은 대략 16도트 폭으로 보임 — 추정)
- [MUST] 표시 배율은 정수만: **1x = 16px**, **2x = 32px**, **3x = 48px**.

| 배율 | 크기 | 쓰는 곳 |
|---|---|---|
| 1x | 16px | 텍스트 버튼 안 아이콘, 게임 타일 상태 아이콘, 토스트, 입력 오류 |
| 2x | 32px | 아이콘 전용 버튼(48×48 안), 헤더, 참여자 수, HUD 일시정지 |
| 3x | 48px | 게임 타일 아이콘, 인증서 장식(인증서는 3x × 3 = 144px로 그림) |

### 8.2 색·외곽선·광원

| 종류 | 색 수 | 쓸 수 있는 색 | 배경 |
|---|---|---|---|
| 기능 아이콘 (`icon_*`) | 1색 | `--px-white-100` (예외: `icon_warning`은 `--px-red-500`) | 어떤 면 위에서도 사용 |
| 그림 아이콘 (`tile_*`, `state_*`) | 최대 3색 + 투명 + 아웃라인(6.5, 색 수에 안 셈) | black-900를 뺀 3.1의 모든 색 | `--color-bg` 위에서만 |

- [MUST] 그림 아이콘의 아웃라인 바로 안쪽 도트(바깥에서 두 번째 줄)는 bg 대비 3:1 이상인 색만 쓴다: white-100 17.76, yellow-400 12.58, blue-200 11.10, tan-300 10.72, gray-200 10.56, gray-400 6.80, blue-500 5.68, green-400 5.45, brown-500 4.98, gray-600 4.42, red-500 4.14, green-600 3.71. green-800(2.29)·brown-800(2.02)·gray-700(2.96)·gray-800(2.01)·gray-900(1.38)은 안쪽 디테일 전용.
- [MUST] 3색 + 투명은 NES 스프라이트 제약에서 가져왔다. 이미지 1에는 4~5색 아이콘도 있으나 (추정) 우리는 3색으로 확정한다.
- [MUST] 아웃라인은 6.5 규칙 하나로만 만든다. [NEVER] 검정·단색 외곽선을 따로 그리기.
- [MUST] 광원은 **왼쪽 위**. 밝은 색은 위·왼쪽, 어두운 색은 아래·오른쪽 (이미지 2 산타 오른팔이 더 어두움 — 추정).
- [NEVER] 안티에일리어싱 도트, 반투명 도트(6.5 아웃라인 제외), 대각선 1/2도트.

### 8.3 SVG 제작·내보내기 (D6)

- [MUST] `viewBox="0 0 16 16"`, `width="16" height="16"`, 루트에 `shape-rendering="crispEdges"`.
- [MUST] 도형은 정수 좌표의 `<rect>`이거나 H·V 명령만 쓴 `<path>`.
- [NEVER] `stroke`, `transform`, `opacity`, `<linearGradient>`, `<filter>`, `<text>`, 임베드 비트맵. 예외: 6.5 아웃라인 path 하나의 `fill-opacity="0.6"`.
- [MUST] `fill`은 3.1 primitive HEX만, 대문자 6자리 (`#FFD60B`).
- [MUST] 사용: `<img class="is-pixel" src={url} width="32" height="32" alt="…">`. 너비·높이는 16의 1·2·3배.
- [MUST] 위치도 4px 배수에 놓는다.

### 8.4 파일 이름·위치 (D11)

- 위치: `src/assets/icons/`
- 형식: `{종류}_{이름}.svg` — 종류는 `icon`(기능), `state`(게임 상태), `tile`(타일 그림) 3개.

### 8.5 필요한 아이콘 목록

| 이름 | 파일 이름 | 쓰이는 화면 | 담당자 | 상태 |
|---|---|---|---|---|
| 뒤로 | `icon_back.svg` | 헤더 |  |  |
| 닫기 | `icon_close.svg` | 바텀시트 |  |  |
| 일시정지 | `icon_pause.svg` | HUD |  |  |
| 로비 | `icon_home.svg` | 게임 결과, 인증서 |  |  |
| 다시 하기 | `icon_retry.svg` | 게임 결과 |  |  |
| 저장 | `icon_download.svg` | 인증서 |  |  |
| 공유 | `icon_share.svg` | 인증서 |  |  |
| 솔로(참여자) | `icon_solo.svg` | 로비 참여자 수 |  |  |
| 시계 | `icon_clock.svg` | 로비 카운트다운 |  |  |
| 안내 | `icon_info.svg` | 토스트 |  |  |
| 경고 | `icon_warning.svg` | 입력 오류, 토스트 |  |  |
| 체크 | `icon_check.svg` | 입장 인증 위젯 |  |  |
| 잠김 | `state_locked.svg` | 게임 타일 |  |  |
| 열림 | `state_open.svg` | 게임 타일 |  |  |
| 진행 중 | `state_playing.svg` | 게임 타일 |  |  |
| 완료 | `state_done.svg` | 게임 타일 |  |  |
| 잠긴 선물 상자 | `tile_locked.svg` | 게임 타일(잠김) |  |  |
| 게임별 타일 그림 | `tile_{game_id}.svg` (게임마다 1개) | 게임 타일, 인증서 장식 |  |  |

**체크 포인트**
- 모든 아이콘이 16×16 그리드이고 1·2·3배로만 표시된다.
- `<img>` 아이콘에 `.is-pixel`이 붙어 있다.

---

## 9. Components

### 9.0 공통 규칙

- [MUST] 테두리·계단 모서리·포커스 링은 모두 `.u-px-box` 하나로 그린다 (D1). 컴포넌트는 `--px-bc`(테두리 색), `--px-drop`(그림자)만 바꾼다.
- [MUST] 눌림(active): `transform: translate(4px, 4px)` + `--px-drop: var(--shadow-none)`. transition 없음.
- [MUST] 비활성(disabled): 면 `--color-disabled`, 글자 `--color-disabled-label`(gray-800, 대비 3.38 — 비활성은 대비 기준 제외), `--px-bc: var(--color-disabled)`, 그림자 없음, 눌림 없음.
- [MUST] 터치 영역 최소 48×48px.
- [MUST] 클래스는 BEM (13장).

---

### 9.1 버튼 `Button`

- **용도:** 화면의 주 행동(primary)과 보조 행동(secondary), 아이콘만 있는 행동(icon).
- **구조:** `button.button.u-px-box` > `img.button__icon`(1x, 없어도 됨) + `span.button__label`
- **Variants:** `primary`(면 `--color-button-primary` 빨강 — v1.4, 글자 `--color-on-primary`, 그림자 없음 — v1.2.4) / `secondary`(면 `--color-button-secondary` gray-800 — v1.4, 글자 `--color-text`, 그림자 없음) / `icon`(48×48, 면 `--color-bg`, 2x 아이콘, 라벨은 `u-visually-hidden`)
- **크기:** 높이 48px, 좌우 안쪽 20px, 최소 폭 96px, 아이콘-라벨 간격 8px. `button--block`은 폭 100%(360px에서 320px). 390·480px도 콘텐츠 폭을 따른다.
- **상태:** default / active(4px 이동, 그림자 제거) / focus-visible(포커스 링) / disabled(9.0)
- **토큰:** `--color-primary`, `--color-on-primary`, `--color-surface`, `--color-text`, `--color-border`, `--color-disabled`, `--color-on-disabled`, `--shadow-pixel`, `--space-2`, `--space-5`, `--font-body`, `--lh-body`
- **접근성:** `<button type="button">` 사용. icon variant는 숨긴 라벨 필수. disabled는 `disabled` 속성.
- **코드 예시**

```jsx
export function Button({ variant = 'primary', block = false, icon, children, ...props }) {
  const cls = ['button', `button--${variant}`, block && 'button--block', 'u-px-box'].filter(Boolean).join(' ');
  return (
    <button type="button" className={cls} {...props}>
      {icon && <img className="button__icon is-pixel" src={icon} alt="" width={variant === 'icon' ? 32 : 16} height={variant === 'icon' ? 32 : 16} />}
      <span className={variant === 'icon' ? 'u-visually-hidden' : 'button__label'}>{children}</span>
    </button>
  );
}
```

```css
.button { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2);
  min-width: 96px; height: var(--touch-min); padding-inline: var(--space-5);
  font-size: var(--font-body); line-height: var(--lh-body); font-weight: var(--font-weight-bold);
  --px-bc: var(--px-outline); } /* 테두리 = 면 색 + 진한 회색 60% (6.5.1) */
.button--primary { --px-fill: var(--color-button-primary); background: var(--px-fill); color: var(--color-on-primary); }
.button--secondary { --px-fill: var(--color-button-secondary); background: var(--px-fill); color: var(--color-text); }
.button--icon { min-width: var(--touch-min); width: var(--touch-min); padding: 0; --px-fill: var(--color-bg); background: var(--px-fill); }
.button--block { width: 100%; }
.button:active { transform: translate(var(--dot), var(--dot)); --px-drop: var(--shadow-none);
  background: color-mix(in srgb, var(--color-outline) calc(var(--press-opacity) * 100%), var(--px-fill)); } /* 누름: 면 위에 진한 회색 10% */
.button:disabled { --px-fill: var(--color-disabled); background: var(--px-fill); color: var(--color-disabled-label);
  --px-bc: var(--px-outline); --px-drop: var(--shadow-none); transform: none; cursor: not-allowed; }
.button--icon, .button--icon:disabled { --px-bc: transparent; } /* 아이콘 버튼은 테두리 없음 */
```

- **Do:** 한 화면에 primary는 1개. / **Don't:** primary 위에 노랑 글자(대비 3.39), 버튼 글자 크기 변경.

---

### 9.2 배지 `Badge`

- **용도:** 결과 카드의 `CLEAR!`, 상태 강조처럼 짧은 장식 텍스트.
- **구조:** `span.badge.u-px-box` > 텍스트
- **Variants:** `accent`(면 `--color-accent`, 글자 `--color-on-accent`) / `success`(면 `--color-success`, 글자 `--color-on-accent`) / `muted`(면 `--color-disabled`, 글자 `--color-on-disabled`, 실패 배지용)
- **크기:** `badge--s` 높이 24px(행간 16 + 위아래 4), 좌우 안쪽 4px, 글자 12px Bold, 최대 6글자 / `badge--m` 높이 32px, 좌우 안쪽 8px, 글자 24px Bold, 최대 8글자. 결과 카드는 m, 그 밖은 s.
- **상태:** default만 (상호작용 없음).
- **토큰:** `--color-accent`, `--color-on-accent`, `--color-success`, `--color-primary`, `--color-on-primary`, `--font-title-s`, `--lh-title-s`, `--space-2`
- **접근성:** 텍스트 그대로 읽힘. 장식용 반복 배지는 `aria-hidden="true"`.
- **코드 예시**

```jsx
<span className="badge badge--s badge--accent u-px-box">NEW</span>
<span className="badge badge--m badge--accent u-px-box">CLEAR!</span>
```

```css
.badge { display: inline-block; font-weight: var(--font-weight-bold); }
.badge--s { height: 24px; padding: var(--space-1); font-size: var(--font-title-xs); line-height: var(--lh-title-xs); }
.badge--m { height: 32px; padding-inline: var(--space-2); font-size: var(--font-title-s); line-height: var(--lh-title-s); }
.badge--accent  { --px-fill: var(--color-accent);   background: var(--px-fill); color: var(--color-on-accent);   --px-bc: var(--px-outline); }
.badge--success { --px-fill: var(--color-success);  background: var(--px-fill); color: var(--color-on-accent);   --px-bc: var(--px-outline); }
.badge--muted   { --px-fill: var(--color-disabled); background: var(--px-fill); color: var(--color-on-disabled); --px-bc: var(--px-outline); }
```

- **Do:** 테두리 색은 면 색과 같게 해 계단 모서리만 보이게. / **Don't:** 게임 타일(96px) 안에 배지 넣기, 16px 배지.

---

### 9.3 입력창 `TextField`

- **용도:** 닉네임 입력.
- **구조:** `div.text-field` > `label.text-field__label` + `input.text-field__input.u-px-box` + `p.text-field__message`(오류일 때만, 1x 경고 아이콘 포함)
- **Variants:** default 1개.
- **크기:** 높이 48px, 안쪽 위아래 12px·좌우 12px, 폭 100%. 라벨-입력 간격 8px, 입력-메시지 간격 12px.
- **상태:** default(테두리 `--color-border`) / focus-visible(포커스 링) / disabled(9.0) / error(테두리 `--color-danger`, 메시지 글자 `--color-text` + 1x 빨간 `icon_warning`)
- **토큰:** `--color-bg`, `--color-text`, `--color-text-muted`(placeholder), `--color-border`, `--color-danger`, `--font-body`, `--lh-body`, `--space-2`, `--space-3`
- **접근성:** `<label for>` 연결. 오류 시 `aria-invalid="true"`, `aria-describedby`로 메시지 연결. 글자 16px 미만 [NEVER].
- **코드 예시**

```jsx
<div className="text-field">
  <label className="text-field__label" htmlFor="nickname">닉네임 (최대 8자)</label>
  <input id="nickname" className="text-field__input u-px-box" maxLength={8} autoComplete="off"
         aria-invalid={error ? 'true' : undefined} aria-describedby={error ? 'nickname-msg' : undefined} />
  {error && <p id="nickname-msg" className="text-field__message">{error}</p>}
</div>
```

```css
.text-field__label { display: block; margin-bottom: var(--space-2); font-weight: var(--font-weight-bold); }
.text-field__input { width: 100%; height: var(--touch-min); padding: var(--space-3);
  background: var(--color-bg); color: var(--color-text); font-size: var(--font-body); line-height: var(--lh-body); }
.text-field__input::placeholder { color: var(--color-text-muted); }
.text-field__input[aria-invalid="true"] { --px-bc: var(--color-danger); }
.text-field__message { display: flex; gap: var(--space-2); margin-top: var(--space-3); color: var(--color-text); }
```

- **Do:** 오류는 색 + 경고 아이콘 + 문장으로. / **Don't:** placeholder만 두고 라벨 생략.

---

### 9.4 모달 = 바텀시트 `BottomSheet`

- **용도:** 일시정지 메뉴, 확인 질문. 모달은 **바텀시트로만** 만든다 (가운데 다이얼로그 없음).
- **구조:** `div.sheet-backdrop` + `div.sheet.u-px-box[role=dialog]` > `div.sheet__header`(h2 + 닫기 icon 버튼) + `div.sheet__body` + `div.sheet__actions`
- **Variants:** default 1개.
- **크기:** 폭 = 앱 컨테이너 폭(360px에서 360px, 480px에서 480px), 최대 높이 80dvh, 안쪽 위 24px·좌우 20px·아래 24px + safe-area-inset-bottom. 버튼은 `button--block`, 버튼 사이 16px.
- **상태:** 열림(`px-sheet` 200ms steps(4)) / 닫힘(애니메이션 없이 즉시 제거)
- **토큰:** `--color-surface`, `--color-backdrop`, `--color-border`, `--z-modal`, `--space-4`, `--space-5`, `--space-6`, `--dur-2`, `--ease-step-4`
- **접근성:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby`(h2). 열리면 첫 버튼에 포커스, 포커스를 시트 안에 가둠, Esc로 닫기, 닫으면 연 버튼으로 포커스 복귀.
- **코드 예시**

```jsx
<>
  <div className="sheet-backdrop" onClick={onClose} />
  <div className="sheet u-px-box" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
    <div className="sheet__header">
      <h2 id="sheet-title">잠깐 쉬어요</h2>
      <Button variant="icon" icon={iconClose} onClick={onClose}>닫기</Button>
    </div>
    <div className="sheet__actions">
      <Button block onClick={onResume}>계속하기</Button>
      <Button block variant="secondary" onClick={onExit}>로비로 나가기</Button>
    </div>
  </div>
</>
```

```css
.sheet-backdrop { position: fixed; inset: 0; background: var(--color-backdrop); z-index: var(--z-modal); }
.sheet { position: fixed; left: 50%; bottom: 0; width: 100%; max-width: var(--layout-max); max-height: 80dvh;
  transform: translateX(-50%); z-index: var(--z-modal); --px-fill: var(--color-surface); background: var(--px-fill); --px-bc: var(--px-outline);
  padding: var(--space-6) var(--space-5) calc(var(--space-6) + env(safe-area-inset-bottom));
  animation: px-sheet-centered var(--dur-2) var(--ease-step-4) both; }
.sheet__actions { display: grid; gap: var(--space-4); margin-top: var(--space-6); }
@keyframes px-sheet-centered { from { transform: translate(-50%, 100%); } to { transform: translate(-50%, 0); } }
```

- `px-sheet-centered`는 11장 M5(바텀시트 열림)의 가운데 정렬판이다.
- 배경은 불투명 검정이다 (반투명은 새 색을 만들어 3.1 위반).
- **Do:** 버튼 2개 이내. / **Don't:** 시트 안에 시트, 반투명 배경.

---

### 9.5 토스트 `Toast`

- **용도:** 짧은 안내 (잠긴 타일 탭, 저장 완료).
- **구조:** `div.toast.u-px-box[role=status]` > `img`(1x 아이콘, variant가 정함) + `p`
- **Variants:** `info`(icon_info) / `warning`(icon_warning). 색은 둘 다 같다 (면 `--color-surface`, 글자 `--color-text`).
- **크기:** 폭 = 콘텐츠 폭(360px에서 320px), 안쪽 12px·16px, 아이콘-글자 8px, 글자 최대 2줄. 위치: 화면 아래 `24px + safe-area-inset-bottom`. 게임 화면에서는 HUD 아래 `safe-area-inset-top + 72px + 8px`.
- **상태:** 등록 즉시 `px-toast` 100ms steps(2), 3000ms 뒤 즉시 제거. 동시에 1개만 (새 토스트가 이전 것을 바꿈).
- **토큰:** `--color-surface`, `--color-text`, `--z-toast`, `--dur-1`, `--dur-toast`, `--ease-step-2`, `--space-2`, `--space-3`, `--space-4`, `--space-6`
- **접근성:** `role="status"`(aria-live polite). 행동 버튼을 넣지 않는다 (사라지는 요소에 조작 금지).
- **코드 예시**

```jsx
<div className="toast u-px-box" role="status">
  <img className="is-pixel" src={iconInfo} alt="" width="16" height="16" />
  <p>아직 포장 중이에요. 14:00에 열어볼 수 있어요.</p>
</div>
```

```css
.toast { position: fixed; left: 50%; bottom: calc(var(--space-6) + env(safe-area-inset-bottom));
  width: calc(min(100vw, var(--layout-max)) - 2 * var(--layout-side)); translate: -50% 0;
  display: flex; gap: var(--space-2); align-items: flex-start; padding: var(--space-3) var(--space-4);
  background: var(--color-surface); color: var(--color-text); z-index: var(--z-toast);
  animation: px-toast var(--dur-1) var(--ease-step-2) both; }
```

- **Do:** 한 문장으로. / **Don't:** 오류를 토스트로만 알리기(입력 오류는 9.3 메시지).

---

### 9.6 헤더 `Header`

- **용도:** 화면 제목과 뒤로 가기.
- **구조:** `header.header` > 왼쪽 슬롯(뒤로 icon 버튼, 48×48) + `h1.header__title`(16px Bold) + 오른쪽 슬롯(최소 48×48, v1.1부터 포인트 표시 등 요소 허용)
- **Variants:** `default`(뒤로 있음) / `root`(입장·로비: 뒤로 없음, 빈자리 유지)
- **크기:** 높이 56px, 제목 가운데 정렬, 제목 최대 1줄(넘치면 말줄임). 아래 여백 `--space-4`.
- **상태:** 헤더 자체는 default만. 안의 버튼은 9.1을 따른다. 뒤로 버튼은 아이콘 버튼이라 테두리 없이 아이콘만 보인다(9.1, 포커스 링은 유지).
- **토큰:** `--header-h`, `--color-bg`, `--color-text`, `--z-header`, `--font-body`, `--space-4`
- **접근성:** `<header>` 랜드마크. 헤더 제목은 화면의 h1 (헤더가 없는 화면은 본문에 h1).
- **코드 예시**

```jsx
<header className="header">
  <div className="header__slot">{onBack && <Button variant="icon" icon={iconBack} onClick={onBack}>뒤로</Button>}</div>
  <h1 className="header__title">솔로 인증서</h1>
  <div className="header__slot" />
</header>
```

```css
.header { position: sticky; top: 0; z-index: var(--z-header); display: grid;
  grid-template-columns: var(--touch-min) 1fr var(--touch-min); align-items: center;
  height: var(--header-h); margin-bottom: var(--space-4); background: var(--color-bg); }
.header__title { text-align: center; font-size: var(--font-body); line-height: var(--lh-body);
  font-weight: var(--font-weight-bold); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
```

- **Do:** 빈 슬롯도 48px 유지해 제목이 항상 가운데. / **Don't:** 게임 화면에 헤더(게임은 HUD만).

---

### 9.7 입장 인증 위젯 `SoloCheck` (D10)

- **용도:** "로봇이 아닙니다" 패러디. 체크박스를 누르면 장난 측정 뒤 통과.
- **구조:** `div.solo-check.u-px-box` > `button.solo-check__box.u-px-box[role=checkbox]`(16×16, v1.3.6 — 라벨 글자 영역도 같이 눌린다. v1.3.8: 테두리 2px(`--dot-art`) + 모서리 1칸 계단, 테두리 색 = 면 위에 흰색 60%) + `div.solo-check__text`(라벨 16px Bold + 상태 문구 16px) + `p.solo-check__note`(장난 안내, muted)
- **Variants:** default 1개.
- **크기:** 폭 = 콘텐츠 폭(360px에서 320px), 안쪽 16px, 박스-텍스트 간격 16px, 높이는 내용에 맞춤(360px에서 112px). 체크 박스 시각 크기 32×32, 터치 영역은 `.solo-check` 전체(라벨 클릭 포함).
- **상태:** `unchecked`(박스 비어 있음) → `checking`(박스 안 점 3개 `px-dot`, 문구 "솔로 기운 측정 중...", `--dur-verify` 1200ms) → `passed`(박스 안 `icon_check` 2x, 문구 "통과! 오늘 밤은 우리끼리예요.", 글자 `--color-text`). 박스는 focus-visible·active 규칙 9.0을 따른다. 통과 뒤에는 다시 누를 수 없다(`aria-disabled="true"`).
- **토큰:** `--color-surface`, `--color-bg`(박스 안), `--color-text`, `--color-text-muted`, `--color-border`, `--dur-verify`, `--space-4`
- **접근성:** `role="checkbox"`, `aria-checked`(`false` → `mixed`(측정 중) → `true`), `aria-describedby`로 장난 안내 연결. 상태 문구는 `aria-live="polite"`.
- **D10 금지 [NEVER]:** 실제 인증 서비스 이름·로고(회전 화살표 마크 포함), 흰 배경 가로형 박스 + 오른쪽 로고 배치, 파란 체크, "개인정보 보호·약관" 링크, 방패·자물쇠 같은 보안 상징.
- **D10 필수 [MUST]:** 장난 안내 "※ 장난 인증이에요. 진짜 보안 검사가 아니에요."를 위젯 안에 항상 보인다.
- **코드 예시**

```jsx
<div className="solo-check u-px-box">
  <button type="button" role="checkbox" aria-checked={state === 'passed' ? 'true' : state === 'checking' ? 'mixed' : 'false'}
          aria-disabled={state === 'passed'} aria-describedby="solo-note"
          className="solo-check__box u-px-box" onClick={start}>
    {state === 'passed' && <img className="is-pixel" src={iconCheck} alt="" width="32" height="32" />}
    {state === 'checking' && <span className="solo-check__dots" aria-hidden="true"><i /><i /><i /></span>}
  </button>
  <div className="solo-check__text">
    <p className="solo-check__label">저는 커플이 아닙니다</p>
    <p aria-live="polite">{state === 'checking' ? '솔로 기운 측정 중...' : state === 'passed' ? '통과! 오늘 밤은 우리끼리예요.' : ''}</p>
  </div>
  <p id="solo-note" className="solo-check__note">※ 장난 인증이에요. 진짜 보안 검사가 아니에요.</p>
</div>
```

```css
.solo-check { display: grid; grid-template-columns: 32px 1fr; gap: var(--space-4); padding: var(--space-4); background: var(--color-surface); }
.solo-check__box { width: 32px; height: 32px; background: var(--color-bg); display: grid; place-items: center; }
.solo-check__label { font-weight: var(--font-weight-bold); }
.solo-check__note { grid-column: 1 / -1; color: var(--color-text-muted); }
.solo-check__dots i { display: inline-block; width: var(--dot); height: var(--dot); background: var(--color-text);
  animation: px-dot 600ms var(--ease-step-1) infinite; }
.solo-check__dots i:nth-child(2) { animation-delay: var(--dur-2); }
.solo-check__dots i:nth-child(3) { animation-delay: var(--dur-3); }
```

- **Do:** 우리 픽셀 스타일(teal 면, 계단 모서리). / **Don't:** 진짜 보안 절차처럼 보이는 문구("보안을 위해 확인 중").

---

### 9.8 게임 타일 `GameTile`

- **용도:** 로비 그리드에서 시간별 게임 1개.
- **구조:** `button.game-tile.u-px-box` > `img.game-tile__icon`(3x 48px) + `span.game-tile__time`(`14:00`, 16px Bold) + `img.game-tile__state`(1x 16px, 오른쪽 위) + `span.u-visually-hidden`(상태 문장)
- **Variants (4가지 상태)** — 열린 게임은 닫히지 않는다 (v0.2 결정)

| 상태 | 테두리 `--px-bc` | 아이콘 | 상태 아이콘 | 그림자 | 탭 동작 |
|---|---|---|---|---|---|
| 잠김 | `--color-state-locked` | `tile_locked.svg` | `state_locked` | 없음 | 토스트 "아직 포장 중이에요. {시각}에 열어볼 수 있어요." |
| 열림 | `--color-state-open` | `tile_{game_id}.svg` | `state_open` | `--shadow-pixel` | 미니게임 시작 |
| 진행 중 | `--color-state-playing` | `tile_{game_id}.svg` | `state_playing` | `--shadow-pixel` | 미니게임 이어 하기 |
| 완료 | `--color-state-done` | `tile_{game_id}.svg` | `state_done` | 없음 | 그 게임의 결과 화면 |

- **크기:** 96×104px 고정. 안쪽: 위 12px → 아이콘 48px(가운데) → 간격 8px → 시각 글자 줄 24px → 아래 12px. 상태 아이콘은 안쪽 위 8px·오른쪽 8px. 면은 `--color-bg`. 390·480px도 같은 크기(열 수만 7장).
- **상태(상호작용):** default / active(9.0) / focus-visible(포커스 링, 완료 상태의 흰 테두리와 색이 겹치지 않도록 링은 cyan) / disabled 없음 — 잠김도 포커스와 탭이 되어야 안내 토스트를 볼 수 있다.
- **토큰:** `--tile-w`, `--tile-h`, `--color-bg`, `--color-text`, `--color-state-*`, `--shadow-pixel`, `--space-2`, `--space-3`, `--font-body`
- **접근성:** 접근 이름 = "{시각} {게임 이름}, {상태}". 잠김일 때 게임 이름 대신 "선물 상자". 예: "14:00 선물 상자, 잠김, 14:00에 열려요". 아이콘 `alt=""`. 잠김은 `aria-disabled="true"`를 붙이되 포커스는 유지.
- **코드 예시**

```jsx
const STATE_LABEL = { locked: '잠김', open: '열림', playing: '진행 중', done: '완료' };
export function GameTile({ time, name, state, icon, stateIcon, onPress }) {
  return (
    <button type="button" className={`game-tile game-tile--${state} u-px-box`}
            aria-disabled={state === 'locked' ? 'true' : undefined} onClick={onPress}>
      <img className="game-tile__icon is-pixel" src={icon} alt="" width="48" height="48" />
      <span className="game-tile__time" aria-hidden="true">{time}</span>
      <img className="game-tile__state is-pixel" src={stateIcon} alt="" width="16" height="16" />
      <span className="u-visually-hidden">{`${time} ${state === 'locked' ? '선물 상자' : name}, ${STATE_LABEL[state]}`}</span>
    </button>
  );
}
```

```css
.game-tile { position: relative; display: flex; flex-direction: column; align-items: center;
  width: var(--tile-w); height: var(--tile-h); padding: var(--space-3) 0; gap: var(--space-2);
  background: var(--color-bg); color: var(--color-text); }
.game-tile__time { font-size: var(--font-body); line-height: var(--lh-body); font-weight: var(--font-weight-bold); font-variant-numeric: tabular-nums; }
.game-tile__state { position: absolute; top: var(--space-2); right: var(--space-2); }
.game-tile--locked  { --px-bc: var(--color-state-locked); }
.game-tile--open    { --px-bc: var(--color-state-open);    --px-drop: var(--shadow-pixel); }
.game-tile--playing { --px-bc: var(--color-state-playing); --px-drop: var(--shadow-pixel); }
.game-tile--done    { --px-bc: var(--color-state-done); }
.game-tile--open.is-just-opened { animation: px-hop var(--dur-3) var(--ease-step-1) 2; }
.game-tile:active { transform: translate(var(--dot), var(--dot)); --px-drop: var(--shadow-none); }
```

- **Do:** 상태는 테두리 색 + 상태 아이콘 + 숨긴 문장 3가지로. / **Don't:** `opacity`·`filter: grayscale`로 잠김 표현(팔레트 밖 색 생김).

---

### 9.9 카운트다운 타이머 `Countdown`

- **용도:** 로비 맨 위, 다음 게임이 열릴 때까지 남은 시간.
- **구조:** `section.countdown.u-px-box` > `p.countdown__label`(1x `icon_clock` + "다음 선물까지", 16px) + `p.countdown__time[role=timer]`(36px Bold, `HH:MM:SS`)
- **Variants:** `running` / `finished`(모든 게임이 열린 뒤: 시간 대신 문구 "선물이 모두 열렸어요", 16px Bold)
- **크기:** 폭 = 콘텐츠 폭(360px에서 320px), 높이 104px(안쪽 16 + 라벨 24 + 시간 48 + 안쪽 16), 가운데 정렬. 시간 글자 폭 = 숫자 6 × 24px + 콜론 2 × 15px = 174px. 390·480px도 같은 높이.
- **상태:** default만 (상호작용 없음). 깜빡임 없음.
- **토큰:** `--color-surface`, `--color-text`, `--color-text-muted`, `--font-title-m`, `--lh-title-m`, `--space-4`
- **접근성:** `role="timer"`, `aria-live="off"`(매초 읽지 않음). 숨긴 `aria-live="polite"` 영역에 남은 10분, 1분, 0분(열림)일 때만 문장을 넣는다: "다음 선물이 1분 뒤에 열려요".
- **코드 예시**

```jsx
<section className="countdown u-px-box" aria-labelledby="countdown-label">
  <p id="countdown-label" className="countdown__label"><img className="is-pixel" src={iconClock} alt="" width="16" height="16" />다음 선물까지</p>
  <p className="countdown__time" role="timer" aria-live="off">{hhmmss}</p>
  <p className="u-visually-hidden" aria-live="polite">{milestoneText}</p>
</section>
```

```css
.countdown { padding: var(--space-4); background: var(--color-surface); text-align: center; }
.countdown__label { display: inline-flex; gap: var(--space-2); align-items: center; color: var(--color-text-muted); }
.countdown__time { font-size: var(--font-title-m); line-height: var(--lh-title-m); font-weight: var(--font-weight-bold); font-variant-numeric: tabular-nums; }
```

- **Do:** 서버 시각 기준으로 계산. / **Don't:** 자릿수가 바뀌는 표시(`9:05`).

---

### 9.10 HUD `Hud`

- **용도:** 게임 화면 맨 위. 일시정지, 점수, 남은 시간, 함께하는 솔로 수.
- **이미지 3에서 가져온 원칙:** 화면 맨 위 한 줄 / 색 있는 짧은 영문 대문자 라벨 위, 흰 숫자 아래 / 0으로 채운 고정 자릿수.
- **구조:** `div.hud` > 일시정지 icon 버튼(48×48, 2x `icon_pause`) + 칸 3개 `dl.hud__cell`(`dt` 라벨 + `dd` 숫자) — 순서 `SCORE` / `TIME` / `SOLO`
- **Variants:** 게임별 명세서가 칸을 숨길 수 있다. 숨긴 칸은 자리를 비워 두어 다른 칸 위치가 바뀌지 않는다(`visibility: hidden`).
- **크기 (360px):** 높이 72px(안쪽 위 8 + 라벨 24 + 숫자 32 + 아래 8). 가로: 버튼 48 + 8 + 칸 80 + 8 + 칸 80 + 8 + 칸 80 = 312px, 콘텐츠 폭 320px 안 왼쪽 정렬. 숫자 폭: `SCORE` 5자리 = 80px, `TIME` = 74px, `SOLO` 최대 `9999+`. 390·480px: 같은 크기, 남는 폭은 오른쪽 여백.
- **상태:** 일시정지 버튼은 9.1. `TIME` 값(24px Bold, 큰 글자 기준 3:1 충족)이 10초 이하면 숫자 색 `--color-danger` + `px-blink`(감소 모션 시 깜빡임 없이 색만).
- **토큰:** `--hud-h`, `--color-bg`, `--color-text`, `--color-hud-score`, `--color-hud-time`, `--color-hud-solo`, `--color-danger`, `--font-body`, `--font-title-s`, `--lh-title-s`, `--space-2`, `--z-hud`, `--dur-blink`
- **접근성:** 칸마다 `aria-label`("점수 01250", "남은 시간 1분 5초", "함께하는 솔로 128명"). 숫자 변화는 읽지 않는다(`aria-live="off"`). 남은 시간 10초가 되는 순간 한 번 숨긴 polite 영역에 "10초 남았어요".
- **코드 예시**

```jsx
<div className="hud">
  <Button variant="icon" icon={iconPause} onClick={onPause}>일시정지</Button>
  <dl className="hud__cell hud__cell--score" aria-label={`점수 ${score}`}><dt>SCORE</dt><dd>{score}</dd></dl>
  <dl className={`hud__cell hud__cell--time${lowTime ? ' is-low' : ''}`} aria-label={timeLabel}><dt>TIME</dt><dd>{mmss}</dd></dl>
  <dl className="hud__cell hud__cell--solo" aria-label={`함께하는 솔로 ${solo}명`}><dt>SOLO</dt><dd>{soloText}</dd></dl>
</div>
```

```css
.hud { display: grid; grid-template-columns: var(--touch-min) repeat(3, 80px); column-gap: var(--space-2);
  align-items: center; height: var(--hud-h); padding-block: var(--space-2); background: var(--color-bg); }
.hud__cell { margin: 0; }
.hud__cell dt { font-size: var(--font-body); line-height: var(--lh-body); font-weight: var(--font-weight-bold); }
.hud__cell dd { margin: 0; font-size: var(--font-title-s); line-height: var(--lh-title-s);
  font-weight: var(--font-weight-bold); font-variant-numeric: tabular-nums; color: var(--color-text); }
.hud__cell--score dt { color: var(--color-hud-score); }
.hud__cell--time dt  { color: var(--color-hud-time); }
.hud__cell--solo dt  { color: var(--color-hud-solo); }
.hud__cell--time.is-low dd { color: var(--color-danger); animation: px-blink var(--dur-blink) var(--ease-step-1) infinite; }
```

- **Do:** 라벨 색 3개는 고정. / **Don't:** 레퍼런스의 `1UP`, `L=01` 표기나 목숨 아이콘 줄을 그대로 가져오기.

---

### 9.11 참여자 수 표시 `SoloCount`

- **용도:** 로비에서 지금 함께하는 솔로 수.
- **구조:** `p.solo-count` > `img`(2x `icon_solo`) + `strong`(숫자+명, Bold) + `span`("의 솔로가 함께하는 중")
- **Variants:** default 1개.
- **크기:** 높이 32px(아이콘 32), 아이콘-글자 8px, 글자 16px. 숫자는 천 단위 쉼표 (4.4).
- **상태:** default만. 숫자 바뀔 때 애니메이션 없음.
- **토큰:** `--color-text`, `--color-accent`(숫자), `--font-body`, `--space-2`
- **접근성:** 문장 전체가 읽힘. `aria-live="off"`.
- **코드 예시**

```jsx
<p className="solo-count">
  <img className="is-pixel" src={iconSolo} alt="" width="32" height="32" />
  <strong className="solo-count__num">{count.toLocaleString('ko-KR')}명</strong><span>의 솔로가 함께하는 중</span>
</p>
```

```css
.solo-count { display: flex; align-items: center; gap: var(--space-2); min-height: 32px; }
.solo-count__num { color: var(--color-accent); font-weight: var(--font-weight-bold); }
```

- **Do:** bg 위에 둔다(노랑 텍스트 대비 12.58). / **Don't:** 1초마다 숫자 갱신(최소 10초 간격).

---

### 9.12 게임 결과 카드 `ResultCard`

- **용도:** 게임 끝난 뒤 성공·실패, 점수, 다음 행동.
- **구조:** `section.result-card.u-px-box.u-px-box--raised` > 배지(9.2) + `h2`(게임 이름) + `p.result-card__score`(36px Bold, 5자리) + `p`(문구, 최대 2줄) + `div.result-card__actions`
- **Variants:** `success`(배지 accent `CLEAR!`) / `fail`(배지 muted `아깝다`). 버튼 구성:
  - 공통: primary "로비로"
  - `fail` + 게임별 명세서에서 재도전 허용: secondary "다시 하기"
  - 마지막 게임: primary가 "솔로 인증서 받기"로 바뀌고, secondary "로비로"
- **크기:** 폭 = 콘텐츠 폭(360px에서 320px), 안쪽 위아래 48px·좌우 24px, 요소 사이 16px, 버튼 사이 16px(`button--block`). 화면 세로 가운데.
- **상태:** 나타날 때 `px-rise` 200ms steps(4) 1회.
- **토큰:** `--color-surface`, `--color-text`, `--shadow-pixel`, `--font-title-m`, `--lh-title-m`, `--space-4`, `--space-6`, `--space-9`, `--dur-2`, `--ease-step-4`
- **접근성:** 카드가 나타나면 `h2`에 포커스(`tabIndex={-1}`). 성공·실패는 배지 텍스트로 읽힘.
- **코드 예시**

```jsx
<section className="result-card u-px-box u-px-box--raised" aria-labelledby="result-title">
  <span className="badge badge--m badge--accent u-px-box">CLEAR!</span>
  <h2 id="result-title" tabIndex={-1}>눈사람 쌓기</h2>
  <p className="result-card__score" aria-label={`점수 ${score}`}>{score}</p>
  <p>산타보다 손이 빨라요.</p>
  <div className="result-card__actions"><Button block onClick={toLobby}>로비로</Button></div>
</section>
```

```css
.result-card { display: grid; justify-items: center; gap: var(--space-4); padding: var(--space-9) var(--space-6);
  background: var(--color-surface); text-align: center; animation: px-rise var(--dur-2) var(--ease-step-4) both; }
.result-card__score { font-size: var(--font-title-m); line-height: var(--lh-title-m); font-weight: var(--font-weight-bold); font-variant-numeric: tabular-nums; }
.result-card__actions { display: grid; gap: var(--space-4); width: 100%; }
```

- **Do:** 실패 문구도 다정하게(5장). / **Don't:** 실패에 빨간 큰 X, 흔들림 효과.

**체크 포인트 (9장 전체)**
- 모든 컴포넌트가 `.u-px-box`로 테두리·포커스를 그리고, 개별 `outline`·`border`를 쓰지 않는다.
- 키보드 Tab으로 모든 상호작용 요소에 cyan 포커스 링이 보인다.
- 새 컴포넌트가 필요하면 만들지 말고 디자이너에게 요청한다 (D12).

---

### 9.13 카드 `Card` (v1.1 초안)

- **용도:** 게임판·결과·상점처럼 내용을 한 덩어리로 묶는 상자.
- **구조:** `section.card.u-px-box` > `h2.card__title`(선택) + 내용
- **Variants:** `bg` = **메인 카드**(면 `--color-surface-main` gray-900, 테두리 `--px-outline-main`, 기본 — v1.3.4) / `surface`(면 `--color-surface`). `raised`면 `--shadow-pixel`.
- **사이트 적용 (v1.4.1):** 공용 `.card`(ui.css)도 메인 카드 — 게임판 게임 목록·결과·상점·트리 구경·랭킹. 게임 카드의 열림 노랑·완료 흰 테두리는 없애고 상태는 카드 안 글자로 보인다. 잠긴 카드(`aria-disabled`)와 내 트리(노랑)는 그대로.
- **테두리:** 그래픽 아웃라인(6.5.1). 메인 카드는 면 위에 **검은색 `--color-bg` 60%**(`--px-outline-main`), 진초록 카드는 진한 회색 60%. `--card-outline: 0`이면 `--card-line` 색 그대로.
- **크기:** 안쪽 `--space-4`, 안쪽 줄 간격 `--space-3`. 제목 16px Bold `--color-accent`.
- **토큰:** `--color-surface`, `--color-bg`, `--color-border`, `--color-accent`, `--shadow-pixel`, `--space-3`, `--space-4`

### 9.14 상태 문장 `StatusMessage` (v1.1 초안)

- **용도:** 불러오는 중 · 비어 있음 · 오류를 모든 화면에서 같은 모양으로.
- **구조:** `div.status-message[role=status|alert]` > `p.status-message__text`(표시 칸 + 문장, 불러오는 중은 점 3개) + 버튼(선택, secondary)
- **Variants:** `loading`(점 3개 `px-dot`) / `empty`(진초록 표시 칸) / `error`(빨간 표시 칸 + **흰 글자**, 3장 빨강 16px 글자 금지)
- **크기:** 위아래 `--space-7`, 가운데 정렬.
- **접근성:** 오류는 `role="alert"`, 나머지는 `role="status"`.

### 9.15 포인트 `Point` (v1.1 초안)

- **용도:** 내 포인트·받은 포인트 표시 (헤더 오른쪽, 결과, 상점, 꾸미기, 완성).
- **구조:** `span.point` > 라벨(선택) + 포인트 아이콘(`common/point`, 없으면 ⭐) + 숫자
- **Variants:** `s`(16px) / `m`(24px). `delta`면 숫자 앞에 `+`.
- **색:** 숫자 `--color-accent`, 라벨 `--color-text-muted`. 숫자는 `tabular-nums`, 천 단위 쉼표.

### 9.16 순위 줄 `RankRow` (v1.1 초안)

- **용도:** 랭킹·결과·게임판의 등수 목록.
- **구조:** `ol.rank-list` > `li.rank-row` > 등수(2자리) + 닉네임(`#번호`) + 점수
- **상태:** 1·2·3등 등수 색(`--color-accent` / `--px-gray-200` / `--px-tan-300`), 내 줄 `is-me`(면 `--color-surface` + "나" 배지).
- **크기:** 줄 높이 최소 48px, 줄 사이 아래 선 `--px-gray-900`.
- **접근성:** 내 줄은 `aria-current="true"`.

---

## 10. 솔로 인증서

### 10.1 규격

- [MUST] 저장 이미지 **1080×1920px** PNG.
- [MUST] 설계는 **360×640 좌표**로 하고 정확히 **3배**로 그린다 (1도트 4px → 12px).

### 10.2 영역 (360×640 좌표, 괄호는 1080×1920 실제 px)

| 영역 | y 범위 | 내용 |
|---|---|---|
| 위 안전 영역 | 0–88 (0–264) | 장식(테두리·눈송이 도트)만. 글자·기록 [NEVER] |
| 제목 | 88–152 (264–456) | "솔로 인증서" 48px Bold(→144px), 가운데 |
| 장식 줄 | 152–216 (456–648) | 3x 아이콘(48px) 최대 4개, 간격 16px, 가운데 |
| 이름 | 216–296 (648–888) | 라벨 "인증 대상" 16px + 닉네임 36px Bold(최대 8자 = 288px) |
| 기록 | 296–440 (888–1320) | 3줄, 줄마다 라벨 16px + 값 24px Bold: 클리어 수 / 총점(5자리) / 함께한 솔로 수 |
| 인증 문구 | 440–512 (1320–1536) | 5.3 인증서 본문, 16px, 최대 3줄 |
| 날짜 | 512–528 (1536–1584) | `2026.12.25 20:30` 형식(발급 시각), 16px muted |
| 아래 안전 영역 | 528–640 (1584–1920) | 장식만. 글자·기록 [NEVER] |

- 좌우 안쪽 여백 24px(→72px). 바깥 테두리는 4px(→12px) 계단 모서리.
- 위 88px·아래 112px 안전 영역은 인스타그램 스토리 UI(프로필·답장 입력)를 피하려는 값이고, 플랫폼마다 달라 **(추정)** 이다.

### 10.3 그리는 방식

- [MUST] 인증서는 Canvas 2D 함수 **하나**(`drawCertificate(ctx, data)`)로 그린다. 화면 미리보기와 저장 이미지는 **같은 1080×1920 캔버스**다.
- [MUST] 미리보기: 같은 캔버스를 CSS로 축소해 보여준다. 360px·390px 화면 270×480px(¼), 480px 화면 360×640px(⅓). 캔버스에 `.is-pixel`.
- [NEVER] 미리보기용 DOM 레이아웃을 따로 만들기 (화면과 저장본이 달라짐).
- [MUST] 그리기 전에 갈무리11 로드를 기다린다:

```js
await Promise.all([
  document.fonts.load('700 144px "Galmuri11"'),
  document.fonts.load('400 48px "Galmuri11"'),
]);
await document.fonts.ready;
drawCertificate(ctx, data);
```

- [MUST] `ctx.imageSmoothingEnabled = false`, 글자·아이콘 좌표는 12px 배수 정수, `ctx.textBaseline = 'top'`.
- [MUST] 아이콘은 SVG를 `Image`로 불러 48×3 = 144px 크기로 그린다.
- [MUST] 저장: `canvas.toBlob(cb, 'image/png')` → `navigator.share({ files })`가 되는 환경은 공유 시트, 안 되는 환경은 `<a download="solo_certificate.png">`.

**체크 포인트**
- 미리보기와 저장 PNG를 나란히 놓았을 때 차이가 없다.
- 위 264px·아래 336px 안에 글자가 없다.
- 폰트 로드 전에 그린 경우(대체 폰트 글자)가 없다.

---

## 11. Motion

### 11.1 토큰

| 토큰 | 값 | 용도 |
|---|---|---|
| `--dur-0` | 0ms | 버튼 눌림 (즉시) |
| `--dur-1` | 100ms | 토스트 등록 |
| `--dur-2` | 200ms | 결과 카드, 바텀시트 |
| `--dur-3` | 400ms | 타일 열림 1회 주기 |
| `--dur-blink` | 1000ms | 타이머 깜빡임 1주기 (켜짐 500 / 꺼짐 500) |
| `--dur-toast` | 3000ms | 토스트 표시 시간 |
| `--dur-verify` | 1200ms | 입장 인증 측정 시간 |
| `--ease-step-1` | `steps(1, end)` | 깜빡임, 점프 |
| `--ease-step-2` | `steps(2, end)` | 토스트 |
| `--ease-step-4` | `steps(4, end)` | 결과 카드, 바텀시트 |

- [NEVER] `ease`, `linear`, `cubic-bezier` (부드러운 보간은 도트 느낌을 깬다). steps 토큰만 쓴다.

### 11.2 허용 애니메이션 목록 (목록에 없으면 [NEVER])

| ID | 이름 | 속성 | 값 | 감소 모션일 때 |
|---|---|---|---|---|
| M1 | 게임 타일 열림 (`px-hop`) | transform | 위로 8px 점프, 400ms steps(1), 2회 | 움직임 없음, 상태만 바뀜 |
| M2 | 타이머 깜빡임 (`px-blink`) | opacity 1↔0 | 1000ms steps(1), 반복 | 깜빡임 없음, 빨간 숫자만 |
| M3 | 버튼 눌림 | transform | `translate(4px, 4px)` 즉시 | 그대로 (움직임이 아니라 상태 표시) |
| M4 | 결과 카드 올라오기 (`px-rise`) | transform | 아래 32px → 0, 200ms steps(4) | 즉시 표시 |
| M5 | 바텀시트 열림 (`px-sheet`) | transform | 아래 100% → 0, 200ms steps(4) | 즉시 표시 |
| M6 | 토스트 등록 (`px-toast`) | transform | 아래 16px → 0, 100ms steps(2) | 즉시 표시 |
| M7 | 인증 측정 점 (`px-dot`) | opacity 0↔1 | 점 3개 200ms 간격, 600ms 반복 | 점 3개 정지 표시 |

- [MUST] `transform`과 `opacity`만 애니메이션한다.
- [MUST] `opacity`는 0과 1만 오간다(steps로 중간값 없음). 반투명은 팔레트 밖 색을 만든다.
- [MUST] `prefers-reduced-motion: reduce`일 때 위 표 마지막 열대로 동작한다. 전역 규칙은 B 블록에 있다.
- [NEVER] 화면 전환 애니메이션, 스크롤 연동 애니메이션, 반복 장식 애니메이션(눈 내림 배경).
- 게임 안의 캐릭터 애니메이션은 게임별 명세서에서 정한다 (도트 정렬·정수 배율은 이 문서를 따름).

**체크 포인트**
- `animation`·`transition`에 쓴 keyframes가 M1~M7뿐이다.
- 기기 설정에서 동작 줄이기를 켜고 확인했다.

---

## 12. Accessibility [MUST] 체크리스트

- [ ] **대비:** 텍스트는 3.4 표 ✅ 조합만 (4.5:1 이상). 테두리·포커스 링·아이콘 바깥 도트는 3:1 이상.
- [ ] **터치 영역:** 모든 상호작용 요소 최소 **48×48px**.
- [ ] **포커스 표시:** `.u-px-box:focus-visible`의 cyan 계단 링(D1). `outline: none`만 하고 링을 그리지 않는 코드 [NEVER].
- [ ] **스크린리더 텍스트:** 아이콘 전용 버튼, 게임 타일, HUD 칸, 타이머에 9장의 접근 이름.
- [ ] **아이콘 대체 텍스트:** 뜻이 있는 아이콘 단독 사용 시 버튼 숨긴 라벨. 글자 옆 아이콘은 `alt=""`.
- [ ] **장식 이미지:** `alt=""` + 장식 묶음에 `aria-hidden="true"`.
- [ ] **확대 차단 금지:** `user-scalable=no`, `maximum-scale` [NEVER].
- [ ] **색만으로 상태 구분 금지:** 게임 상태는 색 + 아이콘 + 숨긴 문장 (3.3).
- [ ] **동작 줄이기:** 11.2 마지막 열대로 동작.
- [ ] **언어:** `<html lang="ko">`.
- [ ] **오류:** 입력 오류는 색 + 아이콘 + 문장 + `aria-invalid`.

**체크 포인트**
- iOS VoiceOver와 Android TalkBack으로 입장 → 로비 → 게임 결과까지 진행된다.

---

## 13. Naming & Code Conventions

### 13.1 CSS 변수

| 접두사 | 뜻 | 예 |
|---|---|---|
| `--px-{색}-{단계}` | primitive | `--px-red-500` |
| `--color-*` | semantic·상태 | `--color-state-open` |
| `--font-*`, `--lh-*` | 크기·행간 | `--font-title-s`, `--lh-body` |
| `--space-N`, `--dot`, `--border-width`, `--radius-0` | 간격·도트 | `--space-4` |
| `--shadow-*` | 그림자 | `--shadow-pixel` |
| `--z-*` | 쌓임 순서 | `--z-toast` |
| `--dur-*`, `--ease-*` | 모션 | `--dur-2` |
| `--px-bc`, `--px-ring`, `--px-drop` | `.u-px-box` 내부 조절값 (컴포넌트가 덮어씀) | |

- [MUST] 토큰 정의는 `src/styles/tokens.css`에만 둔다.

### 13.2 클래스

- [MUST] **BEM**: `.block`, `.block__element`, `.block--modifier` (모두 kebab-case). block 이름 = 컴포넌트 이름의 kebab-case (`GameTile` → `.game-tile`).
- [MUST] 공통 유틸리티는 `u-` 접두사(`.u-px-box`, `.u-visually-hidden`).
- [MUST] 상태 클래스는 `is-` 접두사(`.is-low`, `.is-just-opened`, `.is-pixel`).
- [NEVER] CSS Modules, CSS-in-JS, `!important`(B 블록의 감소 모션·숨김 유틸리티 제외).

### 13.3 컴포넌트 파일

- [MUST] `src/components/{PascalCase}/{PascalCase}.jsx` + 같은 폴더 `{PascalCase}.css`. jsx 맨 위에서 css를 import.
- [MUST] 화면은 `src/screens/{PascalCase}Screen/`.

### 13.4 에셋 이름 (D11)

- [MUST] 영어 소문자 snake_case: `{대상}[_{상태}][_{프레임}].{확장자}`
- [MUST] 프레임 번호는 2자리 (`_01`, `_02`).
- 예: `santa.png`, `santa_hit.png`, `santa_move_01.png`, `icon_back.svg`, `tile_g03_snow_stack.svg`

**상태 접미사 목록 (이 외 [NEVER])**

| 접미사 | 뜻 |
|---|---|
| (없음) | 기본 |
| `_idle` | 가만히 있음 (애니메이션이 있는 기본) |
| `_move` | 이동 |
| `_jump` | 점프 |
| `_hit` | 맞음 |
| `_dead` | 쓰러짐 |
| `_win` | 이김 |
| `_lose` | 짐 |
| `_open` | 열림 |
| `_closed` | 닫힘 |
| `_on` | 켜짐 |
| `_off` | 꺼짐 |

- 새 접미사는 디자이너에게 요청한다 (15장).

### 13.5 폴더 구조

```
public/
  fonts/
    Galmuri11.woff2
    Galmuri11-Bold.woff2
    OFL.txt
src/
  styles/
    tokens.css
    base.css
  assets/
    icons/                     ← 공통 UI 아이콘 (icon_*, state_*, tile_*)
  components/
    Button/Button.jsx
    Button/Button.css
  screens/
    EntryScreen/  LobbyScreen/  GameScreen/  ResultScreen/  CertificateScreen/
  certificate/
    drawCertificate.js
  games/
    g01_{slug}/                ← 게임별 폴더, game_id = g + 2자리 + _slug
      SPEC.md                  ← 게임별 명세서 (14장 양식)
      index.jsx
      assets/                  ← 이 게임 전용 에셋만
```

- [NEVER] 토큰에 없는 색, 간격, 폰트 크기를 직접 쓰기.
- [NEVER] 게임 폴더의 에셋을 다른 게임이나 공통 화면에서 import.

**체크 포인트**
- 파일 이름에 대문자·하이픈·공백이 없다.
- 상태 접미사가 13.4 목록 안에 있다.

---

## 14. 게임별 명세서 양식 (빈 양식)

`src/games/{game_id}/SPEC.md`로 복사해서 채운다.

```markdown
# 게임별 명세서 — {게임 이름}

## 1. 기본 정보
| 항목 | 값 |
|---|---|
| game_id | g__ |
| 게임 이름 |  |
| 열리는 시각 (KST) | 2026-12-25 __:00 (12:00 / 14:00 / 16:00 / 18:00 / 20:00 중 하나) |
| 담당 개발자 |  |
| 담당 디자이너 |  |
| 재도전 허용 | 예 / 아니오 |

## 2. 게임 무대
| 항목 | 값 |
|---|---|
| 게임 안전 영역 (도트) | 160 × ___ (높이 최대 172, 조작 영역 없으면 232) |
| 표시 배율 | 2배 고정 (1도트 = 2px) |
| 배경 이미지 파일 / 원본 크기 (px = 도트) | ________.png / 220 × ___ (안전 영역 높이 + 48) |
| 중요한 그림 위치 (안전 영역 좌표) | x __–__, y __–__ |

## 3. 캐릭터·아이템 에셋
| 파일 이름 | 크기 (px) | 도트 그리드 | 상태 접미사 | 프레임 수 | 담당 | 상태 |
|---|---|---|---|---|---|---|
|  |  |  |  |  |  |  |

## 4. 조작 방식
| 항목 | 값 |
|---|---|
| 조작 영역 사용 | 예 / 아니오 |
| 버튼 종류와 개수 |  |
| 무대 터치 조작 |  |
| 키보드 조작 (접근성) |  |

## 5. HUD 표시 항목
| 칸 | 표시 | 비고 |
|---|---|---|
| SCORE | 예 / 아니오 |  |
| TIME | 예 / 아니오 | 제한 시간: __초 |
| SOLO | 예 / 아니오 |  |

## 6. 결과
| 항목 | 값 |
|---|---|
| 성공 조건 |  |
| 실패 조건 |  |
| 성공 문구 (5장 톤) |  |
| 실패 문구 (5장 톤) |  |

## 7. DESIGN.md 규칙 체크
- [ ] 모든 에셋 색이 3.1 표에 등록된 색이다 (새 색은 3.5 절차, 6.5 아웃라인 혼합색만 예외)
- [ ] 캐릭터·아이템·전경 사물에 6.5 아웃라인(#2D3239 60%, 안쪽 1도트)이 있다
- [ ] 모든 에셋 크기·위치가 도트 그리드에 정렬된다
- [ ] 배경·캐릭터·아이템이 모두 1도트 = 2px로 표시된다 (6.1, 7.4)
- [ ] 픽셀 이미지에 `.is-pixel`이 붙어 있다
- [ ] 파일 이름이 snake_case + 13.4 접미사다
- [ ] 글자는 갈무리11, 5개 크기 토큰만 쓴다
- [ ] 애니메이션 중 11장 목록 밖의 UI 애니메이션이 없다
- [ ] 디자이너 에셋 규격 확정: (서명·날짜)
```

**체크 포인트**
- 게임마다 SPEC.md가 있고 7번 체크가 모두 끝나야 개발을 시작한다.

---

## 15. 협업 규칙 (D12)

### 15.1 역할별 책임

| 항목 | 디자이너 | 개발자 3명 |
|---|---|---|
| DESIGN.md | 작성·개정·버전 관리 | 읽고 따름, 개정 요청 |
| 토큰 | 정의·추가·변경 최종 승인 | 사용, 없으면 요청 |
| 공통 컴포넌트 | 명세·추가 승인 | 구현, 없으면 요청 |
| 공통 UI 아이콘 | 제작 | 배치 |
| 게임 에셋 | 제작, 규격 확정 | 명세서 초안, 배치 |
| 화면이 바뀌는 PR | 실제 폰 스크린샷 확인 후 승인 | 스크린샷 첨부, 수정 |

### 15.2 새 토큰·컴포넌트 요청 절차

1. **개발자 요청**: 15.3 양식으로 이슈 등록.
2. **디자이너 결정**: 기존 토큰으로 해결 / 새로 추가 / 거절 중 하나로 답한다.
3. **문서 반영**: 디자이너가 DESIGN.md 수정.
4. **버전 업**: 토큰·컴포넌트 추가는 v0.x의 x+1, 변경 이력 표에 기록.
5. **개발자 구현**: 반영된 버전 번호를 PR 설명에 적는다.

- [NEVER] 개발자가 문서 반영 전에 토큰·컴포넌트를 먼저 만드는 것.

### 15.3 요청 양식

```markdown
## 토큰·컴포넌트 요청
- 종류: 토큰 / 색 / 컴포넌트 / 아이콘 / 상태 접미사
- 이름(제안):
- 필요한 이유:
- 쓰이는 화면:
- 기존 토큰·컴포넌트로 안 되는 이유:
- 360px 화면 스케치·스크린샷:
```

### 15.4 게임별 명세서 작성 순서

1. 담당 개발자가 14장 양식으로 초안(1, 4, 5, 6번)을 쓴다.
2. 디자이너가 2, 3번(무대 규격·에셋 목록)을 확정한다.
3. 디자이너가 7번 체크 후 서명한다.
4. 개발 시작.

### 15.5 PR 리뷰 체크리스트

- [ ] D3: [SHOULD] 어긴 곳은 PR 설명에 이유가 있고, [MUST]·[NEVER] 위반은 없다
- [ ] HEX, `--px-*`, 토큰 밖 px·폰트 크기를 컴포넌트에 직접 쓰지 않았다
- [ ] 새 토큰·컴포넌트는 디자이너 승인 버전 번호가 PR에 적혀 있다
- [ ] 360 / 390 / 480px 세 폭에서 확인했다
- [ ] **실제 폰에서 확인했다**: iOS Safari 1대 + Android Chrome 1대 스크린샷 첨부
- [ ] Tab 포커스 링이 보이고 터치 영역이 48px 이상이다
- [ ] 동작 줄이기 설정에서 11.2대로 동작한다
- [ ] 픽셀 에셋에 `.is-pixel`, 정수 배율, 파일 이름 D11
- [ ] 문구가 5장 톤을 따른다
- [ ] **디자이너 확인 필요**: 화면이 바뀌는 PR(레이아웃·색·문구·아이콘 변경)은 디자이너 승인 후 병합

### 15.6 문서와 코드가 다를 때 (D8)

1. 발견한 사람이 이슈를 만든다 (어느 장, 어느 파일).
2. 디자이너가 판정한다.
   - 문서가 맞음 → 개발자가 코드를 문서에 맞춘다.
   - 코드가 맞음 → 디자이너가 **문서를 먼저** 고치고 버전을 올린 뒤, 개발자가 나머지 코드를 맞춘다.
3. 판정 전까지는 문서대로 구현한다.

**체크 포인트**
- 이번 PR에 새 토큰이 있다면 문서 버전이 올라가 있다.

---

## 16. 부록: 채택하지 않은 대안

| 주제 | 대안 | 채택하지 않은 이유 |
|---|---|---|
| 폰트 로딩 | jsDelivr CDN (`cdn.jsdelivr.net/npm/galmuri/dist/galmuri.css`) | 외부 장애·버전 변동에 영향을 받고, 인증서 캔버스에서 폰트 로드 시점을 제어하기 어렵다 |
| font-display | `block` | 느린 모바일 회선에서 최대 3초 동안 글자가 안 보인다 |
| 폰트 용량 | 한글 2,350자 서브셋 woff2 | 용량은 줄지만 빌드 단계가 늘어난다. 17장 Q7에서 판단 |
| 계단 모서리 | `clip-path` | D1 |
| 아이콘 크기 | 4x(64px) 타일 아이콘 | 배율 1·2·3x로 범위를 정해 48px 사용 |
| 게임 그래픽 배율 | 화면 크기에 맞춘 정수 배율 `floor(min(폭비, 높이비))` (v0.1~v0.6) | 기기마다 도트 크기가 달라지고, 이미지 4처럼 작은 도트(2px)를 유지할 수 없음 |
| 그래픽 아웃라인 | 색마다 어두운 테두리 색을 팔레트에 추가 / 그래픽 바깥에 반투명 테두리 | 색 수가 두 배로 늘어남 / #181818 배경에 묻혀 안 보임 |
| 팔레트 | NES 원색(v0.1~v0.2), NES 채도 −25%(v0.3), 이미지 3 실측(v0.4) | 팀 Figma 팔레트로 결정(v0.5) |
| primary 면 | Figma 빨강 #E13B3F | 흰 글자 4.29, 검정 글자 4.14로 AA 미달 |
| surface 색 | NES $02 남색 #0000BC | 빨강과 붙으면 번쩍거리고, green-500 대비가 4.55로 경계값 |
| 모달 | 가운데 다이얼로그 | 한 손 모바일 사용에서 바텀시트가 엄지에 가깝다 |
| 바텀시트 배경 | 반투명 검정 | 팔레트 밖 색이 생긴다 |
| 크기 단위 | rem | 도트 정렬이 깨진다 |
| 스타일링 | CSS Modules, Tailwind | 팀 결정(일반 CSS + CSS 변수) |
| 인증서 | DOM을 이미지로 변환하는 라이브러리(html-to-image 계열) | 의존성 추가, 폰트·box-shadow 렌더 결과가 기기마다 다를 수 있다 |
| HUD 숫자 | 16px | 24px(2배)가 도트가 고르고 이미지 3의 존재감에 가깝다 |
| 게임 타일 그리드 | 폭에 따라 늘어나는 타일 | 아이콘 정수 배율과 도트 정렬이 깨진다 |

---

## 17. 미해결 질문

**[기획]** 표시 항목은 기획에서 정할 내용이다. 정해지기 전까지 디자인은 "현재 문서의 처리" 열의 가정으로 진행하고, 결정되면 해당 장만 고친다.

| # | 질문 | 영향 범위 | 현재 문서의 처리 |
|---|---|---|---|
| ~~Q1~~ | **해결(v0.2): 5개, 12/25 12:00부터 2시간마다.** 게임은 모두 몇 개이고, 첫 게임은 12월 24일 몇 시에 열리는가 ("저녁"만 정해짐) | 로비 행 수, 카운트다운, 아이콘 목록 | 타일 그리드는 개수와 무관하게 동작. `tile_{game_id}.svg`는 게임 수만큼 |
| ~~Q2~~ | **해결(v0.2): 열린 게임은 닫히지 않음. '시간 지남' 상태·토큰·아이콘·문구 삭제.** | — | — |
| ~~Q3~~ | **해결(v0.2): 12px 허용, 배지·장식 전용.** D5 "12px의 정수 배"에 12px(1배)도 포함되는가. 예시는 24/36/48만 있고 [NEVER]는 "12px 미만"이라 12px 자체는 열려 있음 | 배지·캡션 크기 | 예시대로 24/36/48만 사용. 12px은 쓰지 않음 |
| Q4 | 컴포넌트에서 HEX 금지 규칙이 SVG 에셋 파일의 `fill` HEX에도 적용되는가 | 아이콘 제작 | SVG 파일은 컴포넌트가 아닌 에셋으로 보고 primitive HEX만 허용(8.3). 확인 필요 |
| Q5 **[기획]** | 닉네임은 어디서 받는가, 금칙어 필터가 있는가 | 입장 화면, 인증서 | 입장 인증 화면에서 1~8자 입력으로 둠 (추정) |
| Q6 **[기획]** | "함께하는 솔로 수"는 동시 접속자인가 누적 입장자인가 | 문구("함께하는 중" / "함께한"), 갱신 주기 | 동시 접속으로 가정한 문구, 갱신 최소 10초 |
| Q7 | Galmuri11 Regular woff2가 505KB로 큼. 서브셋을 만들어도 되는가 (OFL 1.1, 예약 이름 없음 확인) | 첫 로딩 속도 | 원본 그대로 self-host + preload |
| Q8 | 캔버스 `fillText`는 글자를 안티에일리어싱해 그린다. "깔끔한 도트만" 원칙과 충돌할 수 있고, D2는 폰트 스무딩 속성을 금지함 | 인증서 글자 품질 | 3배 정수 크기로 그려 번짐을 줄임. 실제 결과물 보고 결정 필요 |
| ~~Q9~~ | **해결(v0.2): 13색으로 개정, skin-300 추가.** 게임 에셋도 primitive 12색만 쓰는데, 피부색이 없다 (이미지 1·2의 살구색은 12색 제한으로 빠짐) | 캐릭터가 있는 게임 | 12색 유지. 피부색 추가 여부 결정 필요 (추가하면 13색이 되어 "최대 12색"과 충돌) |
| Q10 **[기획]** | 인증서는 마지막 게임을 실패해도 주는가, 모든 게임 참여가 조건인가 | 화면 흐름, 인증서 "기록" 항목 | 마지막 게임 결과를 보면 성공·실패와 무관하게 발급 (추정) |
| Q11 **[기획]** | 인증서 "기록"에 넣을 항목 확정 (클리어 수 / 총점 / 함께한 솔로 수 외 순위 등) | 10.2 레이아웃 | 3줄(클리어 수, 총점, 함께한 솔로 수)로 둠 |
| Q12 | 스토리 안전 영역 값(위 264px, 아래 336px)은 플랫폼별 실측이 아님 | 인증서 | (추정)값 사용, 실제 공유 화면으로 확인 필요 |
| Q13 | v0.8~v0.9에 추가한 회색 5개(gray-200 #C3C8D0, gray-600 #738091, gray-700 #5A6472, gray-800 #434B56, gray-900 #2D3239)를 어디에 쓰는가 (에셋 전용 / UI용, UI용이면 연결할 semantic 토큰) | 3.2, 3.5 5번 | primitive로만 등록, semantic 연결 없음. 대비값은 3.4에 계산해 둠 |
