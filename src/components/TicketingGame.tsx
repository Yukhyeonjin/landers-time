"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";

type Phase = "idle" | "queue" | "captcha" | "grid" | "done";
type Difficulty = 5 | 10;

function generateCaptcha(len = 5): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  let result = "";
  for (let i = 0; i < len; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

function drawCaptcha(canvas: HTMLCanvasElement, text: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  // 배경
  ctx.fillStyle = "#f0f0f0";
  ctx.fillRect(0, 0, w, h);

  // 노이즈 선
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = `rgba(${Math.random() * 150}, ${Math.random() * 150}, ${Math.random() * 150}, 0.5)`;
    ctx.lineWidth = 1 + Math.random();
    ctx.beginPath();
    ctx.moveTo(Math.random() * w, Math.random() * h);
    ctx.bezierCurveTo(
      Math.random() * w, Math.random() * h,
      Math.random() * w, Math.random() * h,
      Math.random() * w, Math.random() * h
    );
    ctx.stroke();
  }

  // 노이즈 점
  for (let i = 0; i < 50; i++) {
    ctx.fillStyle = `rgba(${Math.random() * 200}, ${Math.random() * 200}, ${Math.random() * 200}, 0.6)`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }

  // 글자
  const fontSize = 32;
  const spacing = w / (text.length + 1);
  for (let i = 0; i < text.length; i++) {
    ctx.save();
    const x = spacing * (i + 0.7);
    const y = h / 2 + (Math.random() - 0.5) * 10;
    const angle = (Math.random() - 0.5) * 0.4;
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.font = `bold ${fontSize + Math.floor(Math.random() * 6 - 3)}px monospace`;
    ctx.fillStyle = `rgb(${Math.floor(Math.random() * 80)}, ${Math.floor(Math.random() * 80)}, ${Math.floor(Math.random() * 80)})`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text[i], 0, 0);
    ctx.restore();
  }
}

function generateGrid(size: Difficulty): { numbers: number[]; highlighted: Set<number> } {
  const total = size * size;
  const numbers = Array.from({ length: total }, (_, i) => i + 1);
  // 셔플
  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }
  // 4개 랜덤 선택 (인덱스 기준)
  const indices: number[] = [];
  while (indices.length < 4) {
    const idx = Math.floor(Math.random() * total);
    if (!indices.includes(idx)) indices.push(idx);
  }
  return { numbers, highlighted: new Set(indices) };
}

function formatTime(ms: number): string {
  const sec = Math.floor(ms / 1000);
  const millis = ms % 1000;
  if (sec < 60) return `${sec}.${String(millis).padStart(3, "0")}초`;
  const min = Math.floor(sec / 60);
  const remSec = sec % 60;
  return `${min}분 ${remSec}.${String(millis).padStart(3, "0")}초`;
}

function speedTitle(ms: number, size: Difficulty): string {
  const t = size === 10 ? ms / 1.5 : ms;
  if (t < 4000) return "⚡ 광클의 신";
  if (t < 6000) return "🐆 치타 예매러";
  if (t < 9000) return "🐰 토끼 예매러";
  return "🐢 거북이 예매러";
}

/** 대기열 연출 — 기록 시간에는 포함하지 않음 */
function QueueScreen({ onDone }: { onDone: () => void }) {
  const [start] = useState(() => 800 + Math.floor(Math.random() * 3200));
  const [left, setLeft] = useState(start);

  useEffect(() => {
    const id = setInterval(() => {
      setLeft((n) => Math.max(0, n - Math.ceil(start / 25) - Math.floor(Math.random() * 40)));
    }, 120);
    return () => clearInterval(id);
  }, [start]);

  useEffect(() => {
    if (left === 0) {
      const t = setTimeout(onDone, 300);
      return () => clearTimeout(t);
    }
  }, [left, onDone]);

  return (
    <div className="space-y-3 text-center">
      <p className="text-sm font-semibold text-text">접속 대기 중입니다</p>
      <p className="font-mono text-3xl font-bold tabular-nums text-landers-red">
        {left.toLocaleString()}
        <span className="ml-1 text-sm font-normal text-text-dim">명 앞</span>
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-surface2">
        <div
          className="h-full rounded-full bg-landers-red transition-all"
          style={{ width: `${((start - left) / start) * 100}%` }}
        />
      </div>
      <p className="text-xs text-text-muted">새로고침하면 대기 순서가 뒤로 밀려요 🙅 (진짜로!)</p>
    </div>
  );
}

