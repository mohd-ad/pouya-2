"use client";
import { Slate } from "./art";
import { useState } from "react";
import {
  Lightbulb,
  Network,
  Feather,
  FileCheck2,
  Palette,
  Globe2,
  Layers3,
  Boxes,
  Camera,
  LayoutPanelTop,
  ImagePlay,
  Images,
  WandSparkles,
  ScanLine,
  AudioLines,
  Mic2,
  Scissors,
  Film,
  Video,
  Clapperboard,
  SlidersHorizontal,
  MonitorPlay,
  MessagesSquare,
  Trophy,
  Check,
  LockKeyhole,
  Clock3,
  Flag,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  List,
  Sun,
  RefreshCcw,
  Route,
  ClipboardCheck,
} from "lucide-react";
import { fa, gates, gateNames, date, statusNames } from "@/lib/shared";
import {
  num,
  useStudio,
  Lesson,
  Modal,
  Status,
  stats,
  Empty,
  Tabs,
} from "./ui";

const chapters = [
  "از ایده تا جهان‌سازی",
  "از طراحی تا تصویر",
  "از تصویر تا آنیماتیک",
  "از حرکت تا اکران",
];
const symbols = [
  Lightbulb,
  Network,
  Feather,
  FileCheck2,
  Palette,
  Globe2,
  Layers3,
  Boxes,
  Camera,
  LayoutPanelTop,
  ImagePlay,
  Images,
  WandSparkles,
  ScanLine,
  AudioLines,
  Mic2,
  Scissors,
  Film,
  Video,
  Clapperboard,
  SlidersHorizontal,
  MonitorPlay,
  MessagesSquare,
  Trophy,
];
export function usePath() {
  const { s, team, me, drafts } = useStudio();
  const find = (number: number) => s.lessons.find((l) => l.number === number);
  const sub = (l: Lesson) =>
    s.submissions.find((x) => x.lesson === l.number && x.userId === me.id);
  const state = (l: Lesson) =>
    !l.open ? "locked" : (sub(l)?.status ?? "open");
  const hasDraft = (l: Lesson) =>
    drafts.has(me.id + "-" + l.number + "-" + (sub(l)?.updated || "new"));
  const active =
    s.lessons.find((l) => ["revision", "rejected"].includes(state(l))) ??
    s.lessons.find((l) => l.open && state(l) !== "approved" && hasDraft(l)) ??
    s.lessons.find((l) => state(l) === "open") ??
    s.lessons.find((l) => state(l) === "pending");
  const blocker = (l: Lesson) =>
    gates.findIndex(
      (n, i) =>
        n < l.number &&
        !team?.gates.some((g) => g.number === i + 1 && g.status === "approved"),
    );
  return { state, active, find, blocker, sub, hasDraft };
}
function Station({
  l,
  current,
  status,
  onClick,
}: {
  l: Lesson;
  current: boolean;
  status: string;
  onClick: () => void;
}) {
  const Symbol = symbols[l.number - 1],
    Icon =
      status === "locked"
        ? LockKeyhole
        : status === "pending"
          ? Clock3
          : status === "approved"
            ? Check
            : status === "open"
              ? null
              : RefreshCcw;
  const label = l.shortTitle || l.title;
  return (
    <button
      className={`lesson station is-${status} ${current ? "current" : ""}`}
      aria-label={`جلسهٔ ${fa(l.number)}، ${label}، ${statusNames[status]}`}
      aria-current={current ? "step" : undefined}
      onClick={onClick}
    >
      <span className="island">
        <svg className="islandFace" viewBox="0 0 116 88" aria-hidden="true">
          <path
            fill="var(--edge)"
            d="M4 35 Q4 27 17 20 L41 8 Q58 0 75 8 L99 20 Q112 27 112 35 V49 Q112 59 99 66 L75 79 Q58 88 41 79 L17 66 Q4 59 4 49 Z"
          />
          <path
            fill="var(--face)"
            d="M17 19 L41 6 Q58 -2 75 6 L99 19 Q125 34 99 50 L75 63 Q58 72 41 63 L17 50 Q-9 34 17 19Z"
          />
          <path
            d="M9 29 Q12 24 20 20 L43 8 Q58 1 73 8 L96 20"
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
            opacity=".27"
            strokeLinecap="round"
          />
        </svg>
        <Symbol className="stationIcon" strokeWidth={2.8} size={33} />
        {Icon && (
          <span className="stamp">
            <Icon size={15} />
          </span>
        )}
        {l.gate && (
          <span className="gateFlag">
            <Flag size={14} fill="currentColor" />
            {fa(l.gate)}
          </span>
        )}
      </span>
      <span className="nodeLabel">
        <small>
          جلسهٔ {fa(l.number)}
          {status !== "open"
            ? " · " + statusNames[status]
            : current
              ? " · اکنون"
              : ""}
        </small>
        <b>{label}</b>
      </span>
      <ChevronLeft className="nodeArrow" size={17} />
    </button>
  );
}
export function Roadmap() {
  const { s, me, open, go } = useStudio(),
    v = stats(s, me.id);
  const { state, active, hasDraft } = usePath();
  const focus = active ?? s.lessons.findLast((l) => l.open);
  const [chapter, setChapter] = useState(
      Math.floor(((focus?.number ?? 1) - 1) / 6),
    ),
    [index, show] = useState(false),
    [filter, setFilter] = useState("همه");
  const list = s.lessons.filter(
    (l) => Math.floor((l.number - 1) / 6) === chapter,
  );

  const mode = active ? state(active) : null;
  function enter(l: Lesson) {
    show(false);
    open(
      l.number,
      l.open && (hasDraft(l) || state(l) !== "open")
        ? "تمرین و تحویل"
        : "منابع",
    );
  }
  function jump(i: number) {
    setChapter(i);
    show(false);
    window.scrollTo(0, 0);
  }

  const complete = s.lessons.length > 0 && v.done === s.lessons.length;
  const pending = mode === "pending",
    revision = mode === "revision" || mode === "rejected";
  const waiting = s.lessons.find((l) => !l.open);
  const draft = active && hasDraft(active);
  const call = draft
    ? "ادامهٔ تمرین"
    : pending
      ? "دیدن پاسخ من"
      : revision
        ? "اصلاح تکلیف"
        : active
          ? "شروع جلسه"
          : complete
            ? "دیدن کارنامه"
            : waiting
              ? "دلیل بسته بودن جلسه"
              : "اطلاعیه‌ها";
  const resume = () =>
    active
      ? open(active.number, mode === "open" && !draft ? "درس" : "تمرین و تحویل")
      : complete
        ? go("کارنامهٔ رشد")
        : waiting
          ? enter(waiting)
          : go("اطلاعیه‌ها");
  const all = s.lessons.filter(
    (l) =>
      filter === "همه" ||
      (filter === "در دسترس"
        ? l.open
        : filter === "تکمیل‌شده"
          ? state(l) === "approved"
          : ["revision", "rejected"].includes(state(l))),
  );
  return (
    <>
      <section className="focusCard">
        <div>
          <span className="eyebrow">
            {draft
              ? "تمرین ناتمام"
              : active
                ? pending
                  ? "در انتظار بررسی"
                  : revision
                    ? "نیاز به اصلاح"
                    : "جلسهٔ " +
                      fa(active.number) +
                      " از " +
                      fa(s.lessons.length)
                : "مسیر یادگیری"}
          </span>
          <h2>
            {active?.shortTitle ||
              active?.title ||
              (complete ? "دوره را به پایان رساندی!" : "جلسهٔ دیگری باز نیست")}
          </h2>
          {active && (
            <p>
              {revision || pending
                ? "جلسهٔ " + fa(active.number)
                : "هفتهٔ " + fa(active.week)}
              {active.scheduledAt && " · " + date(active.scheduledAt)}
            </p>
          )}
          <button className="btn" onClick={resume}>
            {call}
            <ArrowLeft size={18} />
          </button>
        </div>
        <Slate />
      </section>
      <section className="courseMap">
        <div className="roadHead">
          <h2>
            {chapters[chapter]}
            <small>بخش {fa(chapter + 1)} از ۴</small>
          </h2>
          <button className="link" onClick={() => show(true)}>
            <List size={18} />
            همهٔ جلسات
          </button>
        </div>
        <div className="routeGrid">
          <svg
            className="routeInk"
            viewBox="0 0 600 200"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {[
              "M500 0 Q400 -42 300 0",
              "M300 0 Q200 42 100 0",
              "M100 0 C-15 -25 -15 225 100 200",
              "M100 200 Q200 158 300 200",
              "M300 200 Q400 242 500 200",
            ].map((d, i) =>
              list[i + 1] ? (
                <path
                  key={i}
                  d={d}
                  className={list[i + 1].open ? "" : "faded"}
                  vectorEffect="non-scaling-stroke"
                />
              ) : null,
            )}
          </svg>
          {list.map((l, i) => (
            <div
              className={"stop stop" + i + (!list[i + 1]?.open ? " faded" : "")}
              key={l.number}
            >
              {i < list.length - 1 && (
                <svg
                  className="thread"
                  viewBox="0 0 80 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d={
                      i % 2
                        ? "M52 0 C52 52 24 48 24 100"
                        : "M24 0 C24 52 52 48 52 100"
                    }
                  />
                </svg>
              )}
              <Station
                l={l}
                status={state(l)}
                current={active?.number === l.number}
                onClick={() => enter(l)}
              />
            </div>
          ))}
        </div>
        {!list.length && <Empty>هنوز جلسه‌ای در این بخش ثبت نشده است.</Empty>}
        {list.some((l) => l.number === 16) && (
          <button className="holiday" onClick={() => go("کتابخانه", "16")}>
            <Sun />
            نوروز پس از جلسهٔ ۱۶ ‌ · ‌ مرور پریمیر
            <ChevronLeft />
          </button>
        )}
        <div className="roadFoot">
          <button disabled={chapter === 0} onClick={() => jump(chapter - 1)}>
            <ChevronRight size={17} />
            قبلی
          </button>
          <div>
            <small>
              {fa(v.done)} از {fa(s.lessons.length)} جلسه تأیید شده
            </small>
            <progress
              value={v.done}
              max={s.lessons.length || 24}
              aria-label="پیشرفت دوره"
            />
          </div>
          <button disabled={chapter === 3} onClick={() => jump(chapter + 1)}>
            بعدی
            <ChevronLeft size={17} />
          </button>
        </div>
      </section>
      {index && (
        <Modal title="همهٔ جلسه‌ها" close={() => show(false)}>
          <Tabs
            active={filter}
            set={setFilter}
            items={["همه", "در دسترس", "نیاز به اصلاح", "تکمیل‌شده"]}
          />
          {!all.length && <Empty>جلسه‌ای با این وضعیت پیدا نشد.</Empty>}
          {chapters.map((c, i) => {
            const items = all.filter(
              (l) => Math.floor((l.number - 1) / 6) === i,
            );
            return (
              !!items.length && (
                <div className="indexGroup" key={c}>
                  <button
                    className="row between indexHead"
                    onClick={() => jump(i)}
                  >
                    <b>
                      گام‌های {fa(i * 3 + 1)} تا {fa(i * 3 + 3)} ‌ · ‌ {c}
                    </b>
                    <span className="row">
                      <Route size={16} />
                      نقشه
                    </span>
                  </button>
                  {items.map((l) => (
                    <button
                      key={l.number}
                      className="indexItem"
                      onClick={() => enter(l)}
                    >
                      <b>{num(l.number)}</b>
                      <span>{l.shortTitle || l.title}</span>
                      <Status value={state(l)} />
                    </button>
                  ))}
                </div>
              )
            );
          })}
        </Modal>
      )}
    </>
  );
}
export function Missions() {
  const { s, open, go } = useStudio(),
    { state, sub } = usePath();
  const tabs = ["انجام‌دادنی", "در بررسی", "تأییدشده"];
  const [tab, set] = useState(tabs[0]);
  const groups = tabs.map((_, i) =>
    s.lessons
      .filter(
        (l) =>
          l.open &&
          (i === 0
            ? ["open", "revision", "rejected"].includes(state(l))
            : state(l) === (i === 1 ? "pending" : "approved")),
      )
      .sort(
        (a, b) => Number(state(a) === "open") - Number(state(b) === "open"),
      ),
  );
  const i = tabs.indexOf(tab);
  return (
    <>
      <Tabs items={tabs} active={tab} set={set} />
      {groups[i].length > 0 ? (
        <div className="listPane">
          {groups[i].map((l) => {
            const x = sub(l),
              Icon = symbols[l.number - 1];
            return (
              <button
                key={l.number}
                className="lineItem task"
                onClick={() => open(l.number, "تمرین و تحویل")}
              >
                <i className="tileIcon">
                  <Icon size={21} />
                </i>
                <span className="rowCopy">
                  <small>
                    جلسهٔ {fa(l.number)}
                    {x?.grade != null
                      ? " · نمره " + fa(x.grade) + " از ۲۰"
                      : ""}
                  </small>
                  <b>{l.shortTitle || l.title}</b>
                  {x?.note && <span className="excerpt">{x.note}</span>}
                  {i === 0 &&
                    s.events
                      .filter(
                        (e) => e.lesson === l.number && e.kind === "homework",
                      )
                      .map((e) => (
                        <small className="goldText" key={e.id}>
                          مهلت {e.title} · {date(e.at)}
                        </small>
                      ))}
                </span>
                {x && i === 0 ? <span className="goldText">اصلاح</span> : null}
                <ChevronLeft size={18} />
              </button>
            );
          })}
        </div>
      ) : (
        <Empty>
          {
            [
              "فعلاً تکلیفی برای انجام نداری.",
              "هیچ تکلیفی منتظر بررسی نیست.",
              "تکلیف‌های تأییدشده‌ات اینجا نمایش داده می‌شوند.",
            ][i]
          }
        </Empty>
      )}
      <button className="lineItem extra" onClick={() => go("فرم‌های من")}>
        <ClipboardCheck />
        <span className="rowCopy">
          <b>فرم‌های دوره</b>
          <small>سنجش ورودی، گزارش هفتگی و ارزیابی</small>
        </span>
        <ChevronLeft size={18} />
      </button>
    </>
  );
}

