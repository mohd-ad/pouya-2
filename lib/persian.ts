// Calendar arithmetic uses local noon so a change of UTC offset never adds or skips a day.
const persian = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-arabext", options);
const numberParts = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
export const dayLabel = persian({
  year: "numeric",
  month: "long",
  day: "numeric",
});
export const fullDay = persian({
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
});
export const monthLabel = persian({ year: "numeric", month: "long" });
const clock = persian({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export function date(value: string) {
  const d = new Date(value);
  return dayLabel.format(d) + "، ساعت " + clock.format(d);
}
export function parts(d: Date) {
  const values = numberParts.formatToParts(d);
  const number = (name: string) =>
    Number(values.find((p) => p.type === name)!.value);
  return { year: number("year"), month: number("month"), day: number("day") };
}
export function dayKey(d: Date) {
  return [d.getFullYear(), d.getMonth(), d.getDate()].join("/");
}
export function shift(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
}
export function first(d: Date) {
  return shift(d, 1 - parts(d).day);
}
export function moveMonth(d: Date, offset: number) {
  let start = first(d);
  for (let n = 0; n < Math.abs(offset); n++) {
    start = first(shift(start, offset < 0 ? -1 : 32));
  }
  return start;
}
export function monthDays(d: Date) {
  const start = first(d);
  const count = parts(shift(moveMonth(start, 1), -1)).day;
  return Array.from({ length: count }, (_, i) => shift(start, i));
}
export function withTime(d: Date, hour: number, minute: number) {
  const v = new Date(d);
  v.setHours(hour, minute, 0, 0);
  if (
    dayKey(d) !== dayKey(v) ||
    v.getHours() !== hour ||
    v.getMinutes() !== minute
  )
    return null;
  return v;
}
