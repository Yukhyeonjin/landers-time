export type IcsEvent = { uid: string; startMs: number; title: string; description: string };

function escapeText(s: string): string {
  return s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
}

/** RFC 5545: 한 줄은 75바이트까지, 넘치면 CRLF + 공백으로 잇는다. 한글이 중간에 잘리지 않게 글자 단위로 센다 */
function fold(line: string): string {
  const encoder = new TextEncoder();
  let out = "";
  let bytes = 0;
  for (const ch of line) {
    const size = encoder.encode(ch).length;
    if (bytes + size > 75) {
      out += "\r\n ";
      bytes = 1;
    }
    out += ch;
    bytes += size;
  }
  return out;
}

/** 1784000000000 → "20260714T033320Z" */
function utcStamp(ms: number): string {
  return new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
}

/** 10분 전 알림이 있는 일정 하나짜리 .ics */
export function buildIcs(event: IcsEvent, nowMs: number): string {
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//LandersTime//Presale//KO",
      "BEGIN:VEVENT",
      `UID:${event.uid}`,
      `DTSTAMP:${utcStamp(nowMs)}`,
      `DTSTART:${utcStamp(event.startMs)}`,
      `SUMMARY:${escapeText(event.title)}`,
      `DESCRIPTION:${escapeText(event.description)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(event.title)}`,
      "TRIGGER:-PT10M",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n"
  );
}
