import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parts,
  first,
  moveMonth,
  monthDays,
  dayKey,
  dayLabel,
  date,
  withTime,
  shift,
} from "../lib/persian.ts";

test("نوروز، اسفند کبیسه و اسفند عادی در تقویم شمسی", () => {
  const last = new Date(2025, 2, 20, 12);
  assert.deepEqual(parts(last), { year: 1403, month: 12, day: 30 });
  assert.equal(monthDays(last).length, 30);
  assert.equal(dayLabel.format(moveMonth(last, 1)), "۱ فروردین ۱۴۰۴");
  assert.equal(dayLabel.format(moveMonth(last, -11)), "۱ فروردین ۱۴۰۳");
  const normal = moveMonth(last, 12);
  assert.equal(monthDays(normal).length, 29);
  assert.equal(dayLabel.format(moveMonth(normal, 1)), "۱ فروردین ۱۴۰۵");
  assert.equal(dayKey(first(last)), dayKey(moveMonth(normal, -12)));
});
test("پیوستگی و طول ماه‌ها در پنج سال شمسی", () => {
  let start = new Date(2024, 2, 20, 12);
  for (let i = 0; i < 60; i++) {
    const ds = monthDays(start);
    const month = (i % 12) + 1;
    assert.equal(parts(ds[0]).month, month);
    assert.equal(parts(ds[0]).day, 1);
    if (month === 12) assert.ok([29, 30].includes(ds.length));
    else assert.equal(ds.length, month <= 6 ? 31 : 30);
    assert.equal(parts(ds.at(-1)).day, ds.length);
    const next = moveMonth(start, 1);
    assert.equal(dayKey(shift(ds.at(-1), 1)), dayKey(next));
    start = next;
  }
});
test("ثبت و نمایش تاریخ محلی با ارقام فارسی و ساعت ۲۴ ساعته", () => {
  const d = new Date(2027, 0, 21, 12);
  for (const [h, m, label] of [
    [0, 0, "۰۰:۰۰"],
    [16, 30, "۱۶:۳۰"],
    [23, 59, "۲۳:۵۹"],
  ]) {
    const iso = withTime(d, h, m).toISOString();
    assert.equal(date(iso), "۱ بهمن ۱۴۰۵، ساعت " + label);
    assert.equal(dayKey(new Date(iso)), dayKey(d));
  }
  assert.equal(withTime(d, 24, 0), null);
});
