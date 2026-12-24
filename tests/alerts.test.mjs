import test from "node:test";
import assert from "node:assert/strict";
import { alertPoints, dueAlerts, formatLeadTime } from "../src/lib/presale.ts";

const OPEN = Date.parse("2027-03-13T11:00:00+09:00");
const ALL = { fiveMin: true, oneMin: true, tenSec: true, leadMs: 0 };
const ids = (settings, prev, now) =>
  dueAlerts(alertPoints(OPEN, settings), OPEN + prev, OPEN + now).map((p) => p.id);

/** from~to를 step 간격으로 틱하며 울린 알림을 모은다 */
function run(settings, from, to, step) {
  const fired = [];
  for (let t = from; t < to; t += step) fired.push(...ids(settings, t, t + step));
  return fired;
}

const EVERY = ["5min", "1min", "t10", "t9", "t8", "t7", "t6", "t5", "t4", "t3", "t2", "t1", "zero"];

test("50ms 틱과 1초로 느려진 백그라운드 틱 모두 각 알림이 정확히 한 번 울린다", () => {
  assert.deepEqual(run(ALL, -400_000, 100_000, 50), EVERY);
  assert.deepEqual(run(ALL, -400_330, 100_000, 1000), EVERY);
});

test("1분에 한 번만 틱해도 5분·1분·오픈 알림을 놓치지 않는다", () => {
  assert.deepEqual(run({ ...ALL, tenSec: false }, -400_000, 200_000, 60_000), ["5min", "1min", "zero"]);
});

test("너무 늦은 알림은 울리지 않는다", () => {
  assert.deepEqual(ids(ALL, -600_000, 3_600_000), []); // 절전 후 1시간 뒤 복귀
  assert.deepEqual(ids(ALL, -600_000, -30_000), ["1min"]); // 5분 전 알림은 1분 전 알림이 대신함
  assert.deepEqual(ids(ALL, -200_000, -199_950), []); // 접속 시점에 이미 지난 알림
});

test("반응속도 보정만큼 오픈 알림을 앞당기고, 끈 알림은 울리지 않는다", () => {
  const s = { fiveMin: false, oneMin: false, tenSec: false, leadMs: 250 };
  assert.deepEqual(ids(s, -300, -251), []);
  assert.deepEqual(ids(s, -251, -250), ["zero"]);
  assert.deepEqual(run(s, -400_000, 100_000, 50), ["zero"]);
});

test("남은 시간 문구", () => {
  assert.equal(formatLeadTime(299_960), "5분");
  assert.equal(formatLeadTime(252_000), "4분 12초");
  assert.equal(formatLeadTime(300), "1초");
});
