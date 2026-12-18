"use client";

import { useEffect, useRef, useState } from "react";
import { Bone } from "@/components/Mascot";

// 안드로이드 Chrome이 주는 설치 이벤트 (표준 타입에 없음)
type InstallPromptEvent = Event & { prompt: () => Promise<void> };

export default function InstallAppButton() {
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setInstalled(
      window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true,
    );
    // iPadOS는 Mac으로 보고되므로 터치 여부로 구분
    setIsIOS(/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (open) dialogRef.current?.showModal();
  }, [open]);

  // 이미 앱으로 실행 중이면 안내할 필요 없음
  if (installed) return null;

  const close = () => setOpen(false);

  const ios = (
    <section key="ios" className="rounded-xl bg-surface2 p-4">
      <h4 className="font-bold text-text">아이폰 · 아이패드</h4>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-text-dim">
        <li><b className="text-text">Safari</b>로 이 페이지를 엽니다</li>
        <li>아래쪽 <b className="text-text">공유 버튼</b>(네모에 위쪽 화살표)을 누릅니다</li>
        <li>목록을 내려 <b className="text-text">홈 화면에 추가</b>를 누릅니다</li>
        <li>오른쪽 위 <b className="text-text">추가</b>를 누르면 끝!</li>
      </ol>
    </section>
  );

  const android = (
    <section key="android" className="rounded-xl bg-surface2 p-4">
      <h4 className="font-bold text-text">안드로이드</h4>
      {prompt ? (
        <button
          onClick={async () => {
            await prompt.prompt();
            setPrompt(null);
          }}
          className="mt-2 w-full rounded-lg bg-landers-red px-4 py-2.5 text-sm font-bold text-white hover:opacity-90"
        >
          바로 설치하기
        </button>
      ) : null}
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-text-dim">
        <li><b className="text-text">Chrome</b>으로 이 페이지를 엽니다</li>
        <li>오른쪽 위 <b className="text-text">메뉴(⋮)</b>를 누릅니다</li>
        <li><b className="text-text">앱 설치</b> 또는 <b className="text-text">홈 화면에 추가</b>를 누릅니다</li>
        <li><b className="text-text">설치</b>를 누르면 끝!</li>
      </ol>
    </section>
  );

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-text-dim transition-colors hover:border-border-strong hover:text-text"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="6" y="2" width="12" height="20" rx="2.5" />
          <path d="M11 18h2" />
        </svg>
        <span>앱으로 쓰기</span>
      </button>

      {open && (
        <dialog
          ref={dialogRef}
          aria-labelledby="install-title"
          onClose={close}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
          className="m-auto w-[calc(100%-2rem)] max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-text shadow-2xl backdrop:bg-black/50"
        >
          <div className="p-6">
            <div className="flex items-start justify-between">
              <h3 id="install-title" className="font-display text-xl text-text">앱으로 쓰기</h3>
              <button onClick={close} aria-label="닫기" className="-m-2 p-2 text-xl leading-none text-text-muted hover:text-text">
                ✕
              </button>
            </div>

            <div className="mt-3 flex items-end gap-3 break-keep">
              <Bone className="w-12 shrink-0 -rotate-6" />
              <p className="mb-6 rounded-2xl rounded-bl-none bg-landers-red px-4 py-3 text-sm font-semibold text-white">
                홈 화면에 꽂아두면 11시 예매 전에 주소 칠 필요 없이 바로 열려!
              </p>
            </div>

            <div className="mt-4 space-y-3">{isIOS ? [ios, android] : [android, ios]}</div>

            <p className="mt-4 text-xs text-text-muted">
              앱스토어 설치가 아니라 홈 화면 바로가기예요. 주소창 없이 전체 화면으로 열립니다.
            </p>
          </div>
        </dialog>
      )}
    </>
  );
}
