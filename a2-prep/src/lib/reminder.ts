/** A calendar file with one short entry every day until the day before the exam. The phone's own calendar rings:
    no app, no account and no server needed. Times without a zone mean the local time of the phone. */
export function reminderFile(time: string, today: Date, examDate: string, site: string): string {
  const two = (n: number) => String(n).padStart(2, "0");
  const day = (d: Date) => `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}`;
  const [y, m, d] = examDate.split("-").map(Number);
  const last = new Date(y, m - 1, d - 1);
  const until = last >= new Date(today.getFullYear(), today.getMonth(), today.getDate()) ? `;UNTIL=${day(last)}T235959` : "";
  const start = `${day(today)}T${time.replace(":", "")}00`;
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//German Prep Nepal//Reminder//EN", "BEGIN:VEVENT",
    "UID:daily-practice@a2-prep", `DTSTAMP:${today.toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${start}`, "DURATION:PT15M",
    `RRULE:FREQ=DAILY${until}`, "SUMMARY:Deutsch lernen", `URL:${site}`, "DESCRIPTION:Your German words are waiting", "TRANSP:TRANSPARENT",
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0M", "DESCRIPTION:Deutsch lernen", "END:VALARM", "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}
