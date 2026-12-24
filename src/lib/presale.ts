import type { ScheduleGame } from "@/app/api/schedule/route";

export type Membership = "landi_batty" | "poori" | "general";

export const MEMBERSHIPS: { key: Membership; label: string; presaleDays: number }[] = [
  { key: "landi_batty", label: "랜디·배티", presaleDays: 7 },
  { key: "poori", label: "푸리", presaleDays: 6 },
  { key: "general", label: "일반", presaleDays: 5 },
];

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export function getMembership(key: Membership) {
  return MEMBERSHIPS.find((m) => m.key === key)!;
}

/** 선예매 오픈 시각: 경기일 기준 등급별 N일 전 11:00 KST (한국은 서머타임이 없어 24시간 단위로 뺀다) */
export function presaleOpenMs(gameDate: string, membership: Membership): number {
  return Date.parse(`${gameDate}T11:00:00+09:00`) - getMembership(membership).presaleDays * DAY;
}

/** 기기 시간대와 무관한 KST 표시용. 반환값은 getUTC* 로만 읽는다 */
export function toKst(ms: number): Date {
  return new Date(ms + 9 * HOUR);
}

/** "2027-03-13" */
export function kstDateStr(ms: number): string {
  return toKst(ms).toISOString().slice(0, 10);
}

/** "3/13(토)" */
export function formatKstDate(ms: number): string {
  const d = toKst(ms);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}(${"일월화수목금토"[d.getUTCDay()]})`;
}

/** KST 달력 기준 남은 일수 */
export function daysUntilKst(dateStr: string, nowMs: number): number {
  return (Date.parse(dateStr) - Date.parse(kstDateStr(nowMs))) / DAY;
}

export function dDayLabel(days: number): string {
  return days === 0 ? "오늘" : `D-${days}`;
}

export type AlarmSettings = {
  fiveMin: boolean;
  oneMin: boolean;
  tenSec: boolean;
  // 반응속도만큼 오픈 알림을 앞당김 (ms)
  leadMs: number;
};

/** at: 울릴 시각, lateMs: 이만큼 늦으면 울리지 않는다 (다음 알림이 대신하는 시점) */
export type AlertPoint = { id: string; at: number; lateMs: number };

export function alertPoints(openMs: number, s: AlarmSettings): AlertPoint[] {
  const points: AlertPoint[] = [];
  if (s.fiveMin) points.push({ id: "5min", at: openMs - 300_000, lateMs: 240_000 });
  if (s.oneMin) points.push({ id: "1min", at: openMs - 60_000, lateMs: 60_000 });
  if (s.tenSec) {
    for (let sec = 10; sec >= 1; sec--) {
      points.push({ id: `t${sec}`, at: openMs - sec * 1000, lateMs: 1000 });
    }
  }
  points.push({ id: "zero", at: openMs - s.leadMs, lateMs: 60_000 });
  return points;
}

/** 직전 틱과 현재 틱 사이에 지나간 알림. 백그라운드 탭에서 틱이 띄엄띄엄 와도 놓치지 않는다 */
export function dueAlerts(points: AlertPoint[], prevMs: number, nowMs: number): AlertPoint[] {
  return points.filter((p) => prevMs < p.at && p.at <= nowMs && nowMs - p.at < p.lateMs);
}

/** "5분", "4분 12초", "45초" */
export function formatLeadTime(ms: number): string {
  const sec = Math.max(1, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return [m && `${m}분`, s && `${s}초`].filter(Boolean).join(" ");
}

export type PresaleTarget = { game: ScheduleGame; openMs: number };

// 오픈 직후 "오픈!"을 보여 주는 시간. 이후 다음 경기로 넘어간다
const OPEN_HOLD_MS = 60_000;

/** 찜한 홈경기 중 가장 가까운 선예매. 찜한 경기에 남은 선예매가 없으면 전체 홈경기에서 고른다 */
export function nextPresale(
  games: ScheduleGame[],
  bookmarks: Set<string>,
  membership: Membership,
  nowMs: number,
): PresaleTarget | null {
  const upcoming = games
    .filter((g) => g.home && !g.cancelled && !g.ended)
    .map((game) => ({ game, openMs: presaleOpenMs(game.date, membership) }))
    .filter((t) => t.openMs > nowMs - OPEN_HOLD_MS)
    .sort((a, b) => a.openMs - b.openMs);
  return upcoming.find((t) => bookmarks.has(t.game.date)) ?? upcoming[0] ?? null;
}

/** "3/20(토)" — 경기 날짜 문자열용 */
export function formatGameDate(gameDate: string): string {
  return formatKstDate(Date.parse(`${gameDate}T00:00:00+09:00`));
}

/** "3/20(토) 롯데전 · 랜디·배티 선예매" */
export function presaleTitle(game: ScheduleGame, membership: Membership): string {
  return `${formatGameDate(game.date)} ${game.opponent}전 · ${getMembership(membership).label} 선예매`;
}

/** 하루 이상 남으면 "D-81", 24시간 미만이면 "시:분:초", 열리면 "오픈!" */
export function formatCountdown(openMs: number, nowMs: number): string {
  const left = openMs - nowMs;
  if (left <= 0) return "오픈!";
  if (left >= DAY) return `D-${daysUntilKst(kstDateStr(openMs), nowMs)}`;
  // 올림: 열리기 전에 00:00:00이 보이지 않게 하고, 화면의 서버 시각과 더하면 오픈 시각이 되게 한다
  const sec = Math.ceil(left / 1000);
  return [sec / 3600, (sec % 3600) / 60, sec % 60]
    .map((n) => String(Math.floor(n)).padStart(2, "0"))
    .join(":");
}

/** 캘린더(.ics)에 넣을 선예매 일정. UID가 경기·등급별로 같아 다시 추가해도 중복되지 않는다 */
export function presaleEvent(game: ScheduleGame, membership: Membership) {
  const openMs = presaleOpenMs(game.date, membership);
  const [, month, day] = game.date.split("-").map(Number);
  return {
    uid: `${game.date}${game.doubleHeader ? "-dh" : ""}-${membership}@landers-time.vercel.app`,
    startMs: openMs,
    title: `[선예매] SSG vs ${game.opponent} ${month}/${day}`,
    description: [
      `경기: ${formatGameDate(game.date)} ${game.time} SSG vs ${game.opponent}, ${game.stadium}`,
      `${getMembership(membership).label} 선예매 오픈: ${formatKstDate(openMs)} 11:00`,
      "예매: SSG 랜더스 모바일 앱",
      "정확한 예매 일정은 구단 공식 채널을 확인하세요.",
    ].join("\n"),
  };
}
