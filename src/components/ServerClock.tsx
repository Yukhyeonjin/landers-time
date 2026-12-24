"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ServerClock as Clock } from "@/lib/serverTime";
import {
  alertPoints,
  dueAlerts,
  formatCountdown,
  formatLeadTime,
  getMembership,
  nextPresale,
  presaleTitle,
  toKst,
  type AlarmSettings,
  type AlertPoint,
} from "@/lib/presale";
import { useBookingPrefs } from "@/lib/useBookingPrefs";
import { useSchedule } from "@/lib/useSchedule";
import { useServerNow } from "@/lib/useServerNow";
import { isIOS, isStandalone } from "@/lib/platform";
import ReactionTest, { reactionTitle } from "@/components/ReactionTest";

const SETTINGS_KEY = "landers-alarm-settings";
// 접속 직후: 초 경계를 조금씩 비껴 재면 오차 범위가 빨리 좁혀진다
const BURST_COUNT = 8;
const BURST_INTERVAL_MS = 1130;

const DEFAULT_SETTINGS: AlarmSettings = {
  fiveMin: true,
  oneMin: true,
  tenSec: false,
  leadMs: 0,
};

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

type Target = { openMs: number; title: string };

function drawPip(canvas: HTMLCanvasElement, nowMs: number, target: Target | null) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { time, ms } = formatTime(nowMs);
  const left = target ? target.openMs - nowMs : Infinity;
  // 선예매가 없으면 시계만 세로 가운데에 둔다
  const clockY = target ? 58 : 105;

  ctx.fillStyle = left <= 10_000 ? "#CE0E2D" : "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = "middle";
  ctx.textAlign = "start";
  ctx.font = "600 64px ui-monospace, monospace";
  const x = (canvas.width - ctx.measureText(`${time}.${ms}`).width) / 2;
  ctx.fillStyle = "#fff";
  ctx.fillText(time, x, clockY);
  ctx.fillStyle = left <= 10_000 ? "#F0C040" : "#CE0E2D";
  ctx.fillText(`.${ms}`, x + ctx.measureText(time).width, clockY);

  ctx.textAlign = "center";
  ctx.font = "500 18px sans-serif";
  ctx.fillStyle = left <= 10_000 ? "#fff" : "#999";
  ctx.fillText("ticket.ssg.com 서버 시각 · 랜더스타임", canvas.width / 2, clockY + 48);
  if (!target) return;

  ctx.font = "600 22px sans-serif";
  ctx.fillStyle = "#fff";
  ctx.fillText(target.title + (left > 0 ? "까지" : ""), canvas.width / 2, 152, canvas.width - 24);
  ctx.font = "700 56px ui-monospace, monospace";
  ctx.fillText(formatCountdown(target.openMs, nowMs), canvas.width / 2, 200);
}

function canPip(): boolean {
  return !!document.pictureInPictureEnabled && "captureStream" in HTMLCanvasElement.prototype;
}

function pipFailureMessage(errorName: string): string {
  if (isIOS() && isStandalone()) {
    return "홈 화면 앱에서는 시계를 띄울 수 없습니다. Safari에서 열어 주세요.";
  }
  switch (errorName) {
    case "NotSupportedError":
      return "이 브라우저는 시계 띄우기(PiP)를 지원하지 않습니다. 최신 Chrome·Edge·Safari에서 열어 주세요.";
    case "NotAllowedError":
      return "브라우저가 시계 띄우기를 막았습니다. 사이트 설정에서 PIP 모드를 허용한 뒤 다시 눌러 주세요.";
    case "InvalidStateError":
      return "시계 화면을 준비하는 중입니다. 잠시 뒤 다시 눌러 주세요.";
    default:
      return `시계를 띄우지 못했습니다 (${errorName || "알 수 없는 오류"}). 다시 눌러 주세요.`;
  }
}

function formatTime(ms: number) {
  const iso = toKst(ms).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 19), ms: iso.slice(20, 23) };
}