/** 타이머를 별도 컴포넌트로 분리 — 10ms 리렌더가 그리드에 전파되지 않도록 */
function LiveTimer({ startTime, running }: { startTime: number; running: boolean }) {
  const [elapsed, setElapsed] = useState(0);
  const ref = useRef(elapsed);
  ref.current = elapsed;

  useEffect(() => {
    if (!running || startTime === 0) return;
    const id = setInterval(() => setElapsed(Date.now() - startTime), 10);
    return () => clearInterval(id);
  }, [running, startTime]);

  return (
    <div className="mb-4 text-center">
      <span className="font-mono text-2xl font-bold text-landers-red tabular-nums">
        {formatTime(elapsed)}
      </span>
    </div>
  );
}

/** 그리드 셀을 memo로 감싸 불필요한 리렌더 방지 */
const GridCell = memo(function GridCell({
  num,
  idx,
  isHighlighted,
  isClicked,
  isWrong,
  small,
  onClick,
}: {
  num: number;
  idx: number;
  isHighlighted: boolean;
  isClicked: boolean;
  isWrong: boolean;
  small: boolean;
  onClick: (idx: number) => void;
}) {
  return (
    <button
      onClick={() => onClick(idx)}
      disabled={isClicked}
      className={`aspect-square rounded-md font-bold select-none touch-manipulation ${
        isClicked
          ? "bg-landers-red text-white scale-95"
          : isWrong
          ? "bg-landers-red-light text-landers-red animate-pulse"
          : isHighlighted
          ? "bg-landers-gold text-text ring-2 ring-landers-gold/50"
          : "bg-surface2 text-text-dim active:bg-border"
      } ${small ? "text-[10px]" : "text-sm"}`}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      {num}
    </button>
  );
});

