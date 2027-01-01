"use client";
import { PersianDateField, PersianMonth } from "./persian-date";
import { first, dayKey as key, fullDay as full } from "@/lib/persian";
import { useState } from "react";
import {
  CalendarDays,
  Plus,
  Pencil,
  Clock3,
  ArrowLeft,
  Trash2,
} from "lucide-react";
import { useStudio, Form, Field, Save, Empty, Modal, val, int } from "./ui";
import { fa, date } from "@/lib/shared";

type Item = {
  key: string;
  kind: string;
  at: string;
  title: string;
  lesson: number | null;
  note: string;
  id?: number;
};
const names: Record<string, string> = {
  session: "جلسهٔ کلاس",
  homework: "مهلت تکلیف",
  project: "مهلت پروژه",
  event: "رویداد",
  notice: "مهلت اطلاعیه",
};
export function Calendar() {
  const { s, admin, jump, open, go } = useStudio();
  const today = new Date();
  const initial =
    jump && Number.isFinite(Date.parse(jump)) ? new Date(jump) : today;
  const [month, move] = useState(first(initial)),
    [selected, pick] = useState<Date | null>(jump ? initial : null),
    [editing, edit] = useState<Item | null | undefined>();
  const items: Item[] = [
    ...s.lessons.flatMap((l) =>
      l.scheduledAt
        ? [
            {
              key: "l" + l.number,
              kind: "session",
              title: "جلسهٔ " + fa(l.number) + " · " + (l.shortTitle || l.title),
              at: l.scheduledAt,
              lesson: l.number,
              note: "",
            },
          ]
        : [],
    ),
    ...s.events.map((e) => ({ ...e, key: "e" + e.id })),
    ...s.notices.flatMap((n) =>
      n.deadline
        ? [
            {
              key: "n" + n.id,
              kind: "notice",
              at: n.deadline,
              title: n.text,
              note: "",
              lesson: null,
            },
          ]
        : [],
    ),
  ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const shown = items.filter((e) =>
    selected
      ? key(new Date(e.at)) === key(selected)
      : Date.parse(e.at) >= +today - 7200000,
  );
  function navigate(d: Date) {
    move(first(d));
    pick(d);
  }
  return (
    <>
      <div className="row between wrap">
        <h2>تقویم آموزشی</h2>
        {admin && (
          <button className="btn" onClick={() => edit(null)}>
            <Plus size={18} />
            ثبت برنامه
          </button>
        )}
      </div>
      <div className="calLayout">
        <div className="panel stack">
          <PersianMonth
            month={month}
            selected={selected}
            pick={pick}
            move={navigate}
            items={items}
          />
          <div className="calLegend">
            <small>
              <i className="session" />
              کلاس
            </small>
            <small>
              <i />
              مهلت و رویداد
            </small>
            <button className="link" onClick={() => navigate(today)}>
              امروز
            </button>
          </div>
        </div>
        <section className="stack agenda">
          <div className="row between wrap">
            <h3>{selected ? full.format(selected) : "برنامه‌های پیش رو"}</h3>
            {selected && (
              <button
                className="link"
                onClick={() => {
                  pick(null);
                  move(first(today));
                }}
              >
                همهٔ برنامه‌های پیش رو
              </button>
            )}
          </div>
          {!shown.length && (
            <Empty>
              {selected
                ? "برای این روز برنامه‌ای ثبت نشده است."
                : "فعلاً برنامه‌ای پیش رو ندارید."}
            </Empty>
          )}
          {shown.map((e) => {
            const lesson = s.lessons.find((l) => l.number === e.lesson);
            return (
              <article className="panel stack" key={e.key}>
                <div className="row between">
                  <small
                    className={e.kind === "session" ? "accent" : "goldText"}
                  >
                    {names[e.kind]}
                  </small>
                  {admin && e.kind !== "notice" && (
                    <button
                      className="icon"
                      aria-label={"ویرایش " + e.title}
                      onClick={() => edit(e)}
                    >
                      <Pencil size={16} />
                    </button>
                  )}
                </div>
                <h3>{e.title}</h3>
                <span className="row">
                  <Clock3 size={15} />
                  {date(e.at)}
                </span>
                {e.note && <p className="pre">{e.note}</p>}
                {e.kind === "notice" ? (
                  <button
                    className="link"
                    onClick={() => go(admin ? "اطلاعیه و تقویم" : "اطلاعیه‌ها")}
                  >
                    دیدن اطلاعیه‌ها
                  </button>
                ) : lesson?.open ? (
                  <button
                    className="link"
                    onClick={() =>
                      open(
                        lesson.number,
                        e.kind === "homework" ? "تمرین و تحویل" : "منابع",
                      )
                    }
                  >
                    رفتن به جلسهٔ {fa(lesson.number)}
                    <ArrowLeft size={16} />
                  </button>
                ) : lesson ? (
                  <small>جلسهٔ {fa(lesson.number)} هنوز باز نشده است.</small>
                ) : null}
              </article>
            );
          })}
        </section>
      </div>
      {admin && editing !== undefined && (
        <EventEditor
          item={editing}
          day={selected || today}
          close={() => edit(undefined)}
          done={(d) => {
            navigate(d);
            edit(undefined);
          }}
        />
      )}
    </>
  );
}
function EventEditor({
  item,
  day,
  close,
  done,
}: {
  item: Item | null;
  day: Date;
  close: () => void;
  done: (d: Date) => void;
}) {
  const { s, save } = useStudio();
  const [kind, change] = useState(item?.kind || "session"),
    [lesson, choose] = useState(item?.lesson || 0);
  const initialTime =
    item?.at ??
    new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate(),
      16,
    ).toISOString();
  const isClass = kind === "session";
  const existing = s.lessons.find((l) => l.number === lesson)?.scheduledAt;
  return (
    <Modal title={item ? "ویرایش برنامه" : "برنامهٔ جدید"} close={close}>
      <Form
        on={async (d) => {
          const dt = new Date(val(d, "at"));
          if (!Number.isFinite(+dt))
            throw new Error("تاریخ و ساعت را انتخاب کنید.");
          if (
            isClass &&
            !item &&
            existing &&
            !confirm("زمان فعلی این جلسه با زمان جدید جایگزین شود؟")
          )
            return;
          const ok = await save(
            isClass ? "sessionDate" : "event",
            isClass
              ? { lesson, at: dt.toISOString() }
              : {
                  id: item?.id || undefined,
                  title: val(d, "title"),
                  note: val(d, "note"),
                  kind,
                  lesson: lesson || null,
                  at: dt.toISOString(),
                },
            "تقویم به‌روز شد.",
          );
          if (ok) done(dt);
        }}
      >
        {!item && (
          <label>
            نوع برنامه
            <select
              name="kind"
              value={kind}
              onChange={(e) => change(e.target.value)}
            >
              {["session", "homework", "project", "event"].map((k) => (
                <option key={k} value={k}>
                  {names[k]}
                </option>
              ))}
            </select>
          </label>
        )}
        {!isClass || !item ? (
          <label>
            جلسهٔ مرتبط
            <select
              name="lesson"
              value={lesson || ""}
              required={isClass || kind === "homework"}
              onChange={(e) => choose(Number(e.target.value))}
            >
              <option value="">
                {isClass || kind === "homework" ? "انتخاب جلسه" : "بدون جلسه"}
              </option>
              {s.lessons.map((l) => (
                <option key={l.number} value={l.number}>
                  {fa(l.number)} · {l.shortTitle || l.title}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <b>{item.title}</b>
        )}
        {isClass && existing && !item && (
          <small>زمان فعلی کلاس ‌ {date(existing)}</small>
        )}
        {!isClass && (
          <Field name="title" label="عنوان" required init={item?.title} />
        )}
        <PersianDateField label="تاریخ و ساعت" name="at" init={initialTime} />
        {!isClass && (
          <Field name="note" type="area" label="توضیحات" init={item?.note} />
        )}
        <Save>ثبت در تقویم</Save>
        {item && (
          <button
            className="link danger"
            type="button"
            onClick={async () => {
              if (
                confirm("این برنامه از تقویم حذف شود؟") &&
                (await save(
                  isClass ? "sessionDate" : "removeEvent",
                  isClass ? { lesson, at: null } : item.id,
                  "برنامه حذف شد.",
                ))
              )
                close();
            }}
          >
            <Trash2 size={16} />
            {isClass ? "برداشتن زمان کلاس" : "حذف برنامه"}
          </button>
        )}
      </Form>
    </Modal>
  );
}
