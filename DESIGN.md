---
name: 랜더스타임
description: SSG 랜더스 팬을 위한 서버 시각 시계와 직관 준비 허브
colors:
  landers-red: "#CE0E2D"
  landers-red-light: "#FEF2F2"
  landers-gold: "#F0C040"
  landers-gold-light: "#FFFBEB"
  bg: "#FFFFFF"
  bg-soft: "#F9FAFB"
  surface: "#FFFFFF"
  surface2: "#F3F4F6"
  border: "#E5E7EB"
  border-strong: "#D1D5DB"
  text: "#111827"
  text-dim: "#4B5563"
  text-muted: "#636B78"
  info: "#2563EB"
  info-light: "#EFF6FF"
  success: "#15803D"
  success-light: "#F0FDF4"
  warning: "#C2410C"
  warning-light: "#FFF7ED"
typography:
  display:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 900
    lineHeight: 1
  headline:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 900
    lineHeight: 1.33
  title:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
  caption:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
  micro:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "0.625rem"
    fontWeight: 600
  clock:
    fontFamily: "Courier New, monospace"
    fontSize: "3.75rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.025em"
  countdown:
    fontFamily: "Orbitron, Pretendard Variable, Pretendard, monospace"
    fontSize: "2.25rem"
    fontWeight: 700
    letterSpacing: "0.05em"
    fontFeature: "tnum"
rounded:
  sm: "4px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  3xl: "24px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  card: "20px"
  lg: "24px"
  section: "40px"
components:
  button-primary:
    backgroundColor: "{colors.landers-red}"
    textColor: "#FFFFFF"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
    typography: "{typography.body}"
  button-primary-hover:
    backgroundColor: "{colors.landers-gold}"
    textColor: "{colors.text}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.text-dim}"
    rounded: "{rounded.lg}"
    padding: "6px 12px"
    typography: "{typography.label}"
  button-outline-hover:
    textColor: "{colors.landers-red}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.2xl}"
    padding: "20px"
  card-hero:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.3xl}"
    padding: "48px 24px"
  chip:
    backgroundColor: "{colors.surface2}"
    textColor: "{colors.text-dim}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  clock-card-armed:
    backgroundColor: "{colors.landers-gold-light}"
    rounded: "{rounded.2xl}"
    padding: "24px"
---

# Design System: 랜더스타임

## Overview

**Creative North Star: "The Easy-Use Companion (편한 예매 도우미)"**

랜더스타임은 팬 옆에서 조용히 일을 덜어 주는 도구다. 화면은 밝은 회백색 바탕 위에 흰 카드가 한 줄로 쌓이는 구조이고, 구단 레드와 골드는 행동해야 할 곳에만 쓴다. 예매 순간의 긴장은 시계 하나가 받아 주고, 나머지 섹션은 둥글고 부드러운 카드로 읽는 부담을 낮춘다.

밀도는 중간 정도다. 정보가 많은 섹션(일정, 순위, 좌석)도 카드 안에서 작은 글자(14px·12px)와 넉넉한 여백으로 정리한다. 섹션 제목 앞의 레드 베이스(◆) 표식이 길잡이 역할을 하고, 마스코트와 짧은 문구가 팬이 만든 사이트의 친근함을 맡는다. 다크 모드에서는 바탕이 깊은 남색 계열로 바뀌고 레드·골드는 그대로 유지된다.

**Key Characteristics:**
- 한 열(최대 896px) 세로 흐름, 섹션 간격 40px
- 흰 카드 + 1px 연한 테두리, 그림자 대신 테두리로 구분
- 크게 둥근 모서리(카드 16px, 히어로 24px), 칩과 배지는 완전한 알약형
- 레드는 주요 행동, 골드는 호버와 "준비 완료" 상태
- 시계 숫자만 모노스페이스와 큰 크기로 따로 다룸

## Colors

흰 바탕과 회색 중립 위에 구단의 레드와 골드 두 가지 강조색만 쓰는 절제된 팔레트.

