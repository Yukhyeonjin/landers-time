import test from "node:test";
import assert from "node:assert/strict";
import { buildIcs } from "../src/lib/ics.ts";
import { presaleEvent } from "../src/lib/presale.ts";

const GAME = { date: "2027-03-20", time: "14:00", opponent: "롯데", stadium: "SSG랜더스필드", doubleHeader: false };
const NOW = Date.parse("2026-12-25T00:00:00Z");
const unfold = (ics) => ics.replace(/\r\n /g, "");

test("선예매 일정: UTC 시작 시각, 제목, 10분 전 알림", () => {
  const lines = unfold(buildIcs(presaleEvent(GAME, "landi_batty"), NOW)).split("\r\n");
  assert.ok(lines.includes("DTSTART:20270313T020000Z")); // 11:00 KST
  assert.ok(lines.includes("DTSTAMP:20261225T000000Z"));
  assert.ok(lines.includes("SUMMARY:[선예매] SSG vs 롯데 3/20"));
  assert.ok(lines.includes("TRIGGER:-PT10M"));
  const desc = lines.find((l) => l.startsWith("DESCRIPTION:경기"));
  assert.match(desc, /3\/20\(토\) 14:00 SSG vs 롯데\\, SSG랜더스필드\\n랜디·배티 선예매 오픈: 3\/13\(토\) 11:00\\n/);
});

test("UID는 경기·등급별로 고정", () => {
  const uid = (game, m) => presaleEvent(game, m).uid;
  assert.equal(uid(GAME, "poori"), uid({ ...GAME, time: "17:00" }, "poori"));
  const all = [uid(GAME, "poori"), uid(GAME, "general"), uid({ ...GAME, date: "2027-03-21" }, "poori"), uid({ ...GAME, doubleHeader: true }, "poori")];
  assert.equal(new Set(all).size, 4);
});

test("특수문자 이스케이프, CRLF, 75바이트 줄바꿈", () => {
  const text = "a\\b;c,d\n" + "가나다🎫".repeat(30);
  const ics = buildIcs({ uid: "x", startMs: NOW, title: "t", description: text }, NOW);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.doesNotMatch(ics, /[^\r]\n|\r[^\n]/);
  for (const line of ics.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(unfold(ics).includes("DESCRIPTION:a\\\\b\\;c\\,d\\n" + "가나다🎫".repeat(30)));
});
