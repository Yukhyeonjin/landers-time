"use client";

import { useSchedule, type ScheduleGame } from "@/lib/useSchedule";
import { useBookingPrefs } from "@/lib/useBookingPrefs";
import { useServerNow } from "@/lib/useServerNow";
import {
  MEMBERSHIPS,
  daysUntilKst,
  dDayLabel,
  formatKstDate,
  kstDateStr,
  presaleOpenMs,
} from "@/lib/presale";

type Game = ScheduleGame;

const APP_STORE_URL = "https://apps.apple.com/kr/app/ssg-landers/id972556231";
const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.skt.ilbs.skwyverns.app&hl=ko";
const ANDROID_INTENT = "intent://main#Intent;scheme=ssglanders;package=com.skt.ilbs.skwyverns.app;S.browser_fallback_url=" + encodeURIComponent(PLAY_STORE_URL) + ";end";

const TEAM_COLORS: Record<string, string> = {
  KIA: "#EA0029",
  두산: "#131230",
  NC: "#315288",
  롯데: "#041E42",
  한화: "#FF6600",
  삼성: "#074CA1",
  LG: "#C30452",
  키움: "#570514",
  KT: "#000000",
};

function formatDate(dateStr: string, day: string): string {
  const [, m, d] = dateStr.split("-");
  return `${parseInt(m)}/${parseInt(d)}(${day})`;
}

function openApp() {
  const ua = navigator.userAgent;
  const isAndroid = /android/i.test(ua);
  const isIOS = /iphone|ipad|ipod/i.test(ua);

  if (isAndroid) {
    window.location.href = ANDROID_INTENT;
  } else if (isIOS) {
    window.location.href = APP_STORE_URL;
  } else {
    window.open(PLAY_STORE_URL, "_blank");
  }
}

export default function UpcomingGames() {
  const { games: schedule, loading } = useSchedule();
  const { membership, setMembership } = useBookingPrefs();
  const now = useServerNow();

  const upcomingGames: Game[] =
    now === null
      ? []
      : schedule.filter((g) => g.home && g.date >= kstDateStr(now)).slice(0, 3);

  return (
    <div>
      {/* 멤버십 선택 */}
      <div className="mb-5 flex flex-wrap gap-2">
        {MEMBERSHIPS.map((m) => (
          <button
            key={m.key}
            onClick={() => setMembership(m.key)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
              membership === m.key
                ? "bg-landers-red text-white shadow-md shadow-landers-red/25"
                : "bg-surface2 text-text-dim hover:text-text hover:bg-border"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* 경기 카드 3개 */}
      {loading && upcomingGames.length === 0 ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-2xl border border-border bg-surface2"
            />
          ))}
        </div>
      ) : now === null || upcomingGames.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center">
          <p className="text-text-dim">남은 홈경기가 없습니다.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {upcomingGames.map((game, i) => {
            const teamColor = TEAM_COLORS[game.opponent] || "#CE0E2D";
            const days = daysUntilKst(game.date, now);
            const isUrgent = days <= 2;
            const openMs = presaleOpenMs(game.date, membership);
            const presaleOpen = now >= openMs;

            return (
              <div
                key={game.date + game.opponent}
                className="relative overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:shadow-lg hover:-translate-y-0.5"
              >
                {/* 상단 색상 바 */}
                <div
                  className="h-1.5"
                  style={{ backgroundColor: teamColor }}
                />

                <div className="p-5">
                  {/* D-day 배지 */}
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isUrgent
                          ? "bg-landers-red text-white"
                          : "bg-surface2 text-text-dim"
                      }`}
                    >
                      {dDayLabel(days)}
                    </span>
                    {i === 0 && (
                      <span className="text-xs font-medium text-landers-red">
                        가장 가까운 경기
                      </span>
                    )}
                  </div>

                  {/* 상대팀 */}
                  <p className="font-display text-2xl text-text">
                    vs {game.opponent}
                  </p>

                  {/* 날짜 & 시간 */}
                  <div className="mt-3 space-y-1">
                    <div className="flex items-center gap-2 text-sm text-text-dim">
                      <span>📅</span>
                      <span>{formatDate(game.date, game.day)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-text-dim">
                      <span>⏰</span>
                      <span className="font-mono font-semibold text-text">{game.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-text-dim">
                      <span>🏟</span>
                      <span>{game.stadium}</span>
                    </div>
                  </div>

                  {/* 선예매 오픈 상태 */}
                  <div className={`mt-3 rounded-lg px-3 py-1.5 text-xs font-medium ${
                    presaleOpen
                      ? "bg-success-light text-success border border-success/30"
                      : "bg-surface2 text-text-dim border border-border"
                  }`}>
                    {presaleOpen ? "선예매 오픈됨" : `선예매 ${formatKstDate(openMs)} 11:00`}
                  </div>

                  {/* 예매 버튼 — 선예매 오픈 전 비활성화 */}
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={openApp}
                      disabled={!presaleOpen}
                      className={`flex-1 rounded-xl py-2.5 text-center text-sm font-semibold transition-colors ${
                        presaleOpen
                          ? "bg-landers-red text-white hover:bg-landers-gold hover:text-text cursor-pointer"
                          : "bg-border text-text-muted cursor-not-allowed"
                      }`}
                    >
                      앱에서 예매
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
