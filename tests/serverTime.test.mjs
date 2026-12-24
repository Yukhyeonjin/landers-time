import test from "node:test";
import assert from "node:assert/strict";
import { addSample, toOffsetRange } from "../src/lib/serverTime.ts";

// 재현 가능한 난수
function rng(seed) {
  return () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
}

/** 실제 offset을 아는 가짜 측정: 서버는 요청~응답 사이 어느 순간의 초 단위 시각만 알려 준다 */
function fakeSample(sentAt, trueOffset, rand) {
  const rtt = 20 + rand() * 200;
  const generatedAt = sentAt + rand() * rtt + trueOffset;
  return toOffsetRange(Math.floor(generatedAt / 1000) * 1000, sentAt, Math.ceil(sentAt + rtt));
}

test("추정한 offset은 항상 표시한 ± 범위 안에 있고, 8회 측정 뒤 오차가 크게 줄어든다", () => {
  for (let seed = 1; seed <= 500; seed++) {
    const rand = rng(seed);
    const trueOffset = Math.round((rand() - 0.5) * 20_000);
    let t = 1_800_000_000_000 + Math.floor(rand() * 1000);
    let est = { samples: [] };
    for (let i = 0; i < 40; i++) {
      est = addSample(est.samples, fakeSample(t, trueOffset, rand));
      assert.ok(
        Math.abs(est.offset - trueOffset) <= est.errorMs,
        `seed ${seed} #${i}: 실제 ${trueOffset}, 추정 ${est.offset} ±${est.errorMs}`,
      );
      if (i === 7) assert.ok(est.errorMs <= 200, `seed ${seed}: ±${est.errorMs}`);
      t += i < 7 ? 1130 : 6000 + Math.floor(rand() * 1000);
    }
  }
});

test("교집합이 비면 최신 샘플로 초기화한다", () => {
  const old = addSample([], { lower: 0, upper: 1000 });
  const est = addSample(old.samples, { lower: 5000, upper: 6100 });
  assert.deepEqual(est, { samples: [{ lower: 5000, upper: 6100 }], offset: 5550, errorMs: 550 });
});
