"use client";
import { PersianDateField } from "./persian-date";
import { LockedLesson } from "./path";
import Markdown from "react-markdown";
import {
  ArrowRight,
  Plus,
  Paperclip,
  BookOpen,
  NotebookText,
  ClipboardList,
  FileText,
} from "lucide-react";
import { guide } from "@/lib/guides";
import { useState, useEffect } from "react";
import {
  Zap,
  UsersRound,
  ChartNoAxesCombined,
  TrendingUp,
  Star,
  GraduationCap,
  ClipboardCheck,
  ShieldCheck,
  Flame,
  Trophy,
  FolderOpen as ResourceIcon,
} from "lucide-react";
import {
  ArrowLeft,
  Clock3,
  Trash2,
  ExternalLink,
  CalendarDays,
  Bell,
  Medal,
} from "lucide-react";
import { fa, gateNames, date, steps } from "@/lib/shared";
import {
  useStudio,
  Media,
  Save,
  Upload,
  Form,
  Field,
  Empty,
  Status,
  Modal,
  Tabs,
  stats,
  val,
  num,
  Data,
  person,
  teamName,
} from "./ui";

export function LessonPage({ number }: { number: number }) {
  const { s, me, admin, open, save, go, team, startTab, drafts, busy } =
    useStudio();
  const l = s.lessons.find((x) => x.number === number),
    sub = s.submissions.find((x) => x.lesson === number && x.userId === me.id);
  const draftKey = me.id + "-" + number + "-" + (sub?.updated || "new");
  const draft = drafts.get(draftKey);
  const student = me.role === "student";
  const sections = [
    ["resources", "منابع", BookOpen],
    ["tasks", "تکالیف", ClipboardList],
    ["summary", "خلاصه", FileText],
    ...(admin ? [["teacher", "مدرس", NotebookText] as const] : []),
  ] as const;
  const [tab, set] = useState(
      sections.some((x) => x[0] === startTab) ? startTab : "resources",
    ),
    [editing, edit] = useState(!!draft),
    [err, error] = useState(""),
    [received, receipt] = useState(false);
  useEffect(() => {
    const url = new URL(location.href);
    url.searchParams.set("tab", tab);
    history.replaceState({ ...history.state }, "", url.toString());
    window.scrollTo(0, 0);
  }, [tab, received]);
  if (l && !l.open) return <LockedLesson locked={l} />;
  if (!l)
    return (
      <section className="stack">
        <Empty>این جلسه در دسترس نیست.</Empty>
        <button className="link" onClick={() => open(0)}>
          بازگشت
        </button>
      </section>
    );
  const gate = team?.gates.find((g) => g.number === l.gate),
    resources = s.resources.filter((r) =>
      r.lessons.some((x) => x.number === number),
    );
  const write = (change: Partial<NonNullable<typeof draft>>) => {
    drafts.set(draftKey, {
      text: sub?.text || "",
      fileId: sub?.fileId ?? null,
      ...drafts.get(draftKey),
      ...change,
    });
    error("");
  };
  const revising = sub?.status === "revision" || sub?.status === "rejected";

  const deadlines = s.events.filter(
    (e) => e.lesson === number && e.kind !== "event",
  );
  const materials = resources.filter((r) => r.kind === "material");
  const attachments = resources.filter((r) => r.kind === "homework");
  return (
    <article className="lessonPage stack">
      <header className="lessonTop">
        <button className="link" onClick={() => open(0)}>
          <ArrowRight size={17} />
          بازگشت
        </button>
        {l.scheduledAt && (
          <button
            className="row"
            onClick={() => go("تقویم آموزشی", l.scheduledAt!)}
          >
            <CalendarDays size={16} />
            {date(l.scheduledAt)}
          </button>
        )}
      </header>
      <h2>{l.shortTitle || l.title}</h2>
      <div className="tabs lessonTabs">
        {sections.map(([key, label, Icon]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            className={tab === key ? "on" : ""}
            onClick={() => set(key)}
          >
            <Icon size={17} />
            {label}
          </button>
        ))}
      </div>
      <section className="stack" hidden={tab !== "resources"}>
        <LessonFiles lesson={number} files={materials} />
        <button className="btn nextSection" onClick={() => set("tasks")}>
          دیدن تکالیف
          <ArrowLeft size={17} />
        </button>
      </section>
      <section className="stack lessonSubmit" hidden={tab !== "tasks"}>
        {deadlines.map((e) => (
          <button
            className="dueRow"
            key={e.id}
            onClick={() => go("تقویم آموزشی", e.at)}
          >
            <Clock3 size={18} />
            <span>
              {e.title} · {date(e.at)}
            </span>
          </button>
        ))}
        {student && sub && (
          <section className="stack feedback" role="status">
            <div className="row between wrap">
              <Status value={sub.status} />
              <small>{date(sub.updated)}</small>
            </div>
            {received && <b>پاسخت برای بررسی ارسال شد.</b>}
            {sub.note && (
              <div>
                <b>{sub.status === "pending" ? "بازخورد قبلی" : "بازخورد"}</b>
                <p className="pre">{sub.note}</p>
              </div>
            )}
            {(sub.grade != null || !!sub.xp) && (
              <b>
                {sub.grade != null
                  ? "نمرهٔ " + fa(sub.grade) + " از ۲۰ ‌ · ‌ "
                  : ""}
                {fa(sub.xp)} امتیاز
              </b>
            )}
            <details>
              <summary>پاسخ ارسال‌شده</summary>
              <p className="pre">{sub.text}</p>
              <Media id={sub.fileId} />
            </details>
          </section>
        )}
        {gate && (
          <details>
            <summary>
              وضعیت تیم <Status value={gate.status} />
            </summary>
            <p>{gate.note}</p>
            {gate.backup && <p>فیلمنامهٔ پشتیبان ‌ {gate.backup}</p>}
            <Media id={gate.fileId} />
          </details>
        )}

        <section className="panel stack taskBrief">
          <h3>تمرین جلسه</h3>
          {l.exercise ? (
            <p className="pre">{l.exercise}</p>
          ) : (
            <p>{guide(l.output)}</p>
          )}
          {l.miniLesson && (
            <details>
              <summary>راهنمای تمرین</summary>
              <p className="pre">{l.miniLesson}</p>
            </details>
          )}
        </section>
        {(admin || attachments.length > 0) && (
          <LessonFiles lesson={number} files={attachments} homework />
        )}
        {student && (
          <>
            {[1, 23, 24].includes(number) && !sub && (
              <button
                className="link"
                onClick={() =>
                  go(
                    "فرم‌های من",
                    number === 1 ? "test" : number === 23 ? "peer" : "growth",
                  )
                }
              >
                {number === 1
                  ? "فرم سنجش ورودی"
                  : number === 23
                    ? "فرم نقد فیلم"
                    : "فرم رشد فردی"}
                <ArrowLeft size={16} />
              </button>
            )}
            {!sub || revising || editing ? (
              <Form
                key={draftKey}
                on={async (d) => {
                  const text = val(d, "text"),
                    fileId = val(d, "fileId");
                  if (!text && !fileId) {
                    error("پاسخت را بنویس یا یک فایل اضافه کن.");
                    return;
                  }
                  if (
                    await save("submit", { lesson: number, text, fileId }, "")
                  ) {
                    drafts.delete(draftKey);
                    edit(false);
                    receipt(true);
                    error("");
                  }
                }}
              >
                <label>
                  پاسخ تو
                  <textarea
                    name="text"
                    defaultValue={draft?.text ?? sub?.text ?? ""}
                    onChange={(e) => write({ text: e.target.value })}
                    placeholder="اینجا بنویس یا یک فایل بفرست…"
                    rows={3}
                  />
                </label>
                <Upload
                  initial={draft ? draft.fileId : sub?.fileId}
                  initialName={draft?.filename}
                  onFile={(fileId, filename) => write({ fileId, filename })}
                />
                {err && (
                  <p role="alert" className="danger">
                    {err}
                  </p>
                )}
                {sub && (
                  <small>
                    پاسخ جدید جایگزین نسخهٔ قبلی می‌شود و دوباره بررسی خواهد شد.
                  </small>
                )}
                <Save>{sub ? "ارسال نسخهٔ جدید" : "تحویل تکلیف"}</Save>
              </Form>
            ) : (
              <>
                {sub.status === "pending" && (
                  <button
                    className="link"
                    onClick={() => {
                      receipt(false);
                      edit(true);
                    }}
                  >
                    ویرایش پاسخ
                  </button>
                )}
                <button className="btn" onClick={() => open(0)}>
                  بازگشت
                  <ArrowLeft size={18} />
                </button>
              </>
            )}
          </>
        )}
      </section>
      <section className="stack" hidden={tab !== "summary"}>
        <div className="panel stack">
          <h3>خلاصهٔ جلسه</h3>
          <div className="markdown">
            <Markdown skipHtml>
              {l.summary || guide(l.output) || "هنوز خلاصه‌ای نوشته نشده است."}
            </Markdown>
          </div>
        </div>
        {admin && <LessonText lesson={number} value={l.summary} />}
      </section>
      {admin && (
        <section className="stack" hidden={tab !== "teacher"}>
          <LessonText lesson={number} value={l.privateNote} personal />
          <details>
            <summary>طرح درس و هدف‌ها</summary>
            <div className="stack">
              <b>{l.title}</b>
              <p>{l.sessionType}</p>
              <p>{l.output}</p>
              <h3>هدف‌های فنی</h3>
              <p className="pre">{l.technicalGoals}</p>
              <h3>هدف‌های تربیتی</h3>
              <p className="pre">{l.worldviewGoals}</p>
              <p>{l.rationale}</p>
            </div>
          </details>
          <details>
            <summary>زمان‌بندی تدریس</summary>
            <div className="stack">
              <b>{l.scheduleHeading}</b>
              {l.schedule.map((a) => (
                <div className="timeBlock" key={a.time}>
                  <b>
                    {a.time} · {a.title}
                  </b>
                  <p>{a.description}</p>
                </div>
              ))}
            </div>
          </details>
          {l.materials && (
            <details>
              <summary>فهرست وسایل و محتوای کلاس</summary>
              <p className="pre">{l.materials}</p>
            </details>
          )}
          <details>
            <summary>نکات مدرس و روش ارزیابی</summary>
            <p className="pre">{l.assistantNotes}</p>
            <p className="pre">{l.feedback}</p>
          </details>
        </section>
      )}
    </article>
  );
}
function LessonText({
  lesson,
  value,
  personal = false,
}: {
  lesson: number;
  value: string;
  personal?: boolean;
}) {
  const { save } = useStudio();
  const [edit, set] = useState(false),
    [preview, show] = useState(false),
    [text, write] = useState(value);
  return (
    <section className="panel stack">
      <div className="row between wrap">
        <h3>{personal ? "یادداشت خصوصی مدرس" : "خلاصه برای هنرجویان"}</h3>
        {!edit && (
          <button
            className="link"
            onClick={() => {
              write(value);
              set(true);
              show(false);
            }}
          >
            {value ? "ویرایش" : personal ? "نوشتن یادداشت" : "نوشتن خلاصه"}
          </button>
        )}
      </div>
      {edit ? (
        <Form
          on={async () => {
            if (
              await save(
                personal ? "teacherNote" : "summary",
                { lesson, value: text },
                personal ? "یادداشت خصوصی ذخیره شد." : "خلاصهٔ جلسه به‌روز شد.",
              )
            )
              set(false);
          }}
        >
          <div className="row between">
            <small>
              {personal
                ? "فقط مدرس این متن را می‌بیند."
                : "این متن در صفحهٔ درس نمایش داده می‌شود."}
            </small>
            <button
              type="button"
              className="link"
              onClick={() => show(!preview)}
            >
              {preview ? "ویرایش" : "پیش‌نمایش"}
            </button>
          </div>
          {preview ? (
            <div className="markdown">
              <Markdown skipHtml>{text}</Markdown>
            </div>
          ) : (
            <label>
              متن با قالب Markdown
              <textarea
                value={text}
                onChange={(e) => write(e.target.value)}
                maxLength={12000}
                rows={7}
                placeholder={"## عنوان\n- نکتهٔ اول\n**مهم**"}
              />
            </label>
          )}
          <div className="row">
            <Save>{personal ? "ذخیرهٔ یادداشت" : "انتشار خلاصه"}</Save>
            <button type="button" className="ghost" onClick={() => set(false)}>
              انصراف
            </button>
          </div>
        </Form>
      ) : (
        personal && (
          <div className="markdown">
            <Markdown skipHtml>
              {value || "هنوز یادداشتی برای این جلسه ننوشته‌اید."}
            </Markdown>
          </div>
        )
      )}
    </section>
  );
}
function LessonFiles({
  lesson,
  files,
  homework = false,
}: {
  lesson: number;
  files: Data["resources"];
  homework?: boolean;
}) {
  const { admin, save } = useStudio();
  const [adding, add] = useState(false);
  const ready = files.filter((r) => r.url || r.fileId),
    missing = files.filter((r) => !r.url && !r.fileId);
  return (
    <div className="stack">
      <div className="row between wrap">
        <h3>{homework ? "پیوست‌های تکلیف" : "جزوه‌ها و فایل‌های جلسه"}</h3>
        {admin && (
          <button className="link" onClick={() => add(!adding)}>
            {adding ? (
              "انصراف"
            ) : (
              <>
                <Plus size={16} />
                {homework ? "افزودن پیوست" : "افزودن منبع"}
              </>
            )}
          </button>
        )}
      </div>
      {adding && (
        <Form
          className="panel"
          on={async (d) => {
            if (
              await save(
                "resource",
                {
                  code: "lesson-" + lesson + "-" + Date.now(),
                  kind: homework ? "homework" : "material",
                  title: val(d, "title"),
                  description: val(d, "description"),
                  numbers: [lesson],
                  url: val(d, "url"),
                  fileId: val(d, "fileId") || null,
                },
                "فایل جلسه ثبت شد.",
              )
            )
              add(false);
          }}
        >
          <Field label="عنوان" name="title" required />
          <Field label="توضیح کوتاه" name="description" />
          <Upload scope={homework ? "homework" : "resource"} />
          <Field name="url" type="url" label="یا پیوند اینترنتی" />
          <Save>ثبت و نمایش در جلسه</Save>
        </Form>
      )}
      {ready.map((r) => (
        <section className="lessonFile panel stack" key={r.code}>
          <div className="row">
            <Paperclip className="accent" size={18} />
            <b>{r.title}</b>
          </div>
          {r.description && <p>{r.description}</p>}
          <Media id={r.fileId} />
          {r.url && (
            <a href={r.url} target="_blank" rel="noreferrer" className="link">
              باز کردن پیوند
              <ExternalLink size={16} />
            </a>
          )}
          {admin && r.code.startsWith("lesson-") && (
            <button
              className="link danger"
              onClick={() =>
                confirm("این مورد حذف شود؟") && save("removeResource", r.code)
              }
            >
              حذف
            </button>
          )}
        </section>
      ))}
      {!ready.length && !adding && (
        <Empty>
          {homework
            ? "در صورت نیاز، فایل تمرین را همین‌جا اضافه کنید."
            : "هنوز فایل یا پیوندی برای این جلسه منتشر نشده است."}
        </Empty>
      )}
      {!!missing.length && (
        <details>
          <summary>منابع معرفی‌شده ({fa(missing.length)})</summary>
          {missing.map((r) => (
            <div key={r.code}>
              <b>{r.title}</b>
              <p>{r.description}</p>
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
function Resource({ r }: { r: Data["resources"][number] }) {
  const { admin, save } = useStudio();
  const [edit, set] = useState(false);
  return (
    <div className="panel stack resource">
      <div className="row">
        <i className="tileIcon">
          <ResourceIcon size={19} />
        </i>
        {!r.code.startsWith("lesson-") && (
          <span className="mini">{r.code}</span>
        )}
        <h3>{r.title}</h3>
      </div>
      <details>
        <summary>توضیحات منبع</summary>
        <p>{r.description}</p>
      </details>
      <Media id={r.fileId} />
      {r.url && (
        <a className="link" href={r.url} target="_blank" rel="noreferrer">
          مشاهدهٔ منبع <ExternalLink size={16} />
        </a>
      )}
      {!r.fileId && !r.url && <small>هنوز منتشر نشده</small>}
      {admin && (
        <div className="row">
          <button className="ghost" onClick={() => set(true)}>
            ویرایش و بارگذاری
          </button>
          <button
            className="icon danger"
            aria-label="حذف منبع"
            onClick={() =>
              confirm("این منبع حذف شود؟") && save("removeResource", r.code)
            }
          >
            <Trash2 />
          </button>
        </div>
      )}
      {edit && <ResourceEditor r={r} close={() => set(false)} />}
    </div>
  );
}
function ResourceEditor({
  r,
  close,
}: {
  r?: Data["resources"][number];
  close: () => void;
}) {
  const { s, save } = useStudio();
  return (
    <Modal title="منبع آموزشی" close={close}>
      <Form
        on={async (d) => {
          if (
            await save("resource", {
              code: val(d, "code"),
              title: val(d, "title"),
              description: val(d, "description"),
              url: val(d, "url"),
              fileId: val(d, "fileId"),
              numbers: d.getAll("n").map(Number),
            })
          )
            close();
        }}
      >
        <Field name="code" label="کد" required init={r?.code} readOnly={!!r} />
        <Field name="title" label="عنوان" required init={r?.title} />
        <Field
          name="description"
          label="شرح"
          type="area"
          init={r?.description}
        />
        <Field name="url" label="پیوند بیرونی" type="url" init={r?.url} />
        <Upload scope="resource" initial={r?.fileId} />
        <b>جلسه‌های مرتبط</b>
        <div className="row wrap">
          {s.lessons.map((l) => (
            <label className="check" key={l.number}>
              <input
                type="checkbox"
                name="n"
                value={l.number}
                defaultChecked={r?.lessons.some((x) => x.number === l.number)}
              />
              {num(l.number)}
            </label>
          ))}
        </div>
        <Save />
      </Form>
    </Modal>
  );
}
export function Resources() {
  const { s, admin, jump } = useStudio();
  const [q, set] = useState(""),
    [n, number] = useState(Number(jump) || 0),
    [create, show] = useState(false);
  const list = s.resources.filter(
    (r) =>
      r.kind === "material" &&
      (r.title + r.description + r.code).includes(q) &&
      (!n || r.lessons.some((l) => l.number === n)),
  );
  return (
    <>
      <div className="row wrap">
        <input
          className="grow"
          aria-label="جست‌وجو در منابع"
          placeholder="جست‌وجو در منابع"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <select
          aria-label="جلسهٔ مرتبط"
          className="fit"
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
        {admin && (
          <button className="btn" onClick={() => show(true)}>
            افزودن منبع
          </button>
        )}
      </div>
      {!list.length && (
        <Empty>منبعی پیدا نشد. عبارت جست‌وجو یا شمارهٔ جلسه را تغییر بده.</Empty>
      )}
      <div className="two">
        {list.map((r) => (
          <Resource r={r} key={r.code} />
        ))}
      </div>
      {create && <ResourceEditor close={() => show(false)} />}
    </>
  );
}
export function Target({ all = false }: { all?: boolean }) {
  const { s } = useStudio();
  return (
    <Field
      label="گیرنده"
      name="target"
      required
      options={[
        [all ? "all" : "", all ? "کل کلاس" : "انتخاب کنید"],
        ...s.teams.map(
          (t) => ["t" + t.id, "تیم " + t.name] as [string, string],
        ),
        ...s.people
          .filter((p) => p.role === "student")
          .map((p) => ["u" + p.id, p.name] as [string, string]),
      ]}
    />
  );
}
export function recipient(d: FormData) {
  const v = val(d, "target");
  return {
    userId: v[0] === "u" ? +v.slice(1) : null,
    teamId: v[0] === "t" ? +v.slice(1) : null,
  };
}
export function Notices({ compact = false }: { compact?: boolean }) {
  const { s, admin, save } = useStudio();
  const [version, set] = useState(0);
  return (
    <>
      {admin && !compact && (
        <Form
          key={version}
          className="panel"
          on={async (d) => {
            if (
              await save("notice", {
                ...recipient(d),
                text: val(d, "text"),
                deadline: val(d, "deadline") || null,
              })
            )
              set(version + 1);
          }}
        >
          <div className="two">
            <Target all />
            <PersianDateField name="deadline" label="مهلت اختیاری" optional />
          </div>
          <Field label="متن اطلاعیه" type="area" name="text" required />
          <Save>ارسال اطلاعیه</Save>
        </Form>
      )}
      {!s.notices.length && <Empty />}
      {s.notices.slice(0, compact ? 3 : undefined).map((n) => (
        <div className="box stack" key={n.id}>
          <div className="row between">
            <div className="row">
              <Bell size={16} />
              <small>
                {date(n.created)} ‌ · ‌{" "}
                {n.teamId
                  ? teamName(s, n.teamId)
                  : n.userId
                    ? person(s, n.userId)
                    : "کل کلاس"}
              </small>
            </div>
            {admin && (
              <button
                aria-label="حذف"
                className="icon danger"
                onClick={() =>
                  confirm("حذف شود؟") && save("removeNotice", n.id)
                }
              >
                <Trash2 />
              </button>
            )}
          </div>
          <p className="pre">{n.text}</p>
          {n.deadline && (
            <b className="row goldText">
              <CalendarDays size={16} />
              مهلت ‌ {date(n.deadline)}
            </b>
          )}
        </div>
      ))}
    </>
  );
}
export function Metrics({ items }: { items: (string | number)[][] }) {
  return (
    <div className="metrics">
      {items.map(([a, b], i) => {
        const Icon =
          (
            {
              هنرجو: GraduationCap,
              تیم: UsersRound,
              "در انتظار بررسی": Clock3,
              "گیت تأییدشده": ShieldCheck,
              سطح: Flame,
              امتیاز: Zap,
              "میانگین از ۲۰": Star,
              پیشرفت: TrendingUp,
            } as Record<string, typeof Zap>
          )[String(a)] ??
          [ClipboardCheck, CalendarDays, ChartNoAxesCombined, Bell][i];
        return (
          <div key={a} className="panel">
            <i className="tileIcon">
              <Icon size={20} />
            </i>
            <small>{a}</small>
            <h2>{fa(b)}</h2>
          </div>
        );
      })}
    </div>
  );
}
export function Overview() {
  const { s, me, team, go } = useStudio(),
    v = stats(s, me.id);
  return (
    <>
      <div className="profileHead panel row between wrap">
        <div className="row">
          <i className="avatar">{me.name[0]}</i>
          <div>
            <h2>{me.name}</h2>
            <p>
              {team?.name ? "تیم " + team.name : "هنرجو"} ‌ · ‌ سطح{" "}
              {fa(v.level)}
            </p>
          </div>
        </div>
        <button className="ghost" onClick={() => go("کارنامهٔ رشد")}>
          <Trophy size={18} />
          کارنامهٔ من
        </button>
      </div>
      <Metrics
        items={[
          ["سطح", v.level],
          ["امتیاز", v.xp],
          ["میانگین از ۲۰", v.grade],
          ["پیشرفت", v.percent + "٪"],
        ]}
      />
      <div className="two">
        <div className="panel stack">
          <h3>تأیید مرحله‌های تیم</h3>
          {gateNames.map((name, i) => {
            const g = team?.gates.find((x) => x.number === i + 1);
            return (
              <div key={i}>
                <div className="row between">
                  <b>
                    {fa(i + 1)}. {name}
                  </b>
                  {g ? <Status value={g.status} /> : <small>بررسی نشده</small>}
                </div>
                <p>{g?.note}</p>
                {g?.backup && <p>فیلمنامهٔ پشتیبان ‌ {g.backup}</p>}
                <Media id={g?.fileId} />
              </div>
            );
          })}
        </div>
        <div className="stack">
          <div className="panel stack">
            <h3>تیم {team?.name ?? "هنوز تعیین نشده"}</h3>
            {team && (
              <>
                <p>{team.project}</p>
                {s.people
                  .filter((p) => p.teamId === team.id)
                  .map((p) => (
                    <div className="row between" key={p.id}>
                      <b>{p.name}</b>
                      <small>{p.specialty}</small>
                    </div>
                  ))}
                <button className="ghost" onClick={() => go("اتاق تیم")}>
                  ورود به اتاق تیم <ArrowLeft />
                </button>
              </>
            )}
          </div>
          <div className="panel stack">
            <h3>نشان‌ها و امتیازها</h3>
            {!v.awards.length && <Empty>هنوز نشانی ثبت نشده است.</Empty>}
            {v.awards.map((a) => (
              <div className="row" key={a.id}>
                <Medal className="goldText" />
                {a.badge} ‌ {fa(a.xp)} امتیاز ‌ · ‌ {a.reason}
              </div>
            ))}
          </div>
        </div>
      </div>
      <button className="lineItem" onClick={() => go("تقویم آموزشی")}>
        <CalendarDays size={18} />
        تقویم کلاس و مهلت‌ها
        <ArrowLeft size={16} />
      </button>
    </>
  );
}
