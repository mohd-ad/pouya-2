"use client";
import { useCallback, useEffect, useRef, useState, FormEvent } from "react";
import { MotionConfig, motion } from "framer-motion";
import {
  Sun,
  Moon,
  ArrowLeft,
  Clapperboard,
  UserRound,
  Eye,
  EyeOff,
  KeyRound,
  Route,
  Target,
  Play,
  Sparkles,
  Shapes,
  Trophy,
  Lightbulb,
  Users,
  PanelsTopLeft,
  FolderOpen,
  MessagesSquare,
  ClipboardList,
  Settings,
  LogOut,
  Ellipsis,
  House,
  Bell,
  Medal,
  BookOpen,
  CalendarDays,
  Inbox,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";
import {
  Studio,
  useStudio,
  Draft,
  api,
  Data,
  stats,
  Field,
  Form,
  Save,
  val,
  Modal,
} from "@/components/ui";
import { LessonPage, Resources, Overview, Notices } from "@/components/course";
import { Calendar } from "@/components/calendar";
import { Roadmap, Missions } from "@/components/path";
import { Workspace, Forms, Report } from "@/components/workspace";
import {
  Admin,
  LessonsAdmin,
  People,
  Review,
  Evaluation,
} from "@/components/admin";
import { fa, latin } from "@/lib/shared";

function Logo() {
  return (
    <div className="logo">
      <i>
        <Clapperboard size={25} />
      </i>
      <div>
        پویا<span>+</span>نو <span>۲</span>
        <small>استودیوی انیمیشن متمم</small>
      </div>
    </div>
  );
}
function Login({
  reload,
  toggle,
}: {
  reload: () => Promise<void>;
  toggle: React.ReactNode;
}) {
  const [show, see] = useState(false),
    [msg, alert] = useState(""),
    [wait, busy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    busy(true);
    alert("");
    const d = new FormData(e.currentTarget);
    try {
      await api("login", {
        login: latin(val(d, "login")),
        password: val(d, "password"),
      });
      await reload();
    } catch (x) {
      alert(x instanceof Error ? x.message : "ارتباط با سرور برقرار نشد.");
    } finally {
      busy(false);
    }
  }
  return (
    <div className="login">
      <main>
        <div className="sign">
          <header className="row between">
            <Logo />
            {toggle}
          </header>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="loginform"
          >
            <h1>ورود به استودیو</h1>
            <form onSubmit={submit} className="stack">
              <label>
                کد هنرجو یا نام کاربری
                <div className="inside">
                  <UserRound />
                  <input
                    name="login"
                    autoComplete="username"
                    placeholder="کد کلاس، کد ملی یا نام کاربری"
                    required
                  />
                </div>
              </label>
              <label>
                رمز عبور
                <div className="inside">
                  <KeyRound />
                  <input
                    name="password"
                    autoComplete="current-password"
                    type={show ? "text" : "password"}
                    placeholder="رمز عبور شما"
                    required
                  />
                  <button
                    type="button"
                    aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"}
                    onClick={() => see(!show)}
                  >
                    {show ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </label>
              {msg && (
                <p role="alert" className="danger">
                  {msg}
                </p>
              )}
              <button disabled={wait} className="btn">
                {wait ? "در حال ورود…" : "ورود"}
                <ArrowLeft size={20} />
              </button>
            </form>
          </motion.div>
          <small className="muted">
            رمز را فراموش کرده‌اید؟ از سرپرست دوره کمک بگیرید.
          </small>
        </div>
        <section className="poster">
          <div className="frame">
            <div className="loginIntro">
              <span className="kicker">
                <Sparkles size={16} /> کارگاه انیمیشن با هوش مصنوعی
              </span>
              <h2>
                از ایده تا <em>اکران</em>
              </h2>
              <p>انیمیشن ۱۰۰ ثانیه‌ای خودت را بساز</p>
            </div>
            <div className="badgeArt" aria-hidden="true">
              <div className="orbit o1" />
              <div className="orbit o2" />
              <div className="reelLogo">
                <div className="reelDisk leftDisk" />
                <div className="reelDisk rightDisk" />
                <div className="hood" />
                <div className="cameraBody">
                  <Play size={65} fill="currentColor" />
                  <b />
                </div>
              </div>
              <i className="floatIcon spark1">
                <Lightbulb />
              </i>
              <i className="floatIcon spark2">
                <Shapes />
              </i>
              <i className="floatIcon spark3">
                <Trophy />
              </i>
              <Sparkles className="spark4" />
              <Sparkles className="spark5" />
            </div>
            <div className="row film">
              <b>۱۲ گام</b>
              <i />
              <b>۲۴ جلسه</b>
              <i />
              <b>یک فیلم کوتاه</b>
            </div>
          </div>
        </section>{" "}
      </main>
    </div>
  );
}
const studentNav = [
  ["نقشهٔ راه", Route],
  ["داشبورد من", PanelsTopLeft],
  ["اتاق تیم", MessagesSquare],
  ["فرم‌های من", ClipboardList],
  ["کتابخانه", FolderOpen],
  ["اطلاعیه‌ها", Bell],
  ["کارنامهٔ رشد", Medal],
  ["ماموریت‌ها", Target],
  ["تقویم آموزشی", CalendarDays],
] as const;
const adminNav = [
  ["داشبورد سرپرست", House],
  ["طرح درس و دسترسی", BookOpen],
  ["هنرجویان و تیم‌ها", Users],
  ["تکالیف و گیت‌ها", Inbox],
  ["ارزیابی و فرم‌ها", ClipboardList],
  ["اتاق تیم‌ها", MessagesSquare],
  ["کتابخانه", FolderOpen],
  ["اطلاعیه و تقویم", Bell],
  ["تقویم آموزشی", CalendarDays],
] as const;
const supportNav = [
  ["تکالیف و گیت‌ها", Inbox],
  ["جلسه‌ها", BookOpen],
  ["تقویم آموزشی", CalendarDays],
  ["اطلاعیه‌ها", Bell],
] as const;
function SupportLessons() {
  const { s, open } = useStudio();
  return (
    <div className="listPane">
      {s.lessons.map((l) => (
        <button
          className="lineItem"
          key={l.number}
          onClick={() => open(l.number, "تمرین و تحویل")}
        >
          <span className="rowCopy">
            <small>جلسهٔ {fa(l.number)}</small>
            <b>{l.shortTitle || l.title}</b>
          </span>
          <ArrowLeft size={17} />
        </button>
      ))}
    </div>
  );
}
export default function App() {
  const [s, set] = useState<Data | null | undefined>(undefined),
    [light, theme] = useState(false),
    [page, nav] = useState(""),
    [drawer, menu] = useState(false),
    [lesson, chooseLesson] = useState(0),
    [startTab, setStartTab] = useState("درس"),
    [jump, setJump] = useState(""),
    [seen, mark] = useState(0),
    [password, pass] = useState(false),
    [busy, wait] = useState(false),
    [toast, tell] = useState<{ text: string; bad: boolean } | null>(null);
  const drafts = useRef(new Map<string, Draft>());
  const request = useRef(0);
  const prev = useRef<{ id: number; xp: number; gates: number } | null>(null);
  const reload = useCallback(async () => {
    const n = ++request.current;
    try {
      const data = await api("state");
      if (n === request.current) {
        const student = data.people.find(
          (p: Data["people"][number]) => p.id === data.me,
        );
        const value = stats(data, data.me);
        const total =
          data.teams
            .find((t: Data["teams"][number]) => t.id === student.teamId)
            ?.gates.filter(
              (g: Data["teams"][number]["gates"][number]) =>
                g.status === "approved",
            ).length ?? 0;
        const old = prev.current;
        if (old?.id === data.me && old && student.role === "student") {
          if (total > old.gates)
            tell({
              text: "گیت تازه‌ای تأیید شد. مسیرت را ادامه بده!",
              bad: false,
            });
          else if (value.xp > old.xp)
            tell({
              text: fa(value.xp - old.xp) + " امتیاز جدید گرفتی!",
              bad: false,
            });
        }
        prev.current = { id: data.me, xp: value.xp, gates: total };
        set(data);
      }
    } catch (e) {
      if (n !== request.current) return;
      if ((e as { status: number }).status !== 401)
        tell({
          text: "دریافت اطلاعات ناموفق بود. اتصال به سرور و اجرای setup را بررسی کنید.",
          bad: true,
        });
      prev.current = null;
      set(null);
      nav("");
      drafts.current.clear();
      chooseLesson(0);
      setJump("");
      pass(false);
      menu(false);
    }
  }, []);
  useEffect(() => {
    theme(localStorage.theme === "light");
    void reload();
  }, [reload]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => tell(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!s) return;
    const t = setInterval(
      () => {
        if (
          document.visibilityState === "visible" &&
          !document.querySelector("dialog[open]") &&
          !busy
        )
          void reload();
      },
      page.startsWith("اتاق") ? 6000 : 45000,
    );
    return () => clearInterval(t);
  }, [!!s, page, busy, reload]);
  const error = (text: string) => tell({ text, bad: true });
  function open(n: number, tab = "منابع") {
    if (!n) {
      if (history.state?.lessonId) history.back();
      else {
        chooseLesson(0);
        nav("");
        setJump("");
        history.replaceState(null, "", "/");
        window.scrollTo(0, 0);
      }
      return;
    }
    const section = tab === "تمرین و تحویل" ? "tasks" : "resources";
    history.pushState(
      { studioPage: page, context: jump, lessonId: n },
      "",
      "/lessons/" + n + "?tab=" + section,
    );
    chooseLesson(n);
    setStartTab(section);
    menu(false);
    window.scrollTo(0, 0);
  }
  function go(p: string, context = "") {
    nav(p);
    setJump(context);
    menu(false);
    chooseLesson(0);
    if (lesson || p !== page || context !== jump || history.state?.lessonId) {
      const transient =
        (["تکالیف و گیت‌ها", "طرح درس و دسترسی"].includes(p) &&
          Number(context) > 0) ||
        context === "add";
      history.pushState(
        { studioPage: p, context: transient ? "" : context },
        "",
        "/#" + encodeURIComponent(p),
      );
    }
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (!s) return;
    const role = s.people.find((p) => p.id === s.me)?.role;
    const allowed =
      role === "admin"
        ? adminNav
        : role === "support"
          ? supportNav
          : studentNav;
    const sync = () => {
      let p = "";
      try {
        p = decodeURIComponent(location.hash.slice(1));
      } catch {}
      const id =
        Number(location.pathname.match(/^\/lessons\/(\d+)\/?$/)?.[1]) || 0;
      if (id) p = history.state?.studioPage || "";
      nav(allowed.some(([name]) => name === p) ? p : "");
      setJump(
        history.state?.studioPage === p ? (history.state?.context ?? "") : "",
      );
      menu(false);
      pass(false);
      chooseLesson(id);
      setStartTab(
        new URLSearchParams(location.search).get("tab") || "resources",
      );
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [s?.me]);
  useEffect(() => {
    if (!s) return;
    const key = "pouya:seen:" + s.me;
    if (page === "اطلاعیه‌ها" || page === "اطلاعیه و تقویم")
      localStorage.setItem(key, String(s.notices[0]?.id ?? 0));
    mark(Number(localStorage.getItem(key) ?? 0));
  }, [s?.me, page, s?.notices[0]?.id]);
  useEffect(() => {
    if (!drawer) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") menu(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [drawer]);
  async function save(op: string, data: unknown, message = "ذخیره شد") {
    wait(true);
    try {
      if (op === "import") {
        const r = await fetch("/api/import", {
          method: "POST",
          body: data as FormData,
          headers: { "X-Studio": "1" },
        });
        if (!r.ok) throw new Error((await r.json()).error);
      } else await api(op, data);
      if (op === "logout" || op === "password")
        history.replaceState(null, "", "/");
      await reload();
      if (message) tell({ text: message, bad: false });
      return true;
    } catch (e) {
      error(e instanceof Error ? e.message : "خطا در ذخیره‌سازی");
      return false;
    } finally {
      wait(false);
    }
  }
  const toggle = (
    <button
      className="icon"
      aria-label="تغییر پوسته"
      onClick={() => {
        localStorage.theme = light ? "dark" : "light";
        theme(!light);
      }}
    >
      {light ? <Moon /> : <Sun />}
    </button>
  );
  const toasty = toast && (
    <div role="status" className={"toast " + (toast.bad ? "bad" : "")}>
      {toast.bad ? <AlertCircle /> : <CheckCircle2 />}
      {toast.text}
    </div>
  );
  useEffect(() => {
    const dialog = document.querySelector("dialog[open]");
    const toastNode = document.querySelector(".toast");
    if (dialog && toastNode && toast) {
      const temp = toastNode.cloneNode(true) as HTMLElement;
      dialog.appendChild(temp);
      return () => temp.remove();
    }
  }, [toast]);
  if (!s)
    return (
      <div data-theme={light ? "light" : "dark"}>
        {toasty}
        {s === undefined ? (
          <div className="loading">
            <LoaderCircle className="animate-spin" />
          </div>
        ) : (
          <Login reload={reload} toggle={toggle} />
        )}
      </div>
    );
  const me = s.people.find((p) => p.id === s.me)!,
    team = s.teams.find((t) => t.id === me.teamId),
    admin = me.role === "admin",
    support = me.role === "support",
    links = admin ? adminNav : support ? supportNav : studentNav,
    current = page || links[0][0],
    summary = stats(s, me.id);
  const views = support
    ? [<Review />, <SupportLessons />, <Calendar />, <Notices />]
    : admin
      ? [
          <Admin />,
          <LessonsAdmin />,
          <People />,
          <Review />,
          <Evaluation />,
          <Workspace />,
          <Resources />,
          <Notices />,
          <Calendar />,
        ]
      : [
          <Roadmap />,
          <Overview />,
          <Workspace />,
          <Forms />,
          <Resources />,
          <Notices />,
          <Report user={me} />,
          <Missions />,
          <Calendar />,
        ];
  const at = links.findIndex(([title]) => title === current);
  const labels = support
    ? ["تکالیف", "جلسه‌ها", "تقویم", "اطلاعیه‌ها"]
    : admin
      ? [
          "خانه",
          "جلسه‌ها",
          "کلاس",
          "تکالیف",
          "ارزیابی",
          "اتاق تیم‌ها",
          "منابع",
          "اطلاعیه‌ها",
          "تقویم",
        ]
      : [
          "یادگیری",
          "پروفایل",
          "تیم من",
          "فرم‌های دوره",
          "منابع",
          "اطلاعیه‌ها",
          "کارنامه",
          "تکالیف",
          "تقویم",
        ];
  const primary = support ? [0, 1, 2, 3] : admin ? [0, 3, 1, 2] : [0, 7, 2, 4];
  const secondary = support ? [] : admin ? [8, 4, 5, 6] : [8, 3, 1, 6];
  function navGroup(order: number[]) {
    return order.map((i) => {
      const [dest, Icon] = links[i];
      return (
        <button
          key={dest}
          className={at === i ? "active picked" : ""}
          aria-current={at === i ? "page" : undefined}
          onClick={() => go(dest)}
        >
          <Icon aria-hidden="true" />
          {labels[i]}
          {admin &&
            i === 3 &&
            s?.submissions.some((x) => x.status === "pending") && (
              <b className="dot" />
            )}
        </button>
      );
    });
  }
  const account = (
    <div className="foot">
      <button
        onClick={() => {
          localStorage.theme = light ? "dark" : "light";
          theme(!light);
        }}
      >
        {light ? <Moon /> : <Sun />}
        {light ? "حالت تیره" : "حالت روشن"}
      </button>
      <button
        onClick={() => {
          menu(false);
          pass(true);
        }}
      >
        <Settings />
        تغییر رمز عبور
      </button>
      <button
        onClick={() => {
          menu(false);
          void save("logout", {}, "");
        }}
      >
        <LogOut />
        خروج از حساب
      </button>
    </div>
  );
  return (
    <MotionConfig reducedMotion="user">
      <Studio.Provider
        value={{
          s,
          me,
          team,
          admin,
          go,
          save,
          error,
          busy,
          open,
          drafts: drafts.current,
          startTab,
          jump,
        }}
      >
        <div
          data-theme={light ? "light" : "dark"}
          className={
            "shell " +
            (admin ? "adminShell" : "studentShell") +
            (at === 0 && !admin && !support ? " learning" : "")
          }
        >
          {toasty}

          <aside>
            <Logo />
            <nav aria-label="صفحه‌های اصلی">{navGroup(primary)}</nav>
            <nav aria-label="ابزارها">{navGroup(secondary)}</nav>
            {account}
          </aside>
          <div className="content">
            <header className="top">
              <div className="row">
                <i className="mobile brandMark">
                  <Clapperboard size={21} />
                </i>
                <h1>
                  {lesson ? "جلسهٔ " + fa(lesson) : labels[at] || labels[0]}
                </h1>
              </div>
              <div className="row">
                {!admin && !support && (
                  <button
                    className="row reward"
                    aria-label="امتیاز و پروفایل"
                    onClick={() => go("داشبورد من")}
                  >
                    <span className="xp">
                      <i className="coin">
                        <Play size={10} fill="currentColor" />
                      </i>
                      {fa(summary.xp)} امتیاز
                    </span>
                  </button>
                )}
                {!support && (
                  <button
                    className="icon"
                    title="تقویم آموزشی"
                    aria-label="تقویم آموزشی"
                    onClick={() => go("تقویم آموزشی")}
                  >
                    <CalendarDays />
                  </button>
                )}
                <button
                  className="icon relative"
                  title="اطلاعیه‌ها"
                  aria-label="اطلاعیه‌ها"
                  onClick={() => go(admin ? "اطلاعیه و تقویم" : "اطلاعیه‌ها")}
                >
                  <Bell />
                  {s.notices.some((n) => n.id > seen) && <b className="dot" />}
                </button>
                <button
                  className="row profile"
                  onClick={() => menu(true)}
                  aria-label="حساب و تنظیمات"
                >
                  <i className="avatar">{me.name[0]}</i>
                  <div className="desktop">
                    {me.name}
                    <small>
                      {support
                        ? "پشتیبان"
                        : admin
                          ? "مدرس"
                          : team
                            ? "تیم " + team.name
                            : "هنرجو"}
                    </small>
                  </div>
                </button>
              </div>
            </header>
            {lesson > 0 ? (
              <main className="main lessonMain">
                <LessonPage key={lesson} number={lesson} />
              </main>
            ) : null}
            <main
              hidden={lesson > 0}
              className="stack main"
              key={current + jump}
            >
              {views[at < 0 ? 0 : at]}
            </main>
          </div>
          <div
            className="bottomNav"
            role="navigation"
            aria-label="صفحه‌های اصلی"
          >
            {navGroup(primary)}
            <button
              onClick={() => menu(true)}
              className={drawer || secondary.includes(at) ? "picked" : ""}
            >
              <Ellipsis />
              بیشتر
            </button>
          </div>
          {drawer && (
            <Modal title={me.name} close={() => menu(false)}>
              <div className="accountSheet">
                <nav aria-label="گزینه‌های بیشتر">{navGroup(secondary)}</nav>
                {account}
              </div>
            </Modal>
          )}

          {password && (
            <Modal title="تغییر رمز عبور" close={() => pass(false)}>
              <Form
                on={(d) =>
                  save(
                    "password",
                    { old: val(d, "old"), password: val(d, "password") },
                    "رمز تغییر کرد. دوباره وارد شوید.",
                  )
                }
              >
                <Field name="old" label="رمز فعلی" type="password" required />
                <Field
                  name="password"
                  label="رمز جدید، حداقل ۸ نویسه"
                  type="password"
                  required
                />
                <Save />
              </Form>
            </Modal>
          )}
        </div>
      </Studio.Provider>
    </MotionConfig>
  );
}
