"use client";
import { useEffect, useId, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  X,
} from "lucide-react";
import { fa } from "@/lib/shared";
import {
  dayKey,
  dayLabel,
  first,
  fullDay,
  monthDays,
  monthLabel,
  moveMonth,
  parts,
  withTime,
} from "@/lib/persian";

const months = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];
const weekdays = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
export function PersianMonth({
  month,
  selected,
  move,
  pick,
  items,
}: {
  month: Date;
  selected: Date | null;
  move: (d: Date) => void;
  pick: (d: Date) => void;
  items?: { at: string; kind: string }[];
}) {
  const today = dayKey(new Date()),
    { year, month: m } = parts(month),
    days = monthDays(month);
  const marks = new Map<string, string[]>();
  for (const e of items ?? []) {
    const day = dayKey(new Date(e.at));
    const list = marks.get(day) ?? [];
    list.push(e.kind === "session" ? "session" : "event");
    marks.set(day, list);
  }
  return (
    <>
      <div className="row between">
        <button
          type="button"
          className="icon"
          aria-label="ماه قبل"
          onClick={() => move(moveMonth(month, -1))}
        >
          <ChevronRight />
        </button>
        {items ? (
          <b aria-live="polite">{monthLabel.format(month)}</b>
        ) : (
          <div className="jalaliSelects">
            <select
              aria-label="ماه شمسی"
              value={m}
              onChange={(e) =>
                move(moveMonth(month, Number(e.target.value) - m))
              }
            >
              {months.map((label, i) => (
                <option key={label} value={i + 1}>
                  {label}
                </option>
              ))}
            </select>
            <select
              aria-label="سال شمسی"
              value={year}
              onChange={(e) =>
                move(moveMonth(month, (Number(e.target.value) - year) * 12))
              }
            >
              {Array.from({ length: 31 }, (_, i) => year - 15 + i).map((y) => (
                <option key={y} value={y}>
                  {fa(y)}
                </option>
              ))}
            </select>
          </div>
        )}
        <button
          type="button"
          className="icon"
          aria-label="ماه بعد"
          onClick={() => move(moveMonth(month, 1))}
        >
          <ChevronLeft />
        </button>
      </div>
      <div
        className="calGrid"
        role="group"
        aria-label={monthLabel.format(month)}
      >
        {weekdays.map((d) => (
          <small key={d}>{d}</small>
        ))}
        {days.map((d, i) => {
          const key = dayKey(d),
            list = marks.get(key) ?? [];
          return (
            <button
              key={key}
              type="button"
              className={key === today ? "today" : ""}
              aria-current={key === today ? "date" : undefined}
              aria-pressed={!!selected && dayKey(selected) === key}
              aria-label={
                fullDay.format(d) +
                (items ? "، " + fa(list.length) + " برنامه" : "")
              }
              style={
                i === 0
                  ? { gridColumnStart: 1 + ((d.getDay() + 1) % 7) }
                  : undefined
              }
              onClick={() => pick(d)}
            >
              {fa(i + 1)}
              {list.length > 0 && (
                <span>
                  {Array.from(new Set(list)).map((k) => (
                    <i key={k} className={k} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
const digits = (n: number) => fa(String(n).padStart(2, "0"));
function timeOptions(count: number) {
  return Array.from({ length: count }, (_, n) => (
    <option key={n} value={n}>
      {digits(n)}
    </option>
  ));
}
export function PersianDateField({
  name,
  label,
  init,
  optional = false,
}: {
  name: string;
  label: string;
  init?: string | null;
  optional?: boolean;
}) {
  const [day, changeDay] = useState<Date | null>(() =>
    init ? new Date(init) : null,
  );
  const [hour, setHour] = useState(day?.getHours() ?? 16);
  const [minute, setMinute] = useState(day?.getMinutes() ?? 0);
  const [month, move] = useState(() => first(day ?? new Date()));
  const [expanded, toggle] = useState(false);
  const id = useId(),
    trigger = useRef<HTMLButtonElement>(null),
    panel = useRef<HTMLDivElement>(null);
  const hourInput = useRef<HTMLSelectElement>(null);
  const value = day ? withTime(day, hour, minute) : null;
  const invalid = !!day && !value;
  useEffect(() => {
    hourInput.current?.setCustomValidity(
      invalid ? "ساعت دیگری انتخاب کنید." : "",
    );
  }, [invalid]);
  function close() {
    toggle(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function pick(d: Date | null) {
    changeDay(d);
    close();
  }
  useEffect(() => {
    if (expanded) panel.current?.scrollIntoView({ block: "nearest" });
  }, [expanded]);
  return (
    <div
      className="jalali"
      role="group"
      aria-labelledby={id}
      onKeyDown={(e) => {
        if (e.key === "Escape" && expanded) {
          e.stopPropagation();
          e.preventDefault();
          close();
        }
      }}
    >
      <div className="jalaliLabel">
        <span id={id}>{label}</span>
        {optional && day && (
          <button
            type="button"
            className="link"
            onClick={() => pick(null)}
            aria-label="پاک کردن تاریخ"
          >
            <X size={15} />
            پاک کردن
          </button>
        )}
      </div>
      <input type="hidden" name={name} value={value?.toISOString() ?? ""} />
      <div className="jalaliRow">
        <button
          className="jalaliTrigger"
          type="button"
          ref={trigger}
          aria-expanded={expanded}
          aria-controls={expanded ? id + "-panel" : undefined}
          onClick={() => {
            move(first(day ?? new Date()));
            toggle(!expanded);
          }}
        >
          <CalendarDays size={18} />
          {day ? dayLabel.format(day) : "انتخاب تاریخ شمسی"}
        </button>
        {day && (
          <div className="jalaliTime" dir="ltr">
            <select
              ref={hourInput}
              aria-label="ساعت"
              value={hour}
              onChange={(e) => setHour(Number(e.target.value))}
            >
              {timeOptions(24)}
            </select>
            <span>:</span>
            <select
              aria-label="دقیقه"
              value={minute}
              onChange={(e) => setMinute(Number(e.target.value))}
            >
              {timeOptions(60)}
            </select>
            <Clock3 size={17} aria-hidden="true" />
          </div>
        )}
      </div>
      {expanded && (
        <div className="jalaliPanel" ref={panel} id={id + "-panel"}>
          <PersianMonth month={month} selected={day} move={move} pick={pick} />
          <div className="row between">
            <button
              type="button"
              className="link"
              onClick={() => pick(new Date())}
            >
              امروز
            </button>
            <button type="button" className="link" onClick={close}>
              بستن تقویم
            </button>
          </div>
        </div>
      )}
      {day && !value && (
        <small role="alert">
          این ساعت در روز انتخاب‌شده وجود ندارد. ساعت دیگری انتخاب کنید.
        </small>
      )}
    </div>
  );
}