export function LockedLesson({ locked }: { locked: Lesson }) {
  const { team, go, open } = useStudio();
  const { find, blocker } = usePath();
  const blocked = blocker(locked);
  const manual =
    (team?.access.find((a) => a.lesson === locked.number)?.mode ??
      locked.mode) === "locked";
  const prerequisite = blocked >= 0 ? find(gates[blocked]) : null;
  return (
    <article className="lessonPage stack">
      <button className="link" onClick={() => open(0)}>
        <ChevronRight size={17} />
        بازگشت
      </button>
      <section className="panel stack">
        <div className="lockNote">
          <LockKeyhole size={30} />
          <h2>{locked.shortTitle || locked.title}</h2>
          <p>
            {manual || blocked < 0
              ? "این جلسه هنوز باز نشده است. زمان باز شدن را در اطلاعیه‌ها ببین."
              : "برای باز شدن این جلسه، مدرس باید کار تیمت را در مرحلهٔ «" +
                gateNames[blocked] +
                "» در پایان جلسهٔ " +
                fa(gates[blocked]) +
                " تأیید کند."}
          </p>
        </div>
        {!manual && prerequisite?.open ? (
          <button
            className="btn nextSection"
            onClick={() => open(prerequisite.number, "تمرین و تحویل")}
          >
            دیدن تکلیف جلسهٔ {fa(prerequisite.number)}
            <ChevronLeft />
          </button>
        ) : (
          <button className="btn nextSection" onClick={() => go("اطلاعیه‌ها")}>
            دیدن اطلاعیه‌ها
            <ChevronLeft />
          </button>
        )}
      </section>
    </article>
  );
}