export default function TicketingGame() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [difficulty, setDifficulty] = useState<Difficulty>(5);
  const [captchaText, setCaptchaText] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaError, setCaptchaError] = useState(false);
  const [grid, setGrid] = useState<{ numbers: number[]; highlighted: Set<number> }>({ numbers: [], highlighted: new Set() });
  const [clicked, setClicked] = useState<Set<number>>(new Set());
  const [wrongClick, setWrongClick] = useState<number | null>(null);
  const [startTime, setStartTime] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [finalTime, setFinalTime] = useState(0);
  const [bestRecord, setBestRecord] = useState<Record<Difficulty, number | null>>({ 5: null, 10: null });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 최고 기록 로드
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ticketingBest") || "{}");
      setBestRecord({
        5: saved["5"] ?? null,
        10: saved["10"] ?? null,
      });
    } catch { /* ignore */ }
  }, []);

  // 캡차 캔버스 그리기
  useEffect(() => {
    if (phase === "captcha" && canvasRef.current && captchaText) {
      drawCaptcha(canvasRef.current, captchaText);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [phase, captchaText]);

  const startGame = useCallback(() => {
    const text = generateCaptcha(5);
    setCaptchaText(text);
    setCaptchaInput("");
    setCaptchaError(false);
    setClicked(new Set());
    setWrongClick(null);
    setFinalTime(0);
    setTimerRunning(false);
    setPhase("queue");
  }, []);

  const enterCaptcha = useCallback(() => {
    setStartTime(Date.now());
    setTimerRunning(true);
    setPhase("captcha");
  }, []);

  const handleCaptchaSubmit = useCallback(() => {
    if (captchaInput.toUpperCase() === captchaText) {
      const g = generateGrid(difficulty);
      setGrid(g);
      setClicked(new Set());
      setWrongClick(null);
      setPhase("grid");
    } else {
      setCaptchaError(true);
      setCaptchaInput("");
      // 새 캡차 생성
      const text = generateCaptcha(5);
      setCaptchaText(text);
    }
  }, [captchaInput, captchaText, difficulty]);

  const handleGridClick = useCallback((idx: number) => {
    if (clicked.has(idx)) return;
    if (grid.highlighted.has(idx)) {
      const next = new Set(clicked);
      next.add(idx);
      setClicked(next);
      setWrongClick(null);
    } else {
      setWrongClick(idx);
      setTimeout(() => setWrongClick(null), 400);
    }
  }, [clicked, grid.highlighted]);

  const handleBook = useCallback(() => {
    const elapsed = Date.now() - startTime;
    setFinalTime(elapsed);
    setTimerRunning(false);
    setPhase("done");

    // 최고 기록 갱신
    const prev = bestRecord[difficulty];
    if (prev === null || elapsed < prev) {
      const next = { ...bestRecord, [difficulty]: elapsed };
      setBestRecord(next);
      localStorage.setItem("ticketingBest", JSON.stringify({ "5": next[5], "10": next[10] }));
    }
  }, [startTime, difficulty, bestRecord]);

  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) dialogRef.current?.showModal();
  }, [open]);

  const closeModal = useCallback(() => {
    setOpen(false);
    setPhase("idle");
    setTimerRunning(false);
  }, []);

  const allFound = clicked.size === 4;

  return (
    <>
      {/* 트리거 버튼 */}
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg bg-landers-gold/20 px-3 py-1.5 text-xs font-semibold text-landers-red hover:bg-landers-gold/40 transition-colors cursor-pointer"
      >
        🎮 티켓팅 연습
      </button>

      {/* 모달 */}
      {open && (
        // 네이티브 dialog: Escape 닫기·포커스 가두기·배경 inert를 브라우저가 처리
        <dialog
          ref={dialogRef}
          aria-labelledby="ticketing-title"
          onClose={closeModal}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-text shadow-2xl backdrop:bg-black/50"
        >
          <div className="relative p-6">
            {/* 헤더 */}
            <div className="flex items-center justify-between mb-4">
              <h3 id="ticketing-title" className="font-display text-xl text-text">🎮 티켓팅 연습</h3>
              <button
                onClick={closeModal}
                aria-label="닫기"
                className="-m-2 p-2 text-text-muted hover:text-text text-xl leading-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* 타이머 */}
            {(phase === "captcha" || phase === "grid") && (
              <LiveTimer startTime={startTime} running={timerRunning} />
            )}

            {/* IDLE: 시작 화면 */}
            {phase === "idle" && (
              <div className="text-center space-y-4">
                <p className="text-sm text-text-dim">
                  실제 티켓팅처럼 대기열 → 보안문자 입력 → 좌석 선택 → 예매를 최대한 빠르게!
                </p>

                {/* 난이도 선택 */}
                <div className="flex justify-center gap-3">
                  {([5, 10] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
                        difficulty === d
                          ? "bg-landers-red text-white shadow-sm"
                          : "bg-surface2 text-text-dim hover:text-text hover:bg-border"
                      }`}
                    >
                      {d}x{d} {d === 5 ? "(쉬움)" : "(어려움)"}
                    </button>
                  ))}
                </div>

                {/* 최고 기록 */}
                <div className="flex justify-center gap-4 text-xs text-text-dim">
                  <span>5x5 최고: {bestRecord[5] ? formatTime(bestRecord[5]) : "-"}</span>
                  <span>10x10 최고: {bestRecord[10] ? formatTime(bestRecord[10]) : "-"}</span>
                </div>

                <button
                  onClick={startGame}
                  className="rounded-xl bg-landers-red px-8 py-3 text-base font-bold text-white hover:bg-landers-gold hover:text-text transition-colors cursor-pointer"
                >
                  게임 시작
                </button>
              </div>
            )}

            {phase === "queue" && <QueueScreen onDone={enterCaptcha} />}

            {/* CAPTCHA: 보안 문자 */}
            {phase === "captcha" && (
              <div className="space-y-4">
                <div className="rounded-xl border border-border bg-white p-4">
                  <p className="text-sm font-semibold text-text mb-1">보안 인증</p>
                  <p className="text-xs text-text-dim mb-3">
                    부정예매를 방지하기 위해<br />
                    화면의 보안문자를 입력해 주세요.
                  </p>
                  <div className="flex items-center gap-2 mb-3">
                    <canvas
                      ref={canvasRef}
                      width={220}
                      height={60}
                      className="rounded border border-border"
                    />
                    <button
                      onClick={() => {
                        const text = generateCaptcha(5);
                        setCaptchaText(text);
                        setCaptchaInput("");
                        setCaptchaError(false);
                      }}
                      className="text-text-muted hover:text-text text-lg cursor-pointer"
                      title="새로고침"
                      aria-label="보안문자 새로고침"
                    >
                      🔄
                    </button>
                  </div>
                  <input
                    ref={inputRef}
                    type="text"
                    value={captchaInput}
                    onChange={(e) => {
                      setCaptchaInput(e.target.value.toUpperCase());
                      setCaptchaError(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCaptchaSubmit();
                    }}
                    placeholder="보안문자 입력"
                    aria-label="보안문자"
                    className={`w-full rounded-lg border px-3 py-2 text-sm text-black outline-none ${
                      captchaError ? "border-landers-red bg-white" : "border-border bg-white"
                    } focus:ring-2 focus:ring-landers-red/30`}
                    autoComplete="off"
                  />
                  {captchaError && (
                    <p className="mt-1 text-xs text-landers-red">보안문자가 일치하지 않습니다. 다시 입력해 주세요.</p>
                  )}
                </div>
                <button
                  onClick={handleCaptchaSubmit}
                  className="w-full rounded-xl bg-landers-red py-2.5 text-sm font-bold text-white hover:bg-landers-gold hover:text-text transition-colors cursor-pointer"
                >
                  확인
                </button>
              </div>
            )}

            {/* GRID: 좌석 선택 */}
            {phase === "grid" && (
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-text-dim mb-1">
                    강조된 <span className="font-bold text-landers-red">4개의 좌석</span>을 클릭하세요
                  </p>
                  <p className="text-xs text-text-muted">
                    선택: {clicked.size}/4
                  </p>
                </div>

                <div
                  className="mx-auto grid gap-1"
                  style={{
                    gridTemplateColumns: `repeat(${difficulty}, 1fr)`,
                    maxWidth: difficulty === 5 ? "280px" : "400px",
                  }}
                >
                  {grid.numbers.map((num, idx) => (
                    <GridCell
                      key={idx}
                      num={num}
                      idx={idx}
                      isHighlighted={grid.highlighted.has(idx)}
                      isClicked={clicked.has(idx)}
                      isWrong={wrongClick === idx}
                      small={difficulty === 10}
                      onClick={handleGridClick}
                    />
                  ))}
                </div>

                {/* 예매 버튼 */}
                <button
                  onClick={handleBook}
                  disabled={!allFound}
                  className={`w-full rounded-xl py-3 text-base font-bold transition-colors ${
                    allFound
                      ? "bg-landers-red text-white hover:bg-landers-gold hover:text-text cursor-pointer animate-pulse"
                      : "bg-border text-text-muted cursor-not-allowed"
                  }`}
                >
                  {allFound ? "예매하기 →" : "좌석을 모두 선택해주세요"}
                </button>
              </div>
            )}

            {/* DONE: 결과 */}
            {phase === "done" && (
              <div className="text-center space-y-4">
                <div className="rounded-2xl bg-landers-red-light border border-landers-red/20 p-6">
                  <p className="text-sm text-text-dim mb-1">예매 완료!</p>
                  <p className="font-mono text-3xl font-bold text-landers-red tabular-nums">
                    {formatTime(finalTime)}
                  </p>
                  <p className="mt-2 text-lg font-bold text-text">{speedTitle(finalTime, difficulty)}</p>
                  {bestRecord[difficulty] !== null && finalTime <= bestRecord[difficulty]! && (
                    <p className="mt-2 text-sm font-semibold text-landers-gold">🏆 새 기록!</p>
                  )}
                </div>

                <div className="text-xs text-text-dim">
                  {difficulty}x{difficulty} 최고 기록: {bestRecord[difficulty] ? formatTime(bestRecord[difficulty]!) : "-"}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={startGame}
                    className="flex-1 rounded-xl bg-landers-red py-2.5 text-sm font-bold text-white hover:bg-landers-gold hover:text-text transition-colors cursor-pointer"
                  >
                    다시 도전
                  </button>
                  <button
                    onClick={() => setPhase("idle")}
                    className="flex-1 rounded-xl bg-surface2 py-2.5 text-sm font-semibold text-text-dim hover:bg-border transition-colors cursor-pointer"
                  >
                    난이도 변경
                  </button>
                </div>
              </div>
            )}
          </div>
        </dialog>
      )}
    </>
  );
}