export default function ServerClockWidget() {
  const [time, setTime] = useState<number | null>(null);
  const [synced, setSynced] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [source, setSource] = useState<"ssg" | "local">("local");
  const [lastSync, setLastSync] = useState<number | null>(null);
  const [rtt, setRtt] = useState<number>(0);
  const [errorMs, setErrorMs] = useState<number>(0);

  const [settings, setSettings] = useState<AlarmSettings>(DEFAULT_SETTINGS);
  const [showSettings, setShowSettings] = useState(false);
  const [activeAlert, setActiveAlert] = useState<string | null>(null);
  const [notifGranted, setNotifGranted] = useState<boolean>(false);
  const [soundReady, setSoundReady] = useState(false);
  const [pipNotice, setPipNotice] = useState<string | null>(null);

  const now = useServerNow();
  const { games, loading: scheduleLoading, error: scheduleError } = useSchedule();
  const { bookmarks, membership } = useBookingPrefs();
  const next = now === null ? null : nextPresale(games, bookmarks, membership, now);
  const target: Target | null = next && { openMs: next.openMs, title: presaleTitle(next.game, membership) };
  const remaining = target && time !== null ? target.openMs - time : Infinity;

  const triggeredRef = useRef<Set<string>>(new Set());
  const prevTickRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const settingsBoxRef = useRef<HTMLDivElement | null>(null);
  const alertTimerRef = useRef<number | null>(null);
  const pipVideoRef = useRef<HTMLVideoElement | null>(null);
  const pipCanvasRef = useRef<HTMLCanvasElement | null>(null);
  // 틱 타이머를 다시 만들지 않고 최신 값을 읽기 위한 ref
  const latestRef = useRef({ target, settings, synced });
  useEffect(() => {
    latestRef.current = { target, settings, synced };
  });

  // PiP용 영상을 미리 재생해 둔다. 클릭한 뒤에 준비하면 브라우저가 사용자 동작으로 인정하지 않을 수 있다
  useEffect(() => {
    const video = pipVideoRef.current;
    if (!video || !canPip()) return;
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 240;
    drawPip(canvas, Clock.now(), latestRef.current.target);
    pipCanvasRef.current = canvas;
    const stream = canvas.captureStream();
    video.muted = true;
    video.srcObject = stream;
    // 자동 재생이 막히면 버튼을 누를 때 다시 재생한다
    const play = () => void video.play().catch(() => {});
    play();
    // PiP 창을 닫으면 영상이 멈추므로 다음 클릭을 위해 다시 재생
    video.addEventListener("leavepictureinpicture", play);
    return () => {
      video.removeEventListener("leavepictureinpicture", play);
      stream.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
      pipCanvasRef.current = null;
    };
  }, []);

  const togglePip = () => {
    if (document.pictureInPictureElement) {
      document
        .exitPictureInPicture()
        .catch(() => setPipNotice("띄운 시계를 닫지 못했습니다. 시계 창의 닫기 버튼을 눌러 주세요."));
      return;
    }
    const video = pipVideoRef.current;
    if (!video || !canPip()) {
      setPipNotice(pipFailureMessage("NotSupportedError"));
      return;
    }
    // 여기서 await하면 사용자 클릭 권한이 사라져 거부될 수 있다
    if (video.paused) video.play().catch(() => {});
    video.requestPictureInPicture().then(
      () => setPipNotice(null),
      (e: unknown) => setPipNotice(pipFailureMessage(e instanceof Error ? e.name : "")),
    );
  };

  // load settings
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AlarmSettings>;
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      }
    } catch {
      /* noop */
    }
    if ("Notification" in window) {
      setNotifGranted(Notification.permission === "granted");
    }
    // 등록에 실패해도 notify()가 new Notification()으로 대신한다
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
  }, []);

  // persist settings
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* noop */
    }
  }, [settings]);

  // close settings popover on outside click
  useEffect(() => {
    if (!showSettings) return;
    const onClick = (e: MouseEvent) => {
      if (
        settingsBoxRef.current &&
        !settingsBoxRef.current.contains(e.target as Node)
      ) {
        setShowSettings(false);
      }
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, [showSettings]);

  // 브라우저는 사용자 동작이 있어야 소리를 허용한다. 전화 등으로 다시 멈출 수 있어 리스너는 계속 둔다
  useEffect(() => {
    const unlock = () => {
      if (!audioCtxRef.current) {
        const Ctor =
          window.AudioContext || (window as WebkitWindow).webkitAudioContext;
        if (!Ctor) return;
        const ctx = new Ctor();
        audioCtxRef.current = ctx;
        const update = () => setSoundReady(ctx.state === "running");
        ctx.onstatechange = update;
        update();
      }
      if (audioCtxRef.current.state !== "running") {
        audioCtxRef.current.resume().catch(() => {});
      }
    };
    const events = ["click", "touchend", "keydown"];
    events.forEach((e) => window.addEventListener(e, unlock, true));
    return () => {
      events.forEach((e) => window.removeEventListener(e, unlock, true));
      audioCtxRef.current?.close().catch(() => {});
      audioCtxRef.current = null;
    };
  }, []);

  const beep = useCallback(
    (freq: number, duration: number, volume = 0.3) => {
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        osc.type = "sine";
        gain.gain.setValueAtTime(volume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          ctx.currentTime + duration,
        );
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        /* noop */
      }
    },
    [],
  );

  // 안드로이드 Chrome은 new Notification()을 막으므로 서비스 워커로 띄운다
  const notify = useCallback(async (title: string, body: string, tag: string) => {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg?.active) await reg.showNotification(title, { body, tag, icon: "/icon-192.png" });
      else new Notification(title, { body, tag });
    } catch {
      /* 화면 배너와 소리는 따로 울린다 */
    }
  }, []);

  const flashAlert = useCallback((label: string) => {
    setActiveAlert(label);
    if (alertTimerRef.current) window.clearTimeout(alertTimerRef.current);
    alertTimerRef.current = window.setTimeout(
      () => setActiveAlert(null),
      4000,
    );
  }, []);

  const fireAlert = useCallback(
    (point: AlertPoint, { openMs, title }: Target, nowMs: number) => {
      // 서버 시각 보정으로 시각이 뒤로 갔다 와도 한 번만 울린다
      const key = `${openMs}:${point.id}`;
      if (triggeredRef.current.has(key)) return;
      triggeredRef.current.add(key);

      if (point.id === "zero") {
        [0, 600, 1200].forEach((d) => window.setTimeout(() => beep(1400, 0.5, 0.55), d));
        notify("🎫 선예매 오픈!", `${title}가 시작되었습니다.`, key);
        flashAlert("🎫 선예매 오픈!");
      } else if (point.id === "5min" || point.id === "1min") {
        const freq = point.id === "5min" ? 700 : 900;
        [0, 350].forEach((d) => window.setTimeout(() => beep(freq, 0.25, 0.45), d));
        // 백그라운드에서 늦게 울렸을 수 있으니 실제 남은 시간을 알린다
        const lead = formatLeadTime(openMs - nowMs);
        notify(`⏰ 선예매 ${lead} 전`, `${title} ${lead} 전입니다.`, key);
        flashAlert(`선예매 오픈 ${lead} 전`);
      } else {
        beep(point.id === "t1" ? 1100 : 800, 0.08, 0.3);
      }
    },
    [beep, notify, flashAlert],
  );

  const requestNotification = useCallback(async () => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "default") {
      const result = await Notification.requestPermission();
      setNotifGranted(result === "granted");
    } else {
      setNotifGranted(Notification.permission === "granted");
    }
  }, []);

  const toggleSetting = (key: keyof AlarmSettings) => {
    requestNotification();
    setSettings((s) => ({ ...s, [key]: !s[key] }));
  };

  const doSync = useCallback(async () => {
    await Clock.sync();
    setSource(Clock.source);
    setRtt(Clock.rttMs);
    setErrorMs(Clock.errorMs);
    setLastSync(Clock.lastSyncAt);
    setSynced(true);
  }, []);

  const manualSync = async () => {
    setSyncing(true);
    await doSync();
    setSyncing(false);
  };

  useEffect(() => {
    let count = 0;
    let timer: number;
    const loop = () => {
      count++;
      // 일정한 주기로 재면 늘 같은 초 지점만 재게 되므로 간격을 흔든다
      timer = window.setTimeout(
        loop,
        count < BURST_COUNT ? BURST_INTERVAL_MS : 6000 + Math.random() * 1000,
      );
      doSync();
    };
    loop();
    return () => window.clearTimeout(timer);
  }, [doSync]);

  useEffect(() => {
    let lastDrawnSec = 0;
    const tick = () => {
      const nowMs = Clock.now();
      const { target, settings, synced } = latestRef.current;
      if (!document.hidden) setTime(nowMs);

      const canvas = pipCanvasRef.current;
      const sec = Math.floor(nowMs / 1000);
      // 띄우지 않았을 때는 영상이 끊기지 않을 만큼(1초에 한 번)만 그린다
      if (canvas && (document.pictureInPictureElement || sec !== lastDrawnSec)) {
        lastDrawnSec = sec;
        drawPip(canvas, nowMs, target);
      }

      if (!synced) return;
      const prev = prevTickRef.current;
      prevTickRef.current = nowMs;
      if (prev === null || !target) return;
      dueAlerts(alertPoints(target.openMs, settings), prev, nowMs).forEach((p) =>
        fireAlert(p, target, nowMs),
      );
    };
    const id = setInterval(tick, 50);

    // 숨은 탭의 타이머는 최대 1분에 한 번으로 느려진다. 워커 타이머는 느려지지 않아 알림과 PiP가 제때 갱신된다
    let worker: Worker | null = null;
    try {
      const url = URL.createObjectURL(new Blob(["setInterval(() => postMessage(0), 50)"]));
      worker = new Worker(url);
      URL.revokeObjectURL(url);
      worker.onmessage = () => {
        if (document.hidden) tick();
      };
    } catch {
      /* 워커를 못 쓰면 느려진 타이머로 동작 */
    }

    return () => {
      clearInterval(id);
      worker?.terminate();
    };
  }, [fireAlert]);

  const timeSinceSync = () => {
    if (!lastSync) return "—";
    const diff = Math.floor((Date.now() - lastSync) / 1000);
    if (diff < 5) return "방금 전";
    if (diff < 60) return `${diff}초 전`;
    return `${Math.floor(diff / 60)}분 전`;
  };

  const isLocal = source === "local";
  const isFinal10 = remaining > 0 && remaining <= 10_000;
  const isFinal60 = remaining > 0 && remaining <= 60_000;
  const isReached = remaining <= 0;

  const countdownColor = isFinal10 || isReached
    ? "text-landers-red"
    : isFinal60
    ? "text-landers-gold"
    : "text-text";

  return (
    <div
      className={`relative rounded-2xl border p-6 transition-all ${
        isLocal && synced
          ? "border-landers-gold bg-landers-gold-light"
          : isFinal10 || isReached
          ? "border-landers-red bg-surface"
          : "border-border bg-surface"
      }`}
    >
      {/* 오픈 순간 이스터에그 */}
      {synced && isReached && remaining > -4000 && (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => (
            <span
              key={i}
              className="animate-confetti absolute top-0 text-2xl"
              style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 0.12}s` }}
            >
              {["⚾", "🎉", "🎫", "❤️"][i % 4]}
            </span>
          ))}
        </div>
      )}

      {/* 알림 플래시 배너 */}
      {activeAlert && (
        <div className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 animate-fade-in-down rounded-full bg-landers-red px-4 py-1.5 text-xs font-semibold text-white shadow-lg">
          🔔 {activeAlert}
        </div>
      )}

      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 basis-full items-center gap-2 sm:flex-1 sm:basis-0">
          <span
            className={`inline-block h-3 w-3 shrink-0 rounded-full ${
              isLocal && synced ? "bg-landers-red" : "bg-success"
            }`}
          />
          <span className="truncate text-sm text-text-dim">
            {isLocal && synced
              ? "로컬 시간 — 서버 동기화 실패"
              : "ticket.ssg.com 서버 시각"}
          </span>
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          <div className="relative" ref={settingsBoxRef}>
            <button
              onClick={() => setShowSettings((v) => !v)}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                settings.fiveMin || settings.oneMin || settings.tenSec
                  ? "border-landers-red text-landers-red"
                  : "border-border text-text-dim hover:border-landers-red hover:text-landers-red"
              }`}
              title="알림 설정"
            >
              🔔 알림
            </button>
            {showSettings && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm sm:hidden"
                  aria-hidden="true"
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    setShowSettings(false);
                  }}
                />
                <div className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-surface p-5 shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72 sm:max-w-none sm:translate-x-0 sm:translate-y-0 sm:p-4">
                <h4 className="mb-2 text-sm font-semibold text-text">
                  선예매 알림 설정
                </h4>
                <p className="mb-3 text-xs text-text-muted">
                  찜한 홈경기의 {getMembership(membership).label} 선예매 오픈 기준 (찜한 경기가 없으면 가장 가까운 홈경기)
                </p>
                <div className="space-y-2.5">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-text">
                    <input
                      type="checkbox"
                      checked={settings.fiveMin}
                      onChange={() => toggleSetting("fiveMin")}
                      className="h-4 w-4 accent-landers-red"
                    />
                    5분 전 알림
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-text">
                    <input
                      type="checkbox"
                      checked={settings.oneMin}
                      onChange={() => toggleSetting("oneMin")}
                      className="h-4 w-4 accent-landers-red"
                    />
                    1분 전 알림
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-text">
                    <input
                      type="checkbox"
                      checked={settings.tenSec}
                      onChange={() => toggleSetting("tenSec")}
                      className="h-4 w-4 accent-landers-red"
                    />
                    10초 카운트다운 비프음
                  </label>
                </div>
                <div className="mt-3 border-t border-border pt-3">
                  <p className="mb-1.5 text-xs font-semibold text-text">
                    ⚡ 반응속도 보정{" "}
                    <span className="font-normal text-text-muted">
                      {settings.leadMs > 0
                        ? `— 오픈 알림 ${settings.leadMs}ms 일찍 (${reactionTitle(settings.leadMs)})`
                        : "— 꺼짐"}
                    </span>
                  </p>
                  <ReactionTest
                    onResult={(ms) => setSettings((s) => ({ ...s, leadMs: ms }))}
                  />
                  {settings.leadMs > 0 && (
                    <button
                      onClick={() => setSettings((s) => ({ ...s, leadMs: 0 }))}
                      className="mt-1 text-[11px] text-text-muted underline"
                    >
                      보정 끄기
                    </button>
                  )}
                </div>
                <div className="mt-3 border-t border-border pt-3">
                  <button
                    onClick={() => {
                      requestNotification();
                      beep(900, 0.15, 0.35);
                    }}
                    className="w-full rounded-lg border border-border px-3 py-1.5 text-xs text-text-dim transition-all hover:border-landers-red hover:text-landers-red"
                  >
                    🔊 테스트 비프 / 알림 권한 활성화
                  </button>
                  <p className="mt-2 text-[11px] text-text-muted">
                    {notifGranted
                      ? "✅ 브라우저 알림 권한 허용됨"
                      : "⚠️ 브라우저 알림이 꺼져 있습니다 — 테스트 버튼 클릭 시 권한 요청"}
                  </p>
                </div>
              </div>
              </>
            )}
          </div>
          <button
            onClick={togglePip}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-dim transition-all hover:border-landers-red hover:text-landers-red"
            title="다른 창 위에 서버 시계와 카운트다운 띄우기"
          >
            📌 띄우기
          </button>
          <button
            onClick={manualSync}
            disabled={syncing}
            aria-label="수동 동기화"
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-dim transition-all hover:border-landers-red hover:text-landers-red disabled:opacity-50"
          >
            <svg
              className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <span className="hidden sm:inline">
              {syncing ? "동기화 중..." : "수동 동기화"}
            </span>
          </button>
        </div>
      </div>

      {/* PiP로 띄울 영상. display:none이면 재생되지 않는 브라우저가 있어 투명하게만 숨긴다 */}
      <video
        ref={pipVideoRef}
        muted
        playsInline
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none absolute bottom-0 left-0 h-px w-px opacity-0"
      />
      {pipNotice && (
        <p role="status" className="mb-4 rounded-lg bg-surface2 px-3 py-2 text-xs text-text-dim">
          {pipNotice}
        </p>
      )}

      {/* Clock Display */}
      {!synced || time === null ? (
        <div className="space-y-3">
          <div className="h-6 w-32 animate-pulse rounded bg-surface2" />
          <div className="h-12 w-64 animate-pulse rounded bg-surface2" />
          <div className="h-4 w-48 animate-pulse rounded bg-surface2" />
        </div>
      ) : (
        <>
          <div className="font-mono text-lg text-text-dim mb-1">
            {formatTime(time).date}
          </div>
          <div className="font-mono text-[clamp(1.75rem,10vw,2.25rem)] sm:text-5xl md:text-6xl font-semibold tracking-tight text-text whitespace-nowrap">
            {formatTime(time).time}
            <span className="text-landers-red min-w-[4ch] inline-block">
              .{formatTime(time).ms}
            </span>
          </div>

          {/* Info */}
          <div className="mt-5 space-y-1.5 text-sm text-text-dim">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <p>
                마지막 동기화:{" "}
                <span className="text-text">{timeSinceSync()}</span>
              </p>
              {!isLocal && rtt > 0 && (
                <div className="flex items-center gap-1.5 rounded-full border border-border bg-surface2 px-2.5 py-1">
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${
                      rtt <= 100
                        ? "bg-success"
                        : rtt <= 300
                        ? "bg-warning"
                        : "bg-landers-red"
                    }`}
                  />
                  <span className="text-xs font-mono text-text-dim">
                    {rtt}ms
                  </span>
                  <span className="text-[10px] text-text-muted">
                    (±{errorMs}ms 오차)
                  </span>
                </div>
              )}
            </div>
            <p className="text-xs text-text-muted">
              ※ 6~7초마다 자동 재동기화 — 최근 응답을 겹쳐 오차 범위를 좁힙니다
            </p>
          </div>
        </>
      )}

      {/* 선예매 카운트다운 */}
      {synced && !target && (
        <div className="mt-5 rounded-xl border border-border bg-surface2 p-4 text-sm text-text-dim">
          {scheduleLoading
            ? "경기 일정 불러오는 중…"
            : scheduleError
            ? "경기 일정을 불러오지 못해 선예매 시각을 표시할 수 없습니다"
            : "예정된 선예매가 없습니다"}
        </div>
      )}
      {synced && target && time !== null && (
        <div
          className={`mt-5 rounded-xl border p-4 transition-all ${
            isReached
              ? "border-landers-red bg-landers-red/10"
              : isFinal10
              ? "border-landers-red bg-landers-red/5"
              : isFinal60
              ? "border-landers-gold bg-landers-gold-light"
              : "border-border bg-surface2"
          }`}
        >
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-text-dim">
              🎫 {target.title}
              {isReached ? "" : "까지"}
            </span>
            <div className="flex shrink-0 flex-wrap gap-1">
              {settings.fiveMin && (
                <span className="rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] text-text-muted">
                  5분
                </span>
              )}
              {settings.oneMin && (
                <span className="rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] text-text-muted">
                  1분
                </span>
              )}
              {settings.tenSec && (
                <span className="rounded-full border border-landers-red bg-surface px-2 py-0.5 text-[10px] text-landers-red">
                  10초 ⏱
                </span>
              )}
            </div>
          </div>
          <div
            className={`whitespace-nowrap font-countdown text-3xl font-bold tabular-nums tracking-wider sm:text-4xl ${countdownColor}`}
          >
            {formatCountdown(target.openMs, time)}
          </div>
        </div>
      )}

      {synced && (
        <p className="mt-3 text-xs text-text-muted">
          {soundReady ? "🔊 알림 소리 켜짐" : "🔇 화면을 한 번 눌러야 소리가 납니다"}
        </p>
      )}
    </div>
  );
}
