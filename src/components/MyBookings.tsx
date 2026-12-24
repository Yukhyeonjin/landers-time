"use client";

import { useSchedule, type ScheduleGame } from "@/lib/useSchedule";
import { buildIcs } from "@/lib/ics";
import { ServerClock } from "@/lib/serverTime";
import { useBookingPrefs } from "@/lib/useBookingPrefs";
import { useServerNow } from "@/lib/useServerNow";
import {
  daysUntilKst,
  dDayLabel,
  formatKstDate,
  getMembership,
  kstDateStr,
  presaleEvent,
  presaleOpenMs,
  type Membership,
} from "@/lib/presale";

function downloadIcs(game: ScheduleGame, membership: Membership) {
  const ics = buildIcs(presaleEvent(game, membership), ServerClock.now());
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `landers-presale-${game.date}.ics`;
  document.body.append(a);
  a.click();
  a.remove();
  // 바로 해제하면 iOS Safari에서 파일이 열리기 전에 사라질 수 있다
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export default function MyBookings() {
  const { games: schedule } = useSchedule();
  const { bookmarks, membership, toggleBookmark } = useBookingPrefs();
  const now = useServerNow();

  if (now === null) return null;
  const today = kstDateStr(now);
  const bookedGames = schedule.filter(
    (g) => g.home && bookmarks.has(g.date) && g.date >= today,
  );
  if (bookedGames.length === 0) return null;

  return (
    <div className="mb-6 rounded-2xl border border-landers-gold/30 bg-landers-gold-light p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-lg text-text">
          <span className="mr-1.5">★</span>찜한 경기 예매 일정
        </h3>
        <span className="rounded-full bg-landers-gold/20 px-2.5 py-0.5 text-xs font-medium text-text-dim">
          {getMembership(membership).label} 기준
        </span>
      </div>

      <div className="space-y-2">
        {bookedGames.map((game) => {
          const openMs = presaleOpenMs(game.date, membership);
          const presaleOpen = now >= openMs;
          const presaleDaysLeft = daysUntilKst(kstDateStr(openMs), now);

          return (
            <div
              key={game.date + game.doubleHeader}
              className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3"
            >
              {/* 경기 정보 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-text">
                    vs {game.opponent}
                  </span>
                  <span className="text-xs text-text-dim">
                    {game.date.slice(5).replace("-", "/")}({game.day}) {game.time}
                  </span>
                  <span className="rounded-full bg-surface2 px-2 py-0.5 text-[11px] font-medium text-text-dim">
                    {dDayLabel(daysUntilKst(game.date, now))}
                  </span>
                </div>
                {/* 예매 일정 */}
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  {presaleOpen ? (
                    <span className="rounded-md bg-success-light border border-success/30 px-2 py-0.5 text-xs font-medium text-success">
                      선예매 오픈됨
                    </span>
                  ) : (
                    <>
                      <span className="text-xs text-text-dim">
                        선예매: {formatKstDate(openMs)} 11:00
                      </span>
                      {presaleDaysLeft <= 3 && (
                        <span className="rounded-full bg-landers-red/10 px-2 py-0.5 text-[11px] font-semibold text-landers-red">
                          {dDayLabel(presaleDaysLeft)}
                        </span>
                      )}
                    </>
                  )}
                </div>
                {!presaleOpen && !game.cancelled && (
                  <button
                    onClick={() => downloadIcs(game, membership)}
                    className="mt-2 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-dim transition-colors hover:border-landers-red hover:text-landers-red"
                  >
                    캘린더에 추가
                  </button>
                )}
              </div>

              {/* 찜 해제 */}
              <button
                onClick={() => toggleBookmark(game.date)}
                className="flex-shrink-0 text-lg text-landers-gold hover:text-text-muted transition-colors"
                title="찜 해제"
              >
                ★
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
