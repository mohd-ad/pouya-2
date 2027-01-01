"use client";
import { useState, useRef } from "react";
import {
  ExternalLink,
  Folder,
  Printer,
  Pencil,
  UsersRound,
  SendHorizontal,
  Smile,
  Trash2,
  Plus,
  ChevronLeft,
  Trophy,
  AlertTriangle,
} from "lucide-react";
import {
  date,
  fa,
  axes,
  formNames,
  fields,
  folders,
  phases,
} from "@/lib/shared";
import {
  Person,
  Entry,
  useStudio,
  Team,
  Field,
  Form,
  Media,
  Save,
  Tabs,
  Empty,
  Upload,
  Modal,
  val,
  int,
  obj,
  person,
  teamName,
  stats,
} from "./ui";
import { Metrics } from "./course";
export function TeamSelect({
  id,
  set,
}: {
  id: number;
  set: (n: number) => void;
}) {
  const { s } = useStudio();
  return (
    <select
      value={id}
      onChange={(e) => set(+e.target.value)}
      aria-label="انتخاب تیم"
      className="fit"
    >
      {s.teams.map((t) => (
        <option key={t.id} value={t.id}>
          تیم {t.name}
        </option>
      ))}
    </select>
  );
}
export function Workspace() {
  const { s, admin, team } = useStudio();
  const [id, set] = useState(team?.id ?? s.teams[0]?.id);
  const t = admin ? s.teams.find((x) => x.id === id) : team;
  return (
    <>
      {admin && <TeamSelect id={id} set={set} />}
      {t ? (
        <Room t={t} key={t.id} />
      ) : (
        <Empty>پس از تشکیل تیم، این بخش در دسترس است.</Empty>
      )}
    </>
  );
}
function Room({ t }: { t: Team }) {
  const { s, me, admin, save } = useStudio();
  const tabs = ["گفت‌وگو", "گالری و پرامپت", "تقسیم نماها", "پوشهٔ ابری"];
  const [tab, set] = useState("وضعیت"),
    [v, reset] = useState(0);
  const index = tabs.indexOf(tab),
    members = s.people.filter((p) => p.teamId === t.id),
    kind = index === 0 ? "chat" : "gallery";
  const feed = s.entries.filter((x) => x.kind === kind && x.teamId === t.id);
  const count = t.shots.filter((x) => x.owner).length;
  const target = members.length === 3 ? 120 : 100;
  return (
    <>
      <div className="row between wrap teamHeading">
        <h2 className="row">
          <i className="tileIcon">
            <UsersRound size={20} />
          </i>
          تیم {t.name}
        </h2>
        <span className="row goldText">
          <Trophy size={18} />
          {fa(t.points)} امتیاز تیم
        </span>
      </div>
      <Tabs
        items={["وضعیت", tabs[2], tabs[0], tabs[1], tabs[3]]}
        active={tab}
        set={set}
      />
      {index === -1 && (
        <TeamHome
          t={t}
          members={members}
          target={target}
          count={count}
          manage={() => set(tabs[2])}
        />
      )}
      {index >= 0 && index < 2 && (
        <div className={index ? "stack" : "stack chatRoom"}>
          {index === 0 ? (
            <ChatBox teamId={t.id} />
          ) : (
            <Form
              className="panel"
              key={kind + v}
              on={async (d) => {
                if (
                  await save(
                    "entry",
                    {
                      kind,
                      target: t.id,
                      data: obj(d, ["text", "prompt"]),
                      fileId: val(d, "fileId"),
                    },
                    "ارسال شد",
                  )
                )
                  reset(v + 1);
              }}
            >
              <Field
                type="area"
                name="text"
                label="عنوان و توضیح اثر"
                rows={2}
                placeholder={"مثلاً کانسپت شخصیت اصلی"}
              />
              {index === 1 && (
                <Field type="area" name="prompt" label="پرامپت تولید اثر" />
              )}
              <div className="row between wrap">
                <Upload scope="team" teamId={t.id} />
                <Save>ثبت در گالری</Save>
              </div>
            </Form>
          )}
          {!feed.length && (
            <Empty>
              {index
                ? "اولین اثر تیم را به گالری اضافه کن."
                : "هنوز پیامی در این گفت‌وگو نیست."}
            </Empty>
          )}
          <div className={index ? "two" : "stack chatFeed"}>
            {feed.map((x) => (
              <div
                key={x.id}
                className={"panel stack " + (x.userId === me.id ? "mine" : "")}
              >
                <div className="row between">
                  <b>{person(s, x.userId)}</b>
                  <small>{date(x.created)}</small>
                </div>
                <p className="pre">{x.data.text}</p>
                <Media id={x.fileId} />
                {x.data.prompt && (
                  <div className="tint pre">
                    <b>پرامپت</b>
                    <p>{x.data.prompt}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {index === 2 && <Shots team={t} members={members} target={target} />}
      {index === 3 && (
        <div className="panel stack">
          {t.cloud && (
            <a href={t.cloud} target="_blank" rel="noreferrer" className="link">
              باز کردن پوشهٔ تیم
              <ExternalLink size={16} />
            </a>
          )}
          <h3>چک‌لیست تحویل پوشه‌ها</h3>
          <p>
            بعد از بارگذاری فایل‌ها در فضای ابری، پوشهٔ تکمیل‌شده را علامت بزنید.
          </p>
          {!t.cloud && (
            <small>سرپرست هنوز پیوند فضای ابری را ثبت نکرده است.</small>
          )}
          {folders.map((f) => (
            <label key={f} className="box row">
              <input
                type="checkbox"
                checked={t.checked.includes(f)}
                onChange={(e) =>
                  save("folders", {
                    teamId: t.id,
                    checked: e.target.checked
                      ? [...t.checked, f]
                      : t.checked.filter((x) => x !== f),
                  })
                }
              />
              <Folder size={17} className="goldText" />
              <b dir="ltr">{f}</b>
            </label>
          ))}
        </div>
      )}
      {index === -1 &&
        !admin &&
        s.entries
          .filter((e) => e.kind === "peer" && e.teamId === t.id && e.published)
          .map((e) => <EntryCard key={e.id} entry={e} />)}
    </>
  );
}

function TeamHome({
  t,
  members,
  target,
  count,
  manage,
}: {
  t: Team;
  members: Person[];
  target: number;
  count: number;
  manage: () => void;
}) {
  const { save, busy } = useStudio();
  const finished = t.shots.filter((x) => x.status === "نهایی").length;
  const total = t.shots.length,
    percent = total ? Math.round((finished * 100) / total) : 0;
  const [editor, set] = useState<number | null>(null);
  const task = t.tasks.find((x) => x.id === editor);
  const options: [number | string, string][] = [
    ["", "بدون مسئول"],
    ...members.map((m) => [m.id, m.name] as [number, string]),
  ];
  return (
    <>
      <div className="two teamOverview">
        <section className="panel stack teamSummary">
          <div className="row between">
            <h3>{t.project || "پروژهٔ تیم"}</h3>
            <small>{fa(target)} ثانیه</small>
          </div>
          <div className="progressLabel">
            <b>{fa(percent)}٪</b> از نماها نهایی شده
          </div>
          <progress aria-label="پیشرفت تولید" value={percent} max={100} />
          <div className="row between">
            <small>
              {fa(finished)} نمای نهایی از {fa(total)}
            </small>
            <small>{fa(total - finished)} نمای باقی‌مانده</small>
          </div>
          <button className="link" onClick={manage}>
            مدیریت نماها
            <ChevronLeft size={17} />
          </button>
        </section>
        <section className="panel stack">
          <div className="row between wrap">
            <h3>سهم اعضای تیم</h3>
            <small>{fa(total - count)} نما بدون مسئول</small>
          </div>
          {members.map((m) => {
            const assigned = t.shots.filter((x) => x.owner === m.id),
              p = count ? Math.round((assigned.length * 100) / count) : 0;
            return (
              <div key={m.id}>
                <div className="row between wrap">
                  <b>{m.name}</b>
                  <small>
                    {fa(assigned.length)} نما · {fa(p)}٪
                  </small>
                </div>
                <progress max="100" value={p} aria-label={"سهم " + m.name} />
              </div>
            );
          })}
          <small>سهم هر نفر از تعداد نماهای واگذارشده محاسبه می‌شود.</small>
        </section>
      </div>
      <section className="stack teamTasks">
        <div className="row between wrap">
          <h3>
            کارهای تیم ‌{" "}
            <small>
              {fa(t.tasks.filter((x) => x.done).length)} از {fa(t.tasks.length)}{" "}
              انجام شده
            </small>
          </h3>
          <button className="link" onClick={() => set(0)}>
            <Plus size={18} />
            کار جدید
          </button>
        </div>
        {editor !== null && (
          <Form
            key={editor}
            className="panel"
            on={async (d) => {
              if (
                await save("task", {
                  teamId: t.id,
                  id: task?.id,
                  title: val(d, "title"),
                  owner: int(d, "owner") || null,
                })
              )
                set(null);
            }}
          >
            <div className="filters">
              <Field
                name="title"
                label="عنوان کار"
                placeholder="مثلاً ضبط صدای راوی"
                required
                init={task?.title}
              />
              <Field
                name="owner"
                label="مسئول"
                options={options}
                init={task?.owner ?? ""}
              />
            </div>
            <div className="row wrap">
              <Save>ثبت کار</Save>
              <button className="ghost" type="button" onClick={() => set(null)}>
                انصراف
              </button>
              {task && (
                <button
                  type="button"
                  className="link danger"
                  onClick={async () => {
                    if (
                      confirm("این کار حذف شود؟") &&
                      (await save("removeTask", { id: task.id, teamId: t.id }))
                    )
                      set(null);
                  }}
                >
                  <Trash2 size={16} />
                  حذف
                </button>
              )}
            </div>
          </Form>
        )}
        {t.tasks.length ? (
          <div className="listPane">
            {[...t.tasks]
              .sort((a, b) => Number(a.done) - Number(b.done))
              .map((x) => (
                <div className="lineItem" key={x.id}>
                  <label className="taskTitle">
                    <input
                      type="checkbox"
                      checked={x.done}
                      disabled={busy}
                      onChange={() =>
                        save(
                          "task",
                          { id: x.id, done: !x.done, teamId: t.id },
                          "",
                        )
                      }
                    />
                    <span className="rowCopy">
                      <b
                        style={{
                          textDecoration: x.done ? "line-through" : "none",
                        }}
                      >
                        {x.title}
                      </b>
                      <small>
                        {members.find((m) => m.id === x.owner)?.name ||
                          "بدون مسئول"}
                      </small>
                    </span>
                  </label>
                  <button
                    className="icon"
                    aria-label={"ویرایش " + x.title}
                    onClick={() => set(x.id)}
                  >
                    <Pencil />
                  </button>
                </div>
              ))}
          </div>
        ) : (
          editor === null && (
            <Empty>
              با «کار جدید» یک کار تعریف کن و به خودت یا هم‌تیمی‌ات بسپار.
            </Empty>
          )
        )}
      </section>
      {t.cloud && (
        <a className="link" href={t.cloud} target="_blank" rel="noreferrer">
          پوشهٔ تیم
          <ExternalLink size={16} />
        </a>
      )}
    </>
  );
}
function ChatBox({ teamId }: { teamId: number }) {
  const { save, busy } = useStudio();
  const [smiles, show] = useState(false),
    [version, clear] = useState(0),
    [body, write] = useState(""),
    [file, attached] = useState("");
  const field = useRef<HTMLInputElement>(null);
  return (
    <Form
      className="chatComposer"
      on={async (d) => {
        if (!body.trim() && !file) return;
        if (
          await save(
            "entry",
            {
              kind: "chat",
              target: teamId,
              data: { text: body.trim() },
              fileId: val(d, "fileId"),
            },
            "",
          )
        ) {
          write("");
          attached("");
          clear((v) => v + 1);
          show(false);
          const feed = document.querySelector(".chatFeed");
          if (feed) feed.scrollTop = 0;
          requestAnimationFrame(() => field.current?.focus());
        }
      }}
    >
      {smiles && (
        <div className="emojiTray">
          {["👍", "👏", "😊", "✨", "🤝", "💡", "🎬", "❤️", "😂", "✅"].map(
            (e) => (
              <button
                type="button"
                key={e}
                onClick={() => {
                  write(body + e);
                  show(false);
                  field.current?.focus();
                }}
              >
                {e}
              </button>
            ),
          )}
        </div>
      )}
      <div className="chatBar">
        <button
          type="submit"
          className="sendChat"
          aria-label="ارسال پیام"
          disabled={busy || (!body.trim() && !file)}
        >
          <SendHorizontal size={23} fill="currentColor" />
        </button>
        <Upload
          key={version}
          compact
          scope="team"
          teamId={teamId}
          onFile={(id, name) => attached(name)}
        />
        <input
          type="text"
          name="text"
          aria-label="پیام"
          placeholder="پیام…"
          ref={field}
          value={body}
          onChange={(e) => write(e.target.value)}
          autoComplete="off"
          maxLength={12000}
        />
        <button
          type="button"
          aria-label="شکلک"
          aria-expanded={smiles}
          onClick={() => show(!smiles)}
        >
          <Smile size={22} />
        </button>
      </div>
    </Form>
  );
}
function Shots({
  team: t,
  members,
  target,
}: {
  team: Team;
  members: Person[];
  target: number;
}) {
  const { save, admin } = useStudio();
  const [shot, edit] = useState<Team["shots"][number] | null>(null);
  const total = t.shots.reduce((a, x) => a + x.seconds, 0);
  const locked =
    !admin && t.gates.some((g) => g.number === 5 && g.status === "approved");
  return (
    <>
      <div className="row between wrap">
        <b>
          مدت کل ‌ {fa(+total.toFixed(1))} از {fa(target)} ثانیه{" "}
          {locked && " • قفل شده"}
        </b>
        <select
          className="fit"
          aria-label="تعداد نما"
          value={t.shots.length}
          onChange={(e) =>
            save("resize", { teamId: t.id, count: +e.target.value })
          }
        >
          {[18, 19, 20, 21, 22].map((n) => (
            <option key={n} value={n}>
              {fa(n)} نما
            </option>
          ))}
        </select>
      </div>
      <div className="tableWrap shotTable">
        <table>
          <thead>
            <tr>
              {[
                "نما",
                "شرح",
                "نوع",
                "زاویه",
                "ثانیه",
                "مسئول",
                "وضعیت",
                "ویرایش",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.shots.map((x) => (
              <tr key={x.number}>
                <td>{fa(x.number)}</td>
                <td>{x.description || "—"}</td>
                <td>{x.type}</td>
                <td>{x.angle}</td>
                <td>{fa(x.seconds)}</td>
                <td>{members.find((p) => p.id === x.owner)?.name ?? "—"}</td>
                <td>{x.status}</td>
                <td>
                  <button
                    className="icon"
                    aria-label={"ویرایش نمای " + x.number}
                    onClick={() => edit(x)}
                  >
                    <Pencil />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {shot && (
        <Modal title={"نمای " + fa(shot.number)} close={() => edit(null)}>
          <Form
            on={async (d) => {
              if (
                await save("shot", {
                  teamId: t.id,
                  number: shot.number,
                  ...obj(d, ["description", "type", "angle", "status"]),
                  owner: int(d, "owner") || null,
                  seconds: int(d, "seconds"),
                })
              )
                edit(null);
            }}
          >
            <Field
              name="description"
              label="شرح نما"
              init={shot.description}
              type="area"
            />
            <div className="two">
              <Field name="type" label="نوع نما" init={shot.type} />
              <Field name="angle" label="زاویهٔ دوربین" init={shot.angle} />
              <Field
                name="seconds"
                label="مدت به ثانیه"
                type="number"
                init={shot.seconds}
                readOnly={locked}
                min={0}
                max={120}
              />
              <Field
                name="owner"
                label="مسئول"
                init={shot.owner}
                options={[
                  ["", "بدون مسئول"],
                  ...members.map((m) => [m.id, m.name] as [number, string]),
                ]}
              />
            </div>
            <Field
              name="status"
              label="وضعیت"
              options={phases}
              init={shot.status}
            />
            <Save />
          </Form>
        </Modal>
      )}
    </>
  );
}
export function Forms() {
  const { s, me, save, jump } = useStudio();
  const [tab, set] = useState(formNames[jump] || formNames.test),
    [v, reset] = useState(0);
  const kind = Object.keys(formNames).find((k) => formNames[k] === tab)!;
  const keys: Record<string, string[]> = {
    test: ["before", "want", "after", "frame1", "frame2", "frame3"],
    weekly: ["work", "challenge", "ethics", "idea"],
    peer: ["good1", "good2", "better"],
    growth: ["then", "now", "next"],
  };
  const lesson =
    kind === "peer" ? 23 : kind === "growth" ? 24 : kind === "test" ? 1 : 0;
  const open = !lesson || s.lessons.find((l) => l.number === lesson)?.open;
  const archive = s.entries.filter(
    (x) => x.userId === me.id && x.kind === kind,
  );
  const ref = s.resources.find((r) => r.code === "پ-۰۲");
  return (
    <>
      <Tabs items={Object.values(formNames)} active={tab} set={set} />
      {!open ? (
        <Empty>این فرم با باز شدن جلسهٔ {fa(lesson)} فعال می‌شود.</Empty>
      ) : (
        <Form
          key={kind + v}
          className="panel"
          on={async (d) => {
            const data = {
              ...obj(d, keys[kind]),
              ...(kind === "weekly"
                ? { week: int(d, "week"), share: int(d, "share") }
                : {}),
            };
            if (
              await save(
                "entry",
                {
                  kind,
                  data,
                  fileId: val(d, "fileId"),
                  target: int(d, "target") || undefined,
                },
                "فرم ثبت شد.",
              )
            )
              reset(v + 1);
          }}
        >
          <h2>{tab}</h2>
          {kind === "test" && (
            <>
              <p>
                سه تصویر بدون متن تمرین ورودی را ببین و به سه پرسش اول پاسخ بده.
                سپس موقعیت دوخطی مدرس را در سه قاب توصیف کن یا هر سه طرح را در
                یک فایل بفرست.
              </p>
              {!ref?.fileId && !ref?.url && (
                <p className="tint">
                  تصویرها هنوز در سایت نیستند. اگر آن‌ها را در کلاس ندیده‌ای، از
                  سرپرست بخواه به تو نشان بدهد.
                </p>
              )}
              <Media id={ref?.fileId} />
              {ref?.url && (
                <a
                  className="link"
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  دیدن تصویرهای سنجش
                </a>
              )}
            </>
          )}
          {kind === "weekly" && (
            <div className="two">
              <Field
                name="week"
                label="هفتهٔ تقویمی"
                required
                options={Array.from(
                  { length: 14 },
                  (_, i) => [i + 1, fa(i + 1)] as [number, string],
                )}
              />
              <Field
                name="share"
                type="number"
                label="درصد مشارکت من"
                init={50}
                min={0}
                max={100}
                required
              />
            </div>
          )}
          {kind === "peer" && (
            <>
              {s.teams
                .filter((t) => t.id !== me.teamId && t.screeningId)
                .map((t) => (
                  <div className="box stack" key={t.id}>
                    <b>
                      {t.name} ‌ · ‌ {t.project}
                    </b>
                    <Media id={t.screeningId} />
                  </div>
                ))}
              <p>
                پس از تماشای اثر در کلاس یا این صفحه، دو نقطهٔ قوت و یک پیشنهاد
                بنویس. نقد فقط با تأیید سرپرست به تیم سازنده می‌رسد.
              </p>
              <Field
                name="target"
                label="تیم سازنده"
                options={[
                  ["", "انتخاب کنید"],
                  ...s.teams
                    .filter((t) => t.id !== me.teamId)
                    .map(
                      (t) =>
                        [t.id, t.name + " • " + t.project] as [number, string],
                    ),
                ]}
                required
              />
            </>
          )}
          {keys[kind].map((k) => (
            <Field
              key={k}
              name={k}
              label={fields[k]}
              type="area"
              rows={2}
              required={!k.startsWith("frame") && k !== "idea"}
            />
          ))}
          {kind === "test" && <Upload />}
          <Save>ثبت فرم</Save>
        </Form>
      )}
      <h3>تاریخچهٔ {tab}</h3>
      {!archive.length && <Empty />}
      {archive.map((e) => (
        <EntryCard key={e.id} entry={e} />
      ))}
    </>
  );
}
export function imbalance(x: Entry, count: number) {
  return (
    x.kind === "weekly" &&
    Math.abs(Number(x.data.share) - 100 / (count || 2)) > 15
  );
}
export function EntryCard({ entry: x }: { entry: Entry }) {
  const { s, admin, save } = useStudio();
  const member = s.people.find((p) => p.id === x.userId);
  return (
    <div className="panel stack">
      <div className="row between wrap">
        <h3>
          {formNames[x.kind]} ‌ · ‌ {person(s, x.userId)}
        </h3>
        <small>{date(x.created)}</small>
      </div>
      {x.kind === "peer" && (
        <b>
          برای تیم {teamName(s, x.teamId)} ‌ · ‌{" "}
          {x.published ? "منتشر شده" : "در انتظار تأیید"}
        </b>
      )}
      {admin &&
        imbalance(
          x,
          s.people.filter((p) => p.teamId === member?.teamId).length,
        ) && (
          <b className="row goldText">
            <AlertTriangle size={17} />
            نیاز به بررسی سهم کار
          </b>
        )}
      {Object.entries(x.data).map(
        ([k, v]) =>
          v !== "" && (
            <div key={k}>
              <small>{fields[k] || k}</small>
              <p className="pre">{typeof v === "number" ? fa(v) : v}</p>
            </div>
          ),
      )}
      <Media id={x.fileId} />
      {admin && x.kind === "peer" && (
        <button
          className="ghost"
          onClick={() => save("publish", { id: x.id, published: !x.published })}
        >
          {x.published ? "توقف نمایش" : "تأیید و نمایش به تیم"}
        </button>
      )}
    </div>
  );
}
export function Report({ user: p }: { user: Person }) {
  const { s } = useStudio(),
    v = stats(s, p.id);
  return (
    <article className="panel stack report">
      <div className="row between wrap">
        <h2>کارنامهٔ رشد ‌ · ‌ {p.name}</h2>
        <button className="ghost" onClick={() => window.print()}>
          <Printer size={16} />
          چاپ یا PDF
        </button>
      </div>
      <p>
        هوش مصنوعی پویا+نو ۲ ‌ • ‌ {teamName(s, p.teamId)} ‌ • ‌ {p.specialty}
      </p>
      <Metrics
        items={[
          ["جلسهٔ تأیید شده", v.done],
          ["میانگین از ۲۰", v.grade],
          ["امتیاز", v.xp],
          ["سطح", v.level],
        ]}
      />
      {axes.map((a, i) => (
        <div className="row between" key={a}>
          <b>{a}</b>
          <span>{fa(p.axes[i] ?? "—")} از ۵</span>
        </div>
      ))}
      <h3>نظر سرپرست</h3>
      <p className="pre">{p.review || "هنوز ارزیابی نهایی ثبت نشده است."}</p>
      <h3>کارگروه‌های پیشنهادی</h3>
      <p>{p.talents.join("، ") || "—"}</p>
      <h3>نشان‌ها</h3>
      <p>
        {v.awards
          .map((a) => a.badge)
          .filter(Boolean)
          .join("، ") || "—"}
      </p>
      {s.entries
        .filter((x) => x.kind === "growth" && x.userId === p.id)
        .slice(0, 1)
        .map((x) => (
          <EntryCard key={x.id} entry={x} />
        ))}
    </article>
  );
}
