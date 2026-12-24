"use client";

import { useEffect, useState } from "react";
import { ServerClock } from "@/lib/serverTime";

/** 보정된 서버 시각 (초 단위). 초가 바뀔 때만 다시 렌더링하고, 마운트 전에는 null */
export function useServerNow(): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Math.floor(ServerClock.now() / 1000) * 1000);
    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, []);
  return now;
}
