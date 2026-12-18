import { SEASON_YEAR } from "@/lib/teamMapping";
import ServerClockWidget from "@/components/ServerClock";
import TeamRank from "@/components/TeamRank";
import TicketBanner from "@/components/TicketBanner";
import ScheduleTable from "@/components/ScheduleTable";
import UpcomingGames from "@/components/UpcomingGames";
import TicketInfo from "@/components/TicketInfo";
import MyBookings from "@/components/MyBookings";
import WeatherWidget from "@/components/WeatherWidget";
import ThemeToggle from "@/components/ThemeToggle";
import InstallAppButton from "@/components/InstallAppButton";
import Mascot, { Bone } from "@/components/Mascot";
import TicketingGame from "@/components/TicketingGame";
import SeatGuide from "@/components/SeatGuide";
import PrepChecklist from "@/components/PrepChecklist";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "랜더스타임",
      alternateName: ["LandersTime", "SSG 랜더스 타임"],
      url: "https://landers-time.vercel.app",
      description:
        "SSG 랜더스 2027 경기 일정, 티켓 예매 서버 시각, 좌석 배치도, 멤버십 선예매 안내",
    },
    {
      "@type": "SportsTeam",
      name: "SSG 랜더스",
      alternateName: "SSG Landers",
      sport: "야구",
      memberOf: {
        "@type": "SportsOrganization",
        name: "KBO 리그",
      },
      location: {
        "@type": "StadiumOrArena",
        name: "인천 SSG 랜더스필드",
        address: {
          "@type": "PostalAddress",
          addressLocality: "인천광역시",
          addressRegion: "미추홀구",
          addressCountry: "KR",
        },
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "SSG 랜더스 티켓 예매는 어디서 하나요?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "ticket.ssg.com 또는 SSG 랜더스 앱에서 예매할 수 있습니다. 멤버십 등급에 따라 경기 5~7일 전 선예매가 가능합니다.",
          },
        },
        {
          "@type": "Question",
          name: "SSG 랜더스필드 좌석 시야는 어떻게 확인하나요?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "랜더스타임에서 공식 좌석 배치도를 확대해서 확인하고, 자리어때(myseatcheck.com)에서 구역별 실제 시야 사진 9,765장을 무료로 볼 수 있습니다.",
          },
        },
        {
          "@type": "Question",
          name: "SSG 랜더스 2026 멤버십 종류와 가격은?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "랜디(199,000원), 배티(99,000원), 푸리(50,000원), 일반(무료)이 있으며, 랜디·배티는 경기 7일 전, 푸리는 6일 전 선예매가 가능합니다.",
          },
        },
      ],
    },
  ],
};

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* SECTION 1: 히어로 헤더 */}
      <header className="relative mb-10 overflow-hidden break-keep rounded-3xl border border-border bg-surface px-6 pt-16 md:px-10 md:pt-10">
        <div className="absolute top-4 right-4 z-10 flex gap-2">
          <InstallAppButton />
          <ThemeToggle />
        </div>
        <div className="flex items-end justify-between gap-4">
          <div className="pb-8 md:pb-10">
            <p className="text-xs font-semibold tracking-widest text-text-muted">
              LANDERS TIME · 팬이 만든 비공식 예매 시계
            </p>
            <h1 className="mt-2 whitespace-nowrap font-display text-4xl sm:text-5xl md:text-7xl text-landers-red">
              랜더스타임
            </h1>
            <p className="mt-3 text-base md:text-lg font-semibold text-text">
              SSG 랜더스 예매할 때 보는 서버시간
            </p>
            <p className="mt-1 text-sm text-text-dim">
              ticket.ssg.com 서버 시각 · 경기 일정 · 직관 준비
            </p>
          </div>
          <div className="flex shrink-0 items-end self-end">
            <Bone className="-mr-1 w-11 -rotate-6 sm:w-12 md:w-20" />
            <Mascot className="animate-bob w-24 sm:w-28 md:w-40" />
          </div>
        </div>
        {/* 그라운드 라인 */}
        <div className="-mx-6 h-2 bg-landers-red md:-mx-10" />
      </header>


      {/* SECTION 2: 서버 시각 위젯 */}
      <section className="mb-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="section-title font-display text-2xl text-text">
            서버 시각
          </h2>
          <TicketingGame />
        </div>
        <ServerClockWidget />
      </section>

      {/* SECTION 2.1: 경기 일정 */}
      <section className="mb-10">
        <h2 className="mb-4 section-title font-display text-2xl text-text">
          {SEASON_YEAR} 경기 일정
        </h2>
        <MyBookings />
        <ScheduleTable />
      </section>

      {/* SECTION 2.3: 경기장 날씨 */}
      <section className="mb-10">
        <h2 className="mb-4 section-title font-display text-2xl text-text">
          문학경기장 날씨
        </h2>
        <WeatherWidget />
      </section>

      {/* SECTION 2.4: 팀 순위 */}
      <section className="mb-10">
        <h2 className="mb-4 section-title font-display text-2xl text-text">
          KBO 팀 순위
        </h2>
        <TeamRank />
      </section>

      {/* SECTION 2.5: 나의 멤버십 */}
      <section className="mb-10">
        <h2 className="mb-1 section-title font-display text-2xl text-text">
          나의 멤버십
        </h2>
        <p className="mb-4 text-xs text-text-muted">멤버십 선예매는 현재 앱에서만 가능합니다</p>
        <UpcomingGames />
      </section>

      {/* SECTION 3: 예매 빠른 이동 */}
      <section className="mb-10">
        <h2 className="mb-4 section-title font-display text-2xl text-text">
          예매 빠른 이동
        </h2>
        <TicketBanner />
      </section>


      {/* SECTION 5: 좌석 가이드 */}
      <section className="mb-10">
        <h2 className="mb-4 section-title font-display text-2xl text-text">
          좌석 가이드
        </h2>
        <SeatGuide />
      </section>

      {/* SECTION 6: 예매 안내 가이드 */}
      <section className="mb-10">
        <h2 className="mb-4 section-title font-display text-2xl text-text">
          예매 안내
        </h2>

        <TicketInfo />

        <PrepChecklist />
      </section>

      {/* 푸터 */}
      <footer className="border-t border-border py-8 text-center text-sm text-text-dim">
        <div className="mb-2 flex items-end justify-center gap-1">
          <Mascot className="w-14" />
          <Bone className="w-7" />
        </div>
        <p className="mb-4 font-semibold text-text">다음 경기에서 봐요!</p>
        <p className="mb-4">
          본 사이트는 SSG 랜더스 공식 사이트가 아닙니다.
          <br />
          정확한 예매 일정은 구단 공식 채널을 확인하세요.
        </p>
        <div className="mb-4 flex flex-wrap justify-center gap-4">
          <a
            href="https://www.ssglanders.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-landers-red transition-colors"
          >
            SSG 랜더스 공식
          </a>
          <span className="text-text-muted">|</span>
          <a
            href="https://ticket.ssg.com/ticket"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-landers-red transition-colors"
          >
            ticket.ssg.com
          </a>
          <span className="text-text-muted">|</span>
          <a
            href="https://www.koreabaseball.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-landers-red transition-colors"
          >
            KBO 공식
          </a>
        </div>
        <p className="text-text-muted">&copy; 2026 랜더스타임</p>
      </footer>
    </main>
  );
}
