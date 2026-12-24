# 랜더스타임

SSG 랜더스 팬을 위한 비공식 예매 시계 + 직관 준비 사이트입니다.
https://landers-time.vercel.app

## 주요 기능

- **서버 시각**: ticket.ssg.com 서버 시각을 밀리초로 추정하고 오차 범위(±ms)를 함께 표시합니다. 접속 직후 집중 측정한 뒤 6~7초마다 다시 맞춥니다.
- **선예매 카운트다운·알림**: 찜한 홈경기 중 내 등급의 가장 가까운 오픈 시각을 기준으로 5분·1분·10초 전과 오픈 순간을 알려 줍니다. 반응속도만큼 오픈 알림을 앞당길 수도 있습니다.
- **PiP 시계**: 서버 시각과 카운트다운을 다른 창 위에 띄웁니다.
- **경기 일정**: 2027 정규시즌 홈·원정 일정과 결과를 목록·달력으로 보고 찜할 수 있습니다.
- **캘린더에 추가**: 찜한 경기의 선예매 시각을 `.ics` 파일로 저장합니다(10분 전 알림 포함).
- **나의 멤버십**: 등급별(랜디·배티 / 푸리 / 일반) 오픈 일정과 다가오는 홈경기를 보여 줍니다.
- **직관 준비**: 경기장 날씨·미세먼지, KBO 팀 순위, 좌석 가이드, 티켓 가격, 준비 체크리스트.
- **티켓팅 연습**: 보안문자와 좌석 선택 연습 게임.

찜, 등급, 알림 설정은 브라우저(localStorage)에만 저장됩니다.

## 기술 스택

Next.js 15 · React 19 · TypeScript · Tailwind CSS 4 · Vercel

## 시작하기

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # Node 22.18 이상
npm run build
```

## 환경 변수

`.env.local`에 설정합니다. 없어도 실행되며, 해당 정보만 빠지거나 기본값으로 표시됩니다.

| 이름 | 용도 | 발급 |
|---|---|---|
| `HOLIDAY_API_KEY` | 공휴일 | [공공데이터포털](https://www.data.go.kr/) 특일 정보 |
| `WEATHER_API_KEY` | 경기장 날씨 | [공공데이터포털](https://www.data.go.kr/) 기상청 단기예보 |
| `OPENWEATHER_API_KEY` | 미세먼지(선택) | [OpenWeatherMap](https://openweathermap.org/api) |

## 데이터 출처

- 경기 일정: [SSG 랜더스 공식 사이트](https://www.ssglanders.com/game/schedule)
- 팀 순위: [KBO](https://www.koreabaseball.com)
- 공휴일·날씨: 공공데이터포털, 미세먼지: OpenWeatherMap
- 서버 시각: ticket.ssg.com 응답의 `Date` 헤더

## 참고

본 사이트는 SSG 랜더스 공식 사이트가 아닙니다. 정확한 예매 일정은 구단 공식 채널을 확인하세요.
