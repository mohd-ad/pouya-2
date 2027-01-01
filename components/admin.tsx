"use client";
import { PersianDateField } from "./persian-date";
import { Slate } from "./art";
import { useState } from "react";
import {
  Trash2,
  Users,
  ClipboardCheck,
  CalendarPlus,
  ChevronLeft,
  Pencil,
  ExternalLink,
  ArrowLeft,
  Plus,
  Flag,
  AlertTriangle,
} from "lucide-react";
import {
  axes,
  talents,
  formNames,
  fa,
  statusNames,
  gateNames,
  date,
  steps,
  latin,
  gates,
} from "@/lib/shared";
import {
  Form,
  Field,
  Save,
  Upload,
  Media,
  Modal,
  Status,
  Tabs,
  Empty,
  Person,
  Team,
  Lesson,
  useStudio,
  person,
  teamName,
  val,
  int,
  obj,
  num,
} from "./ui";
import { Metrics, Target, recipient } from "./course";
import { EntryCard, Report, TeamSelect, imbalance } from "./workspace";

type Option = [number | string, string];
const scores: Option[] = Array.from({ length: 5 }, (_, i) => [
  i + 1,
  fa(i + 1),
]);
const statuses: Option[] = ["pending", "approved", "revision", "rejected"].map(
  (k) => [k, statusNames[k]],
);
export function Admin() {
  const { s, go } = useStudio();
  const queue = s.submissions.filter((x) => x.status === "pending");
  const alerts = s.entries.filter((x) =>
    imbalance(
      x,
      s.people.filter(
        (p) => p.teamId === s.people.find((u) => u.id === x.userId)?.teamId,
      ).length,
    ),
  );
  const count = s.people.filter((p) => p.role === "student").length;
  const next = s.lessons
    .filter(
      (l) => l.scheduledAt && Date.parse(l.scheduledAt) >= Date.now() - 7200000,
    )
    .sort((a, b) => Date.parse(a.scheduledAt!) - Date.parse(b.scheduledAt!))[0];
  const plan = s.lessons.find((l) => !l.scheduledAt);
  const first = queue.at(-1);
  const title = first
    ? fa(queue.length) + " تکلیف منتظر بررسی است"
    : !count
      ? "کلاس را آماده کنید"
      : next
        ? next.shortTitle || next.title
        : plan
          ? "زمان جلسهٔ " + fa(plan.number) + " را تعیین کنید"
          : "همهٔ تکالیف بررسی شدند";
  return (
    <>
      <section className="focusCard">
        <div>
          <span className="eyebrow">
            {first
              ? "صف بررسی"
              : !count
                ? "شروع دوره"
                : next
                  ? "جلسهٔ " + fa(next.number)
                  : "برنامهٔ کلاس"}
          </span>
          <h2>{title}</h2>
          <p>
            {first
              ? person(s, first.userId) + " · جلسهٔ " + fa(first.lesson)
              : next && count
                ? date(next.scheduledAt!)
                : fa(count) + " هنرجو ‌ · ‌ " + fa(s.teams.length) + " تیم"}
          </p>
          <button
            className="btn"
            onClick={() =>
              first
                ? go("تکالیف و گیت‌ها", String(first.id))
                : !count
                  ? go("هنرجویان و تیم‌ها", "add")
                  : go(
                      "طرح درس و دسترسی",
                      next
                        ? "view" + next.number
                        : plan
                          ? String(plan.number)
                          : "",
                    )
            }
          >
            {first
              ? "بررسی پاسخ"
              : !count
                ? "افزودن هنرجو"
                : next
                  ? "دیدن برنامه"
                  : plan
                    ? "تنظیم زمان"
                    : "مدیریت جلسه‌ها"}
            <ArrowLeft size={17} />
          </button>
        </div>
        <Slate calendar={!first} />
      </section>
      {alerts.length > 0 && (
        <button
          className="lineItem extra"
          onClick={() => go("ارزیابی و فرم‌ها", "alerts")}
        >
          <AlertTriangle className="goldText" />
          <span className="rowCopy">
            {fa(alerts.length)} گزارش با تقسیم کار نامتوازن
          </span>
          <ChevronLeft />
        </button>
      )}
      <section className="stack">
        <h2>مدیریت کلاس</h2>
        <div className="listPane">
          {(
            [
              [
                "هنرجویان و تیم‌ها",
                Users,
                "هنرجویان و تیم‌ها",
                fa(count) + " هنرجو · " + fa(s.teams.length) + " تیم",
                "",
              ],
              [
                "تکالیف و گیت‌ها",
                Flag,
                "تأیید مرحله‌های تیم",
                "مجوز ادامهٔ کار گروهی",
                "gates",
              ],
              [
                "اطلاعیه و تقویم",
                CalendarPlus,
                "اطلاعیه‌ها",
                "ارسال پیام به کلاس یا تیم",
                "",
              ],
              [
                "ارزیابی و فرم‌ها",
                ClipboardCheck,
                "ارزیابی و کارنامه",
                "فرم‌ها، نمره‌ها و نشان‌ها",
                "",
              ],
            ] as const
          ).map(([dest, Icon, label, note, key]) => (
            <button
              className="lineItem"
              key={dest}
              onClick={() => go(dest, key)}
            >
              <i className="tileIcon">
                <Icon size={20} />
              </i>
              <span className="rowCopy">
                <b>{label}</b>
                <small>{note}</small>
              </span>
              <ChevronLeft size={18} />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
const lessonFields: Record<string, string> = {
  title: "عنوان",
  shortTitle: "عنوان کوتاه روی نقشه",
  header: "سربرگ و فاز",
  sessionType: "ماهیت جلسه",
  output: "خروجی",
  technicalGoals: "اهداف فنی",
  worldviewGoals: "اهداف جهان‌بینی",
  exercise: "تمرین کارگاه و منزل",
  miniLesson: "مینی‌آموزش",
  materials: "ابزار و منابع",
  rationale: "منطق آموزشی",
  feedback: "روش ارزیابی",
  assistantNotes: "نکات معلم‌یار",
  scheduleHeading: "عنوان زمان‌بندی",
};
function LessonEditor({
  number,
  close,
}: {
  number: number;
  close: () => void;
}) {
  const { s, save } = useStudio(),
    l = s.lessons.find((x) => x.number === number);
  const [rows, set] = useState(
    l?.schedule ?? [
      { startMinute: 0, endMinute: 120, time: "", title: "", description: "" },
    ],
  );
  return (
    <Modal title={"ویرایش جلسهٔ " + fa(number)} close={close}>
      <Form
        on={async (d) => {
          const schedule = rows.map((r, i) => {
            const startMinute = int(d, "start" + i),
              endMinute = int(d, "end" + i);
            return {
              startMinute,
              endMinute,
              time: fa(startMinute) + " تا " + fa(endMinute) + " دقیقه",
              title: val(d, "title" + i),
              description: val(d, "description" + i),
            };
          });
          if (
            await save("lesson", {
              ...obj(d, Object.keys(lessonFields)),
              number,
              schedule,
              exercise: val(d, "exercise") || null,
              miniLesson: val(d, "miniLesson") || null,
              scheduledAt: val(d, "scheduledAt") || null,
            })
          )
            close();
        }}
      >
        <PersianDateField
          optional
          name="scheduledAt"
          label="تاریخ و زمان شروع کلاس"
          init={l?.scheduledAt}
        />
        <details>
          <summary>عنوان و محتوای جلسه</summary>
          <div className="stack">
            {Object.keys(lessonFields).map((k) => (
              <Field
                key={k}
                name={k}
                label={lessonFields[k]}
                type={
                  [
                    "title",
                    "shortTitle",
                    "header",
                    "sessionType",
                    "scheduleHeading",
                  ].includes(k)
                    ? "text"
                    : "area"
                }
                init={String(l?.[k as keyof Lesson] ?? "")}
                required={[
                  "title",
                  "technicalGoals",
                  "worldviewGoals",
                ].includes(k)}
              />
            ))}
          </div>
        </details>
        <details>
          <summary>برنامهٔ ۱۲۰ دقیقه‌ای</summary>
          <div className="stack">
            {rows.map((r, i) => (
              <div className="box stack" key={i}>
                <div className="two">
                  <Field
                    name={"start" + i}
                    label="از دقیقه"
                    init={r.startMinute}
                    type="number"
                    min={0}
                    required
                  />
                  <Field
                    name={"end" + i}
                    label="تا دقیقه"
                    init={r.endMinute}
                    type="number"
                    max={120}
                    required
                  />
                </div>
                <Field
                  name={"title" + i}
                  label="عنوان فعالیت"
                  init={r.title}
                  required
                />
                <Field
                  name={"description" + i}
                  label="شرح فعالیت"
                  init={r.description}
                  type="area"
                  required
                />
              </div>
            ))}
            <div className="row">
              <button
                type="button"
                className="ghost"
                onClick={() =>
                  set([
                    ...rows,
                    {
                      startMinute: 0,
                      endMinute: 120,
                      title: "",
                      description: "",
                      time: "",
                    },
                  ])
                }
              >
                افزودن بازه
              </button>
              {rows.length > 1 && (
                <button
                  type="button"
                  className="link danger"
                  onClick={() => set(rows.slice(0, -1))}
                >
                  حذف آخرین بازه
                </button>
              )}
            </div>
          </div>
        </details>
        <Save>ذخیرهٔ جلسه</Save>
      </Form>
    </Modal>
  );
}
export function LessonsAdmin() {
  const { s, save, open, jump } = useStudio();
  const [n, set] = useState(Number(jump) || 0),
    [selected, pick] = useState(
      Math.max(0, Math.ceil(Number(jump.replace("view", "")) / 2) - 1),
    ),
    [team, target] = useState(0);
  const access = s.teams.find((t) => t.id === team)?.access;
  const change = (numbers: number[], mode: string) => {
    const scope = team ? "تیم " + teamName(s, team) : "کل کلاس";
    if (
      confirm(
        "دسترسی جلسهٔ " +
          numbers.map(fa).join(" و ") +
          " برای " +
          scope +
          " به «" +
          (mode === "auto"
            ? team
              ? "مانند کلاس"
              : "خودکار"
            : mode === "open"
              ? "باز"
              : "بسته") +
          "» تغییر کند؟",
      )
    )
      return save(
        "access",
        { numbers, mode, teamId: team || null },
        "دسترسی تغییر کرد.",
      );
  };
  return (
    <>
      <div className="filters">
        <label>
          گام دوره
          <select value={selected} onChange={(e) => pick(+e.target.value)}>
            {steps.map((k, i) => (
              <option value={i} key={k}>
                {fa(i + 1)} · {k}
              </option>
            ))}
          </select>
        </label>
        <label>
          تنظیم دسترسی برای
          <select
            aria-label="دامنهٔ دسترسی"
            value={team}
            onChange={(e) => target(+e.target.value)}
          >
            <option value="0">کل کلاس</option>
            {s.teams.map((t) => (
              <option key={t.id} value={t.id}>
                تیم {t.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {steps.map((step, i) => {
        if (i !== selected) return null;
        const numbers = [i * 2 + 1, i * 2 + 2],
          existing = numbers.filter((n) =>
            s.lessons.some((l) => l.number === n),
          );
        return (
          <section className="panel stack" key={step}>
            {numbers.map((n) => {
              const l = s.lessons.find((x) => x.number === n);
              if (!l)
                return (
                  <button key={n} className="ghost" onClick={() => set(n)}>
                    ایجاد جلسهٔ {fa(n)}
                  </button>
                );
              return (
                <div key={n} className="box row between wrap">
                  <button className="lessonName" onClick={() => open(n)}>
                    {num(n)} ‌ · ‌ {l.shortTitle || l.title}
                    <small className="block">
                      {l.scheduledAt ? date(l.scheduledAt) : "زمان تعیین نشده"}
                    </small>
                  </button>
                  <div className="row wrap">
                    <select
                      aria-label={"دسترسی جلسه " + n}
                      className="fit"
                      value={
                        team
                          ? (access?.find((a) => a.lesson === n)?.mode ??
                            "auto")
                          : l.mode
                      }
                      onChange={(e) => change([n], e.target.value)}
                    >
                      <option value="auto">
                        {team ? "مانند کلاس" : "خودکار"}
                      </option>
                      <option value="open">باز</option>
                      <option value="locked">قفل</option>
                    </select>
                    <button
                      className="icon"
                      aria-label="ویرایش"
                      onClick={() => set(n)}
                    >
                      <Pencil />
                    </button>
                    <button
                      className="icon danger"
                      aria-label="حذف"
                      onClick={() =>
                        confirm("جلسهٔ " + fa(n) + " حذف شود؟") &&
                        save("removeLesson", n)
                      }
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
              );
            })}
            <details>
              <summary>تغییر دسترسی هر دو جلسه</summary>
              <p>
                در حالت خودکار، ادامهٔ مسیر به تأیید مرحلهٔ تیم بستگی دارد. تنظیم
                اختصاصی تیم بر انتخاب کل کلاس اولویت دارد.
              </p>{" "}
              <div className="row wrap">
                {["open", "locked", "auto"].map((m) => (
                  <button
                    className="ghost"
                    key={m}
                    disabled={!existing.length}
                    onClick={() => change(existing, m)}
                  >
                    {m === "open"
                      ? "باز کردن گام"
                      : m === "locked"
                        ? "قفل گام"
                        : "خودکار"}
                  </button>
                ))}
              </div>
            </details>
            <div className="row between">
              <button
                className="link"
                disabled={!selected}
                onClick={() => pick(i - 1)}
              >
                گام قبلی
              </button>
              <button
                className="link"
                disabled={selected === steps.length - 1}
                onClick={() => pick(i + 1)}
              >
                گام بعدی
                <ChevronLeft size={16} />
              </button>
            </div>
          </section>
        );
      })}
      {!!n && <LessonEditor number={n} close={() => set(0)} />}
    </>
  );
}
function StudentEditor({ p, close }: { p?: Person; close: () => void }) {
  const { s, save } = useStudio();
  return (
    <Modal title={p ? "ویرایش هنرجو" : "هنرجوی جدید"} close={close}>
      <Form
        on={async (d) => {
          if (
            await save("user", {
              id: p?.id,
              ...obj(d, ["name", "specialty", "password"]),
              login: latin(val(d, "login")),
              teamId: int(d, "teamId") || null,
              visual: int(d, "visual") || null,
              narrative: int(d, "narrative") || null,
            })
          )
            close();
        }}
      >
        <Field label="نام و نام خانوادگی" name="name" init={p?.name} required />
        <Field
          label="کد ملی یا دانش‌آموزی"
          name="login"
          init={p?.login}
          required
        />
        <Field
          label={p ? "رمز جدید، اختیاری" : "رمز اولیه"}
          name="password"
          type="password"
          required={!p}
        />
        <div className="two">
          <Field
            label="تیم"
            name="teamId"
            init={p?.teamId}
            options={[
              ["", "بدون تیم"],
              ...s.teams.map((t) => [t.id, t.name] as Option),
            ]}
          />
          <Field name="specialty" label="نقش" init={p?.specialty} />
          <Field
            name="visual"
            label="ذهن بصری"
            init={p?.visual}
            options={[["", "بررسی نشده"], ...scores]}
          />
          <Field
            name="narrative"
            label="ذهن روایی"
            init={p?.narrative}
            options={[["", "بررسی نشده"], ...scores]}
          />
        </div>
        <Save />
      </Form>
    </Modal>
  );
}
function TeamEditor({ t, close }: { t?: Team; close: () => void }) {
  const { save } = useStudio();
  return (
    <Modal title="مشخصات تیم" close={close}>
      <Form
        on={async (d) => {
          if (
            await save("team", {
              id: t?.id,
              ...obj(d, ["name", "project", "cloud"]),
            })
          )
            close();
        }}
      >
        <Field name="name" label="نام تیم" required init={t?.name} />
        <Field name="project" label="نام پروژه" init={t?.project} />
        <Field name="cloud" type="url" label="لینک پوشهٔ ابری" init={t?.cloud} />
        <Save />
      </Form>
    </Modal>
  );
}
export function People() {
  const { s, save, jump } = useStudio();
  const [tab, set] = useState("هنرجویان"),
    [q, search] = useState(""),
    [editor, edit] = useState<{ type: string; id?: number } | null>(
      jump === "add" ? { type: "p" } : null,
    );
  const people = s.people.filter((p) => p.role === "student"),
    close = () => edit(null);
  return (
    <>
      <details className="supportAccount">
        <summary>حساب پشتیبان دوره</summary>
        <p>
          پشتیبان با نام کاربری support وارد می‌شود و پاسخ‌ها را بررسی می‌کند.
          با تعیین رمز جدید، نشست‌های قبلی این حساب بسته می‌شوند.
        </p>
        <Form
          on={async (d) => {
            const ok = await save(
              "supportAccount",
              obj(d, ["name", "password"]),
              "حساب پشتیبان آماده است.",
            );
            if (ok) {
              const input = document.querySelector<HTMLInputElement>(
                ".supportAccount input[type=password]",
              );
              if (input) input.value = "";
            }
          }}
        >
          <Field
            name="name"
            label="نام پشتیبان"
            required
            init={
              s.people.find((p) => p.role === "support")?.name || "پشتیبان دوره"
            }
          />
          <label>
            رمز جدید، حداقل ۱۲ نویسه
            <input
              type="password"
              autoComplete="new-password"
              name="password"
              required
              minLength={12}
            />
          </label>
          <Save>
            {s.people.some((p) => p.role === "support")
              ? "تغییر مشخصات و رمز"
              : "ساخت حساب پشتیبان"}
          </Save>
        </Form>
      </details>
      <Tabs
        items={["هنرجویان", "تیم‌ها", "ورود گروهی"]}
        active={tab}
        set={set}
      />
      {tab === "هنرجویان" ? (
        <>
          <div className="row wrap">
            <input
              className="grow"
              placeholder="نام یا کد هنرجو"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <button className="btn" onClick={() => edit({ type: "p" })}>
              افزودن هنرجو <Plus size={16} />
            </button>
          </div>
          <div className="tableWrap peopleTable">
            <table>
              <thead>
                <tr>
                  {["نام", "کد", "تیم", "بصری", "روایی", "عملیات"].map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {people
                  .filter((p) => (p.name + p.login).includes(latin(q)))
                  .map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{fa(p.login)}</td>
                      <td>{teamName(s, p.teamId)}</td>
                      <td>{fa(p.visual ?? "—")}</td>
                      <td>{fa(p.narrative ?? "—")}</td>
                      <td>
                        <div className="row">
                          <button
                            className="icon"
                            aria-label="ویرایش"
                            onClick={() => edit({ type: "p", id: p.id })}
                          >
                            <Pencil />
                          </button>
                          <button
                            className="icon danger"
                            aria-label="حذف"
                            onClick={() =>
                              confirm(
                                "حساب " +
                                  p.name +
                                  " و تمام داده‌های او حذف شود؟",
                              ) && save("removeUser", p.id)
                            }
                          >
                            <Trash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      ) : tab === "تیم‌ها" ? (
        <>
          <div className="row wrap">
            <button className="btn" onClick={() => edit({ type: "t" })}>
              تیم تازه <Plus size={16} />
            </button>
            <button
              className="ghost"
              onClick={() =>
                confirm(
                  "هنرجویان بدون تیم بر اساس دو امتیاز سنجش گروه‌بندی شوند؟",
                ) && save("pair", {})
              }
            >
              تیم‌سازی مکمل ‌ ({fa(people.filter((p) => !p.teamId).length)} نفر
              بدون تیم)
            </button>
          </div>
          <p>
            هنرجوهای بدون تیم با بیشترین تفاوت میان توانایی بصری و روایی جفت
            می‌شوند. در تعداد فرد، آخرین تیم سه‌نفره است.
          </p>
          <div className="two">
            {s.teams.map((t) => {
              const members = people.filter((p) => p.teamId === t.id);
              return (
                <div className="panel stack" key={t.id}>
                  <div className="row between">
                    <h3>
                      {t.name} ‌ · ‌ {t.project}
                    </h3>
                    <div className="row">
                      <button
                        className="icon"
                        aria-label="ویرایش"
                        onClick={() => edit({ type: "t", id: t.id })}
                      >
                        <Pencil />
                      </button>
                      <button
                        className="icon danger"
                        aria-label="حذف"
                        onClick={() =>
                          confirm("تیم و فضای کار آن حذف شود؟") &&
                          save("removeTeam", t.id)
                        }
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </div>
                  <small>
                    خروجی {members.length === 3 ? "۱۲۰" : "۱۰۰"} ثانیه‌ای ‌ · ‌{" "}
                    {fa(members.length)} عضو
                  </small>
                  {members.map((p) => (
                    <button
                      className="row between box"
                      key={p.id}
                      onClick={() => edit({ type: "p", id: p.id })}
                    >
                      {p.name}
                      <small>{p.specialty}</small>
                    </button>
                  ))}
                  {t.cloud ? (
                    <a
                      className="link"
                      href={t.cloud}
                      target="_blank"
                      rel="noreferrer"
                    >
                      پوشهٔ تیم <ExternalLink size={16} />
                    </a>
                  ) : (
                    <small>پیوند پوشه وارد نشده است.</small>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <Form
          className="panel"
          on={(d) => save("import", d, "فهرست هنرجویان ثبت شد.")}
        >
          <h3>ورود هنرجویان از فایل</h3>
          <p>
            سطر اول عنوان است. ستون‌ها به ترتیب کد، نام کامل و رمز اولیه باشند.
            کدهای دارای صفر ابتدایی را در اکسل با نوع متن وارد کنید. حداکثر ۲۰۰
            نفر در هر بار.
          </p>
          <a download href="/students.csv" className="link">
            دانلود الگوی CSV
          </a>
          <Upload importing />
          <Save>ورود فهرست</Save>
        </Form>
      )}
      {editor?.type === "p" && (
        <StudentEditor
          p={people.find((p) => p.id === editor.id)}
          close={close}
        />
      )}
      {editor?.type === "t" && (
        <TeamEditor t={s.teams.find((t) => t.id === editor.id)} close={close} />
      )}
    </>
  );
}
export function Review() {
  const { s, save, jump, me } = useStudio();
  const support = me.role === "support";
  const [tab, set] = useState(
      !support && jump === "gates" ? "گیت‌های کنترل" : "صف تکالیف",
    ),
    [selected, select] = useState(Number(jump) || 0),
    [stage, stageTo] = useState(0),
    [filter, change] = useState("pending"),
    [id, team] = useState(s.teams[0]?.id),
    [n, number] = useState(0);
  const queue = s.submissions
    .filter((x) => (!filter || filter === x.status) && (!n || n === x.lesson))
    .reverse();
  const t = s.teams.find((t) => t.id === id);
  return (
    <>
      {support ? (
        <h2>بررسی پاسخ‌های هنرجویان</h2>
      ) : (
        <Tabs
          active={tab}
          set={set}
          items={["صف تکالیف", "گیت‌های کنترل", "نمایش آثار"]}
        />
      )}
      {tab === "صف تکالیف" ? (
        <>
          <div className="row wrap">
            <select
              className="fit"
              aria-label="وضعیت تکلیف"
              value={filter}
              onChange={(e) => change(e.target.value)}
            >
              <option value="">همهٔ وضعیت‌ها</option>
              {statuses.map(([k, a]) => (
                <option key={k} value={k}>
                  {a}
                </option>
              ))}
            </select>
            <select
              className="fit"
              aria-label="شمارهٔ جلسه"
              value={n}
              onChange={(e) => number(+e.target.value)}
            >
              <option value="0">همهٔ جلسه‌ها</option>
              {s.lessons.map((l) => (
                <option key={l.number} value={l.number}>
                  جلسهٔ {fa(l.number)}
                </option>
              ))}
            </select>
          </div>
          {!queue.length ? (
            <Empty>
              {filter === "pending" && !n
                ? "همهٔ پاسخ‌ها بررسی شده‌اند. برای دیدن پاسخ‌های قبلی، «همهٔ وضعیت‌ها» را انتخاب کنید."
                : "پاسخی با این مشخصات پیدا نشد."}
            </Empty>
          ) : (
            <div className="listPane">
              {queue.map((x) => (
                <button
                  key={x.id}
                  className="lineItem"
                  onClick={() => select(x.id)}
                >
                  <i className="avatar">{person(s, x.userId)[0]}</i>
                  <span className="rowCopy">
                    <b>{person(s, x.userId)}</b>
                    <small>
                      جلسهٔ {fa(x.lesson)} · {date(x.updated)}
                    </small>
                  </span>
                  <Status value={x.status} />
                  <ChevronLeft size={16} />
                </button>
              ))}
            </div>
          )}
          {queue
            .filter((x) => x.id === selected)
            .map((x) => {
              const p = s.people.find((p) => p.id === x.userId)!;
              return (
                <Modal
                  key={x.id}
                  title={"بررسی پاسخ · جلسهٔ " + fa(x.lesson)}
                  close={() => select(0)}
                >
                  <Form
                    on={async (d) => {
                      if (
                        await save(
                          "review",
                          {
                            id: x.id,
                            status: val(d, "status"),
                            grade: val(d, "grade") ? int(d, "grade") : null,
                            xp: int(d, "xp"),
                            note: val(d, "note"),
                          },
                          "نتیجه برای هنرجو ثبت شد.",
                        )
                      )
                        select(0);
                    }}
                  >
                    <div>
                      <h3>
                        {p.name} · {teamName(s, p.teamId)}
                      </h3>
                      <small>{date(x.updated)}</small>
                    </div>
                    <p className="pre">{x.text}</p>
                    <Media id={x.fileId} />
                    <div className="three">
                      <Field
                        name="status"
                        label="وضعیت تکلیف"
                        init={x.status}
                        options={statuses}
                      />
                      <Field
                        name="grade"
                        label="نمره از ۲۰"
                        type="number"
                        init={x.grade}
                        min={0}
                        max={20}
                      />
                      <Field
                        name="xp"
                        label="امتیاز"
                        type="number"
                        init={x.xp}
                        min={0}
                        max={10000}
                      />
                    </div>
                    <Field
                      name="note"
                      label="نظر شما برای هنرجو"
                      placeholder="چه چیزی خوب است و کدام بخش نیاز به تغییر دارد؟"
                      type="area"
                      init={x.note}
                    />
                    {!support && gates.includes(x.lesson) && (
                      <small>
                        مجوز ادامهٔ تیم را جداگانه در بخش «تأیید تیم» ثبت کنید.
                      </small>
                    )}
                    <Save>ثبت نتیجه</Save>
                  </Form>
                </Modal>
              );
            })}
        </>
      ) : tab === "نمایش آثار" ? (
        <>
          <p>
            با رعایت رضایت صاحبان اثر، یک ویدئوی تأییدشده از جلسهٔ ۲۲ هر تیم را
            برای نقد همتایی انتخاب کنید. فقط هنرجویانی که به جلسهٔ ۲۳ دسترسی
            دارند می‌توانند آن را ببینند.
          </p>
          {s.teams.map((t) => {
            const cuts = s.submissions.filter(
              (x) =>
                x.lesson === 22 &&
                x.status === "approved" &&
                s.people.some((p) => p.id === x.userId && p.teamId === t.id) &&
                s.files.some(
                  (f) => f.id === x.fileId && f.mime.startsWith("video/"),
                ),
            );
            return (
              <div key={t.id} className="panel stack">
                <h3>
                  {t.name} ‌ · ‌ {t.project}
                </h3>
                {!cuts.length && (
                  <Empty>هنوز ویدئوی تأییدشده‌ای وجود ندارد.</Empty>
                )}
                {cuts.map((c) => (
                  <div key={c.id} className="stack">
                    <Media id={c.fileId} />
                    {t.screeningId !== c.fileId && (
                      <button
                        className="btn"
                        onClick={() =>
                          confirm(
                            "این فیلم برای نقد همتایی در دسترس کلاس قرار بگیرد؟",
                          ) &&
                          save("screening", {
                            teamId: t.id,
                            submissionId: c.id,
                          })
                        }
                      >
                        انتشار برای جلسهٔ نقد
                      </button>
                    )}
                  </div>
                ))}
                {t.screeningId && (
                  <button
                    className="ghost"
                    onClick={() =>
                      save("screening", { teamId: t.id, submissionId: null })
                    }
                  >
                    توقف نمایش اثر
                  </button>
                )}
              </div>
            );
          })}
        </>
      ) : (
        <>
          <div className="row between wrap">
            <TeamSelect id={id} set={team} />
            <select
              className="fit"
              aria-label="انتخاب مرحله"
              value={stage}
              onChange={(e) => stageTo(+e.target.value)}
            >
              {gateNames.map((name, i) => (
                <option key={name} value={i}>
                  {fa(i + 1)} · {name}
                  {t?.gates.some(
                    (g) => g.number === i + 1 && g.status === "approved",
                  )
                    ? " ✓"
                    : ""}
                </option>
              ))}
            </select>
            <p>این تصمیم برای همهٔ اعضای تیم {t?.name} ثبت می‌شود.</p>
          </div>
          {!t ? (
            <Empty />
          ) : (
            gateNames.map((name, i) => {
              if (stage !== i) return null;
              const gate = t.gates.find((g) => g.number === i + 1);
              return (
                <Form
                  key={t.id + "-" + i + "-" + gate?.updated}
                  className="panel"
                  on={(d) =>
                    save("gate", {
                      teamId: t.id,
                      number: i + 1,
                      status: val(d, "status"),
                      note: val(d, "note"),
                      backup: val(d, "backup"),
                      fileId: val(d, "fileId"),
                    })
                  }
                >
                  <div className="row between wrap">
                    <h3 className="row">
                      <Flag size={17} />
                      {fa(i + 1)}. {name} ‌ · ‌ جلسهٔ {fa(gates[i])}
                    </h3>
                    {gate && <Status value={gate.status} />}
                  </div>
                  <Field
                    name="status"
                    label="تصمیم"
                    options={statuses}
                    init={gate?.status ?? "pending"}
                  />
                  <Field
                    name="note"
                    type="area"
                    label="یادداشت تیم"
                    init={gate?.note}
                  />
                  {i === 0 && (
                    <details open={!!gate?.backup || !!gate?.fileId}>
                      <summary>افزودن فیلمنامهٔ پشتیبان</summary>
                      <div className="stack">
                        <Field
                          label="عنوان و متن فیلمنامه یا توضیح واگذاری"
                          name="backup"
                          type="area"
                          init={gate?.backup}
                        />
                        <Upload
                          scope="team"
                          teamId={t.id}
                          initial={gate?.fileId}
                        />
                      </div>
                    </details>
                  )}
                  <Save>ثبت تصمیم برای تیم</Save>
                </Form>
              );
            })
          )}
        </>
      )}
    </>
  );
}
export function Evaluation() {
  const { jump } = useStudio();
  const { s, save } = useStudio(),
    people = s.people.filter((x) => x.role === "student");
  const [tab, set] = useState("فرم‌ها"),
    [id, choose] = useState(people[0]?.id),
    [kind, filter] = useState(""),
    [who, student] = useState(0),
    [unbalanced, flag] = useState(jump === "alerts"),
    [v, reset] = useState(0);
  const p = people.find((p) => p.id === id);
  const entries = s.entries.filter(
    (x) =>
      formNames[x.kind] &&
      (!kind || kind === x.kind) &&
      (!who || who === x.userId) &&
      (!unbalanced ||
        imbalance(
          x,
          people.filter(
            (p) => p.teamId === people.find((u) => u.id === x.userId)?.teamId,
          ).length,
        )),
  );
  const select = (value: number, setter: (v: number) => void, all = false) => (
    <select
      className="fit"
      aria-label="انتخاب هنرجو"
      value={value}
      onChange={(e) => setter(+e.target.value)}
    >
      {all && <option value={0}>همهٔ هنرجوها</option>}
      {people.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name} ‌ · ‌ {fa(p.login)}
        </option>
      ))}
    </select>
  );
  const reports = entries.filter((x) => x.kind === "weekly");
  return (
    <>
      <Tabs
        items={["فرم‌ها", "ارزیابی ۹ محوره", "تشویق", "کارنامه"]}
        active={tab}
        set={set}
      />
      {tab === "فرم‌ها" ? (
        <>
          <div className="row wrap">
            {select(who, student, true)}
            <select
              className="fit"
              value={kind}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">همهٔ فرم‌ها</option>
              {Object.entries(formNames).map(([k, a]) => (
                <option value={k} key={k}>
                  {a}
                </option>
              ))}
            </select>
            <label className="check">
              <input
                type="checkbox"
                checked={unbalanced}
                onChange={(e) => {
                  flag(e.target.checked);
                  if (e.target.checked) filter("weekly");
                }}
              />
              فقط مشارکت نامتوازن
            </label>
          </div>
          <Metrics
            items={[
              ["فرم", entries.length],
              ["گزارش هفتگی", reports.length],
              [
                "میانگین سهم",
                reports.length
                  ? Math.round(
                      reports.reduce((a, x) => a + Number(x.data.share), 0) /
                        reports.length,
                    ) + "٪"
                  : "—",
              ],
              [
                "نقد منتشرنشده",
                entries.filter((x) => x.kind === "peer" && !x.published).length,
              ],
            ]}
          />
          {!entries.length && <Empty />}
          <div className="two">
            {entries.map((x) => (
              <EntryCard key={x.id} entry={x} />
            ))}
          </div>
        </>
      ) : tab === "تشویق" ? (
        <Form
          key={v}
          className="panel"
          on={async (d) => {
            if (
              await save("award", {
                ...recipient(d),
                xp: int(d, "xp"),
                badge: val(d, "badge"),
                reason: val(d, "reason"),
              })
            )
              reset(v + 1);
          }}
        >
          <Target />
          <Field
            name="xp"
            label="امتیاز"
            type="number"
            min={0}
            max={10000}
            init={0}
          />
          <Field
            name="badge"
            label="نشان"
            options={[
              ["", "بدون نشان"],
              "پیشگام تقوای دیجیتال",
              "استاد پرامپت",
              "تدوینگر دقیق",
              "هم‌تیمی طلایی",
            ]}
          />
          <Field name="reason" label="دلیل تشویق" required />
          <Save>اعطای تشویق</Save>
        </Form>
      ) : (
        <>
          {select(id, choose)}
          {!p ? (
            <Empty />
          ) : tab === "کارنامه" ? (
            <Report user={p} />
          ) : (
            <Form
              key={p.id}
              className="panel"
              on={(d) =>
                save("evaluation", {
                  id: p.id,
                  visual: int(d, "visual") || null,
                  narrative: int(d, "narrative") || null,
                  review: val(d, "review"),
                  axes: axes.map((_, i) => int(d, "a" + i)),
                  talents: d.getAll("talent"),
                })
              }
            >
              <h3>نتیجهٔ سنجش ورودی</h3>
              <div className="two">
                <Field
                  name="visual"
                  label="ذهن بصری"
                  init={p.visual}
                  options={[["", "بررسی نشده"], ...scores]}
                />
                <Field
                  name="narrative"
                  label="ذهن روایی"
                  init={p.narrative}
                  options={[["", "بررسی نشده"], ...scores]}
                />
              </div>
              <h3>ارزیابی از ۱ تا ۵</h3>
              <div className="three">
                {axes.map((a, i) => (
                  <Field
                    key={a}
                    name={"a" + i}
                    label={a}
                    init={p.axes[i]}
                    options={[["", "امتیاز"], ...scores]}
                    required
                  />
                ))}
              </div>
              <h3>استعداد و معرفی به کارگروه</h3>
              <div className="row wrap">
                {talents.map((t) => (
                  <label key={t} className="check">
                    <input
                      name="talent"
                      type="checkbox"
                      defaultChecked={p.talents.includes(t)}
                      value={t}
                    />
                    {t}
                  </label>
                ))}
              </div>
              <Field
                name="review"
                label="جمع‌بندی رشد"
                type="area"
                init={p.review}
              />
              <Save />
            </Form>
          )}
        </>
      )}
    </>
  );
}
