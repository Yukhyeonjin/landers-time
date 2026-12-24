import test from "node:test";
import assert from "node:assert/strict";
import {
  daysUntilKst,
  formatCountdown,
  formatKstDate,
  kstDateStr,
  nextPresale,
  presaleOpenMs,
  presaleTitle,
} from "../src/lib/presale.ts";

const kst = (s) => Date.parse(`${s}+09:00`);

test("선예매는 경기일 7·6·5일 전 11:00 KST에 열린다", () => {
  assert.equal(presaleOpenMs("2027-03-20", "landi_batty"), kst("2027-03-13T11:00:00"));
  assert.equal(presaleOpenMs("2027-03-20", "poori"), kst("2027-03-14T11:00:00"));
  assert.equal(presaleOpenMs("2027-03-20", "general"), kst("2027-03-15T11:00:00"));
  // 월 경계
  assert.equal(presaleOpenMs("2027-04-02", "landi_batty"), kst("2027-03-26T11:00:00"));
});

test("랜디·배티 3/20 경기: 당일 00:30과 10:59:59는 오픈 전, 11:00:00은 오픈", () => {
  const isOpen = (at) => kst(at) >= presaleOpenMs("2027-03-20", "landi_batty");
  assert.equal(isOpen("2027-03-13T00:30:00"), false);
  assert.equal(isOpen("2027-03-13T10:59:59"), false);
  assert.equal(isOpen("2027-03-13T11:00:00"), true);
});

test("날짜 표시는 기기 시간대와 무관하게 KST", () => {
  assert.equal(kstDateStr(kst("2027-03-13T00:30:00")), "2027-03-13");
  assert.equal(formatKstDate(kst("2027-03-13T00:30:00")), "3/13(토)");
  assert.equal(daysUntilKst("2027-03-13", kst("2027-03-12T23:59:00")), 1);
  assert.equal(daysUntilKst("2027-03-13", kst("2027-03-13T00:00:00")), 0);
});

const game = (date, extra = {}) => ({ date, opponent: "롯데", home: true, cancelled: false, ended: false, ...extra });
const GAMES = [
  game("2027-03-20"),
  game("2027-03-21", { home: false }),
  game("2027-03-23", { cancelled: true }),
  game("2027-03-27"),
  game("2027-04-02"),
];
const pick = (bookmarks, at, membership = "landi_batty") =>
  nextPresale(GAMES, new Set(bookmarks), membership, kst(at))?.game.date ?? null;

test("찜한 홈경기의 가장 가까운 선예매를 고르고, 없으면 가장 가까운 홈경기를 쓴다", () => {
  const now = "2026-12-25T09:00:00";
  assert.equal(pick(["2027-04-02", "2027-03-27"], now), "2027-03-27");
  assert.equal(pick([], now), "2027-03-20");
  // 원정·취소 경기와 지난 시즌 찜은 무시
  assert.equal(pick(["2027-03-21", "2027-03-23", "2026-05-05"], now), "2027-03-20");
  // 등급이 바뀌면 이미 열린 경기가 다시 대상이 된다
  assert.equal(pick(["2027-03-20", "2027-03-27"], "2027-03-13T12:00:00"), "2027-03-27");
  assert.equal(pick(["2027-03-20", "2027-03-27"], "2027-03-13T12:00:00", "poori"), "2027-03-20");
});

test("오픈 직후 1분간 유지한 뒤 다음으로 넘어가고, 남은 선예매가 없으면 null", () => {
  assert.equal(pick([], "2027-03-13T11:00:59"), "2027-03-20");
  assert.equal(pick([], "2027-03-13T11:01:00"), "2027-03-27");
  assert.equal(pick(["2027-04-02"], "2027-03-26T11:01:00"), null);
});

test("카운트다운 표기", () => {
  const open = presaleOpenMs("2027-03-20", "landi_batty");
  assert.equal(presaleTitle(GAMES[0], "landi_batty"), "3/20(토) 롯데전 · 랜디·배티 선예매");
  assert.equal(formatCountdown(open, kst("2026-12-22T09:00:00")), "D-81");
  assert.equal(formatCountdown(open, open - 86_400_000), "D-1");
  assert.equal(formatCountdown(open, open - 86_399_000), "23:59:59");
  assert.equal(formatCountdown(open, open - 500), "00:00:01");
  assert.equal(formatCountdown(open, open), "오픈!");
});