### Primary
- **landers-red** (#CE0E2D): 주요 버튼, 히어로 제목, 알림 배지, 마지막 10초·도달 시 시계 테두리. "지금 눌러야 할 것"을 뜻한다.
- **landers-red-light** (#FEF2F2, 다크 rgba(206,14,45,0.15)): 레드 계열의 옅은 바탕. 강조 영역의 배경.

### Secondary
- **landers-gold** (#F0C040): 주요 버튼의 호버 색, 찜한 경기 표시. 승리와 준비 완료를 뜻한다.
- **landers-gold-light** (#FFFBEB, 다크 rgba(240,192,64,0.15)): 서버 동기화에 실패해 기기 시각으로 표시 중인 시계 카드, 찜한 경기 목록, 오늘 경기의 바탕.

### Neutral
- **bg** (#FFFFFF, 다크 #0B0F1E): 가장 바깥 바탕.
- **bg-soft** (#F9FAFB, 다크 #0F1729): body 바탕. 카드가 그 위에 뜬다.
- **surface** (#FFFFFF, 다크 #111827): 카드 면.
- **surface2** (#F3F4F6, 다크 #1C2333): 카드 속 2단 영역, 칩, 표 줄무늬.
- **border** (#E5E7EB, 다크 #2D3748): 카드와 구분선의 기본 테두리.
- **border-strong** (#D1D5DB, 다크 #4A5568): 입력칸 등 더 또렷한 경계.
- **text** (#111827, 다크 #F0F4FF): 본문과 제목.
- **text-dim** (#4B5563, 다크 #94A3C4): 보조 설명, 아웃라인 버튼 글자.
- **text-muted** (#636B78, 다크 #7D8DAE): 각주, 안내 문구. surface2 위에서도 4.5:1 이상.

### Status (상태 표시 전용)
- **info** (#2563EB, 다크 #60A5FA) + info-light: 정보, 토요일, 패배·연패, 미세먼지 "좋음".
- **success** (#15803D, 다크 #4ADE80) + success-light: 선예매 오픈됨, 동기화 정상, 미세먼지 "보통".
- **warning** (#C2410C, 다크 #FB923C) + warning-light: 지연, 미세먼지 "나쁨".
- 위험·오류는 별도 토큰 없이 landers-red / landers-red-light를 쓴다.

### Named Rules
**The Two Voices Rule.** 브랜드 강조색은 레드와 골드 둘뿐이다. info·success·warning은 상태를 알리는 배지·점·짧은 텍스트에만 쓰고, 버튼이나 장식에는 쓰지 않는다.

**The Token-Only Rule.** 색은 반드시 위 토큰으로 쓴다. `bg-green-50`, `text-blue-500` 같은 Tailwind 기본 팔레트는 다크 모드에서 깨진다.

## Typography

**Display Font:** Pretendard Variable (Pretendard, sans-serif 폴백)
**Body Font:** Pretendard Variable
**Label/Mono Font:** Courier New(서버 시각), Orbitron(카운트다운)

**Character:** 한 가지 한글 산세리프를 굵기만 달리해 쓴다. 제목은 가장 굵은 900, 본문은 400. 시계 숫자만 기계적인 서체로 바꿔 "정확한 숫자"라는 느낌을 준다.

### Hierarchy
- **Display** (900, 36px → sm 48px → md 72px, line-height 1): 히어로의 "랜더스타임" 한 곳에만, 레드로.
- **Headline** (900, 24px): 섹션 제목. `.section-title` 클래스가 앞에 레드 ◆ 표식을 붙인다.
- **Title** (600, 16px): 카드 제목.
- **Body** (400, 14px): 카드 설명, 표 내용. 사이트에서 가장 많이 쓰는 크기.
- **Label** (500–600, 12px): 버튼, 칩, 상태 표시, 안내 문구.
- **Caption** (500, 11px) / **Micro** (600, 10px): 각주, 배지, 표 보조 정보. 10px 미만은 쓰지 않는다.
- **Clock** (Courier New 600, 36px(좁은 화면에서는 폭에 맞춰 축소) → sm 48px → md 60px, 자간 -0.025em, 줄바꿈 없음): 서버 시각.
- **Countdown** (Orbitron 700, 30px → sm 36px, 고정폭 숫자, 자간 0.05em): 예매 오픈까지 남은 시간.

### Named Rules
**The One Clock Face Rule.** Orbitron은 카운트다운에만 쓴다. 모노스페이스는 서버 시각, 표와 일정 목록의 숫자 열(순위표 성적, 경기 날짜·시각·점수), 연습 게임 기록에만 쓰고, 문장 속 숫자(가격, 날짜)는 Pretendard로 쓴다.

## Layout

가운데 정렬된 한 열 구조로, 최대 폭은 896px(max-w-4xl)이고 좌우 여백은 16px, 위아래 여백은 24px이다. 섹션은 `제목(24px) → 16px 간격 → 내용` 순서이고, 섹션 사이 간격은 40px이다. 카드 안 요소 간격은 주로 8px, 카드끼리는 16px이다.

반응형은 640px(sm)과 768px(md) 두 지점만 쓴다. 모바일에서는 카드가 세로로 쌓이고, md 이상에서 바로가기 카드가 3열 그리드로 펼쳐진다. 모바일에서 설정 팝오버는 화면 중앙 모달과 흐린 배경으로 바뀐다.

## Elevation & Depth

평면이 기본이다. 깊이는 그림자가 아니라 bg-soft 바탕 위 흰 surface 카드와 1px 테두리의 대비로 표현한다. 그림자는 화면 위에 떠야 하는 요소에만 쓴다.

### Shadow Vocabulary
- **Popover** (`box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25)`): 설정 팝오버, 모달.
- **Badge lift** (`box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1)`): 시계 위 알림 배지.
- **Selected glow** (`box-shadow: 0 4px 6px -1px rgb(206 14 45 / 0.25)`): 선택된 레드 칩.

### Named Rules
**The Flat-At-Rest Rule.** 화면에 놓인 카드에는 그림자를 주지 않는다. 그림자는 다른 콘텐츠 위에 떠 있는 요소에만 쓴다.

## Shapes

다정하고 둥근 형태가 핵심이다. 큰 컨테이너일수록 더 둥글게 한다. 히어로는 24px, 카드와 시계는 16px, 팝오버는 12px, 버튼과 입력칸은 8px, 칩·배지·상태 점은 완전한 원형이다. 각진 모서리는 쓰지 않는다. 테두리는 항상 1px 실선이고, 상태가 바뀔 때는 두께 대신 색이 바뀐다.

## Components

### Buttons
- **Shape:** 부드럽게 둥근 모서리 (8px)
- **Primary:** 랜더스 레드 바탕, 흰 글자 14px semibold, 패딩 8px 16px. 외부 예매 링크와 주요 행동에 쓴다.
- **Hover / Focus:** 골드 바탕과 진한 글자로 바뀐다(색 전환). 키보드 포커스는 전역 `:focus-visible` 레드 2px 외곽선(간격 2px).
- **Outline:** 투명 바탕, 1px border, text-dim 12px medium, 패딩 6px 12px. 호버 시 테두리와 글자가 레드로 바뀐다. 보조 설정, 초기화 버튼에 쓴다.

### Chips
- **Style:** 알약형, surface2 바탕, 12px 글자, 패딩 2px 8px.
- **State:** 선택되면 레드 바탕, 흰 글자, 레드 글로우 그림자.

### Cards / Containers
- **Corner Style:** 16px (히어로 24px)
- **Background:** surface. 내부 보조 영역은 surface2.
- **Shadow Strategy:** 없음 (Flat-At-Rest Rule)
- **Border:** 1px border
- **Internal Padding:** 20px (시계 카드 24px)

### Inputs / Fields
- **Style:** 1px border, 8px 모서리. 체크박스는 브라우저 기본 컨트롤에 `accent-color: landers-red`.
- **Focus:** 전역 `:focus-visible` 레드 외곽선. 반응속도 게임 입력칸은 레드 30% 링을 추가로 쓴다.
- **Label:** 눈에 보이는 label이 없으면 `aria-label`을 단다.

### Dialog
네이티브 `<dialog>` + `showModal()`. 16px 둥근 surface, 배경 `black/50`. Escape·포커스 가두기는 브라우저에 맡기고, 바깥 클릭으로 닫힌다. 닫기 ✕ 버튼에는 `aria-label="닫기"`.

### Server Clock Card (Signature)
사이트의 핵심 컴포넌트. 16px 둥근 카드 안에 큰 모노스페이스 시각과 Orbitron 카운트다운이 들어간다. 테두리와 바탕이 상태를 보여 준다.
- **대기:** border 테두리, surface 바탕
- **서버 동기화 실패(기기 시각 표시 중):** 골드 테두리, landers-gold-light 바탕
- **마지막 10초 / 오픈:** 레드 테두리
- **선예매 오픈 순간:** 위쪽에 레드 알약 배지가 나타나고 색종이 애니메이션이 떨어진다(reduced-motion 설정 시 숨김).

### Hero
24px 둥근 surface 카드 왼쪽에 레드 Display 제목과 담백한 설명, 오른쪽 아래에 마스코트(강아지)와 뼈다귀가 선다. 카드 바닥에는 8px 레드 그라운드 라인이 깔린다. 움직임은 마스코트의 느린 흔들림(`animate-bob`, 3.2s) 하나뿐이다.

## Do's and Don'ts

### Do:
- **Do** 색은 디자인 토큰으로만 지정한다(`bg-surface2`, `text-text-dim`).
- **Do** 새 섹션은 `.section-title` + Headline(24px, 900) 제목, 그 아래 16px 둥근 흰 카드에 1px 테두리 형식을 따른다.
- **Do** 주요 행동 하나에만 레드 Primary 버튼을 쓰고, 나머지는 Outline 버튼으로 둔다.
- **Do** 움직임에는 `prefers-reduced-motion` 대안을 둔다.

### Don't:
- **Don't** Tailwind 기본 팔레트(`text-blue-500`, `bg-green-50`, `text-red-700` 등)를 쓰지 않는다. 상태 색은 info·success·warning 토큰으로.
- **Don't** 화면에 놓인 카드에 그림자를 주지 않는다.
- **Don't** One Clock Face Rule에 적힌 곳 외의 숫자에 모노스페이스나 Orbitron을 쓰지 않는다.
- **Don't** 섹션 제목에 이모지를 붙이거나 배경에 장식용 그라데이션을 깔지 않는다.
- **Don't** 레드·골드 외에 새 강조색을 추가하지 않는다.
