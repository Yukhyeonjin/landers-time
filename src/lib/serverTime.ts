// HTTP Date 헤더는 초 단위라, 샘플 하나로는 "실제 서버 시각 - 기기 시각"의 가능한 범위만 알 수 있다
export type OffsetRange = { lower: number; upper: number };
export type OffsetEstimate = {
  samples: OffsetRange[];
  offset: number;
  // 화면의 ±오차 (ms)
  errorMs: number;
};

// 약 2분치. 오래된 샘플을 버려 기기 시계의 느린 흐름(drift)을 따라간다
const MAX_SAMPLES = 20;

/** sentAt: 요청 직전, receivedAt: 응답 직후의 기기 시각 */
export function toOffsetRange(serverMs: number, sentAt: number, receivedAt: number): OffsetRange {
  return { lower: serverMs - receivedAt, upper: serverMs + 1000 - sentAt };
}

/** 최근 샘플들의 교집합으로 offset을 추정한다. 교집합이 비면(기기 시계 변경 등) 최신 샘플로 다시 시작한다 */
export function addSample(prev: OffsetRange[], sample: OffsetRange): OffsetEstimate {
  let samples = [...prev, sample].slice(-MAX_SAMPLES);
  let lower = Math.max(...samples.map((s) => s.lower));
  let upper = Math.min(...samples.map((s) => s.upper));
  if (lower > upper) {
    samples = [sample];
    ({ lower, upper } = sample);
  }
  return {
    samples,
    offset: Math.round((lower + upper) / 2),
    errorMs: Math.ceil((upper - lower) / 2),
  };
}

export const ServerClock = {
  offset: 0,
  errorMs: 0,
  rttMs: 0,
  lastSyncAt: null as number | null,
  source: "local" as "ssg" | "local",
  samples: [] as OffsetRange[],

  async sync(): Promise<void> {
    try {
      const sentAt = Date.now();
      const res = await fetch("/api/server-time", { cache: "no-store" });
      const receivedAt = Date.now();
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.source !== "ssg" || typeof data.serverMs !== "number") {
        throw new Error("서버 시각 없음");
      }

      const est = addSample(this.samples, toOffsetRange(data.serverMs, sentAt, receivedAt));
      this.samples = est.samples;
      this.offset = est.offset;
      this.errorMs = est.errorMs;
      this.rttMs = receivedAt - sentAt;
      this.lastSyncAt = receivedAt;
      this.source = "ssg";
    } catch {
      this.source = "local";
    }
  },

  now(): number {
    return Date.now() + this.offset;
  },
};
