"use client";
import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  ReactNode,
  FormEvent,
} from "react";
import {
  BookOpen,
  Clock,
  UploadCloud,
  Paperclip as Attach,
  MessageSquare,
  Image,
  Film,
  FolderOpen,
  ClipboardList,
  Medal,
  Eye,
  Users,
  PanelsTopLeft,
  NotebookPen,
  Flag,
  FileSpreadsheet,
  Inbox,
  CheckCircle2,
  Search,
  Hourglass,
  Pencil,
  X,
  Paperclip,
  Download,
  FileText,
  Check,
  LockKeyhole,
  Clock3,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import { fa, latin, statusNames } from "@/lib/shared";
import type { snapshot } from "@/lib/service";
import type { ScheduleItem } from "@/prisma/seed";

type Base = Awaited<ReturnType<typeof snapshot>>;
type Item<K extends keyof Base> = Base[K] extends Array<infer T> ? T : never;
type Dates<T> = {
  [K in keyof T]: T[K] extends Date
    ? string
    : T[K] extends Date | null
      ? string | null
      : T[K];
};
export type Person = Omit<Item<"people">, "axes" | "talents" | "badges"> & {
  axes: number[];
  talents: string[];
  badges: string[];
};
export type Lesson = Omit<Dates<Item<"lessons">>, "schedule"> & {
  schedule: ScheduleItem[];
};
export type Team = Omit<Item<"teams">, "checked"> & { checked: string[] };
export type Entry = Omit<Dates<Item<"entries">>, "data"> & {
  data: Record<string, string | number>;
};
export type Data = Omit<
  Base,
  | "events"
  | "people"
  | "teams"
  | "lessons"
  | "entries"
  | "submissions"
  | "notices"
> & {
  events: Dates<Item<"events">>[];
  people: Person[];
  teams: Team[];
  lessons: Lesson[];
  entries: Entry[];
  submissions: Dates<Item<"submissions">>[];
  notices: Dates<Item<"notices">>[];
};
export type Draft = { text: string; fileId: string | null; filename?: string };
type Context = {
  drafts: Map<string, Draft>;
  s: Data;
  me: Person;
  team?: Team;
  admin: boolean;
  go: (page: string, context?: string) => void;
  jump: string;
  startTab: string;
  save: (op: string, data: unknown, message?: string) => Promise<boolean>;
  error: (message: string) => void;
  busy: boolean;
  open: (n: number, tab?: string) => void;
};
export const Studio = createContext<Context>(null!);
export const useStudio = () => useContext(Studio);
export const val = (d: FormData, k: string) => String(d.get(k) ?? "").trim();
export const int = (d: FormData, k: string) => Number(latin(val(d, k)));
export const obj = (d: FormData, keys: string[]) =>
  Object.fromEntries(keys.map((k) => [k, val(d, k)]));
export const num = (n: number) => fa(String(n).padStart(2, "0"));
export const person = (s: Data, id: number) =>
  s.people.find((p) => p.id === id)?.name ?? "هنرجو";
export const teamName = (s: Data, id: number | null) =>
  s.teams.find((t) => t.id === id)?.name ?? "بدون تیم";
export async function api(op: string, data?: unknown) {
  const r = await fetch("/api/" + op, {
    method: data === undefined ? "GET" : "POST",
    headers: { "X-Studio": "1", "Content-Type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
    cache: "no-store",
  });
  const b = await r.json();
  if (!r.ok)
    throw Object.assign(new Error(b.error || "خطای ارتباط با سرور"), {
      status: r.status,
    });
  return b;
}
export function Form({
  children,
  on,
  className = "",
}: {
  children: ReactNode;
  on: (d: FormData) => unknown;
  className?: string;
}) {
  const { error } = useStudio();
  const [sending, set] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    if (e.currentTarget.querySelector('[aria-busy="true"]')) {
      error("صبر کنید تا بارگذاری فایل تمام شود.");
      return;
    }
    const d = new FormData(e.currentTarget);
    set(true);
    try {
      await on(d);
    } catch (x) {
      error(x instanceof Error ? x.message : "ارسال انجام نشد.");
    } finally {
      set(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <fieldset disabled={sending} className={"stack min-w-0 " + className}>
        {children}
      </fieldset>
    </form>
  );
}
export function Field({
  label,
  name,
  init,
  type = "text",
  options,
  required = false,
  min,
  max,
  placeholder,
  rows = 3,
  readOnly = false,
}: {
  label: string;
  name: string;
  init?: string | number | null;
  type?: string;
  options?: (string | [number | string, string])[];
  required?: boolean;
  min?: number;
  max?: number;
  placeholder?: string;
  rows?: number;
  readOnly?: boolean;
}) {
  const props = {
    name,
    defaultValue: init ?? "",
    required,
    placeholder,
    readOnly,
  };
  return (
    <label>
      {label}
      {options ? (
        <select {...props}>
          {options.map((o) => {
            const [key, label] = Array.isArray(o) ? o : [o, o];
            return (
              <option value={key} key={key}>
                {label}
              </option>
            );
          })}
        </select>
      ) : type === "area" ? (
        <textarea {...props} rows={rows} />
      ) : (
        <input
          {...props}
          type={type}
          min={min}
          max={max}
          step={name === "seconds" ? "0.1" : undefined}
        />
      )}
    </label>
  );
}
export function Save({ children = "ذخیره تغییرات" }: { children?: ReactNode }) {
  const { busy } = useStudio();
  return (
    <button className="btn" type="submit" disabled={busy}>
      {children}
      <Check size={17} />
    </button>
  );
}
const tabIcons: Record<string, typeof X> = {
  وضعیت: PanelsTopLeft,
  درس: BookOpen,
  زمان‌بندی: Clock,
  "تمرین و تحویل": UploadCloud,
  پیوست‌ها: Attach,
  "یادداشت مدرس": NotebookPen,
  گفت‌وگو: MessageSquare,
  "گالری و پرامپت": Image,
  "تقسیم نماها": Film,
  "پوشهٔ ابری": FolderOpen,
  هنرجویان: Users,
  تیم‌ها: PanelsTopLeft,
  "ورود گروهی": FileSpreadsheet,
  "صف تکالیف": Inbox,
  "گیت‌های کنترل": Flag,
  "نمایش آثار": Eye,
  فرم‌ها: ClipboardList,
  "ارزیابی ۹ محوره": NotebookPen,
  تشویق: Medal,
  کارنامه: FileText,
  "سنجش ورودی": Search,
  "گزارش هفتگی": NotebookPen,
  "نقد همتایی": MessageSquare,
  "مسیر رشد": Medal,
  انجام‌دادنی: Pencil,
  "در بررسی": Hourglass,
  تأییدشده: CheckCircle2,
};
const tabLabels: Record<string, string> = {
  "تمرین و تحویل": "تمرین",
  پیوست‌ها: "منابع",
  "یادداشت مدرس": "یادداشت",
  "گیت‌های کنترل": "تأیید تیم",
  "صف تکالیف": "پاسخ‌ها",
  "نمایش آثار": "آثار",
  "گالری و پرامپت": "گالری",
  "تقسیم نماها": "نماها",
  "پوشهٔ ابری": "پوشه",
  "سنجش ورودی": "سنجش",
  "نقد همتایی": "نقد",
  "مسیر رشد": "رشد",
  "ارزیابی ۹ محوره": "ارزیابی",
  "گزارش هفتگی": "هفتگی",
  انجام‌دادنی: "برای انجام",
};
export function Tabs({
  items,
  active,
  set,
}: {
  items: string[];
  active: string;
  set: (v: string) => void;
}) {
  return (
    <div className="tabs">
      {items.map((k) => {
        const Icon = tabIcons[k];
        return (
          <button
            type="button"
            aria-pressed={k === active}
            className={k === active ? "on" : ""}
            key={k}
            onClick={() => set(k)}
          >
            {Icon && <Icon size={16} />}
            {tabLabels[k] ?? k}
          </button>
        );
      })}
    </div>
  );
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <header className="row between">
          <h3>{title}</h3>
          <button className="icon" aria-label="بستن" onClick={close}>
            <X />
          </button>
        </header>
        <div className="stack pad">{children}</div>
      </div>
    </dialog>
  );
}
export function Status({ value }: { value: string }) {
  const Icon =
    value === "approved"
      ? Check
      : value === "locked"
        ? LockKeyhole
        : value === "pending"
          ? Clock3
          : value === "open"
            ? ArrowLeft
            : AlertCircle;
  return (
    <span className={"pill " + value}>
      <Icon size={14} />
      {statusNames[value] ?? value}
    </span>
  );
}
export function Empty({
  children = "هنوز موردی ثبت نشده است.",
}: {
  children?: ReactNode;
}) {
  return <div className="empty">{children}</div>;
}
export function Upload({
  scope = "private",
  initial = null,
  teamId,
  importing = false,
  compact = false,
  onFile,
  initialName,
}: {
  scope?: string;
  initial?: string | null;
  teamId?: number;
  importing?: boolean;
  compact?: boolean;
  onFile?: (id: string | null, name: string) => void;
  initialName?: string;
}) {
  const { s, error } = useStudio();
  const [file, set] = useState(initial),
    [name, label] = useState(
      initialName || s.files.find((f) => f.id === initial)?.name || "",
    ),
    [progress, tick] = useState<number | null>(null);
  return (
    <div className={compact ? "chatUpload" : "stack gap-2"}>
      <input type="hidden" name="fileId" value={file || ""} />
      <label className="uploader" aria-busy={progress !== null}>
        <Paperclip size={compact ? 21 : 17} />
        {compact
          ? null
          : progress !== null
            ? "در حال بارگذاری " + fa(progress) + "٪"
            : name ||
              (importing
                ? "انتخاب CSV یا XLSX"
                : "افزودن فایل • تا ۴۸ مگابایت")}
        <input
          type="file"
          aria-label={compact ? "پیوست پیام" : "انتخاب فایل"}
          name={importing ? "file" : undefined}
          disabled={progress !== null}
          required={importing}
          accept={
            importing
              ? ".csv,.xlsx"
              : ".png,.jpg,.jpeg,.webp,.mp4,.webm,.mp3,.wav,.pdf,.docx"
          }
          onChange={(e) => {
            const el = e.currentTarget,
              f = el.files?.[0];
            if (!f) return;
            if (importing) {
              label(f.name);
              return;
            }
            el.value = "";
            if (f.size > 48 * 1024 * 1024)
              return error("حداکثر حجم ۴۸ مگابایت است.");
            const fd = new FormData();
            fd.set("file", f);
            fd.set("scope", scope);
            if (teamId) fd.set("teamId", String(teamId));
            const x = new XMLHttpRequest();
            x.open("POST", "/api/upload");
            x.setRequestHeader("X-Studio", "1");
            x.upload.onprogress = (r) =>
              tick(Math.round((100 * r.loaded) / r.total));
            x.onload = () => {
              tick(null);
              let response;
              try {
                response = JSON.parse(x.responseText);
              } catch {
                return error("بارگذاری انجام نشد.");
              }
              if (response.id) {
                set(response.id);
                onFile?.(response.id, f.name);
                label(f.name);
              } else error(response.error);
            };
            x.onerror = () => {
              tick(null);
              error("اتصال به سرور برقرار نشد.");
            };
            tick(0);
            x.send(fd);
          }}
        />
      </label>
      {progress !== null && (
        <progress aria-label="بارگذاری فایل" value={progress} max="100" />
      )}
      {file && progress === null && (
        <button
          type="button"
          className="link"
          onClick={() => {
            set(null);
            onFile?.(null, "");
            label("");
          }}
        >
          {compact ? (
            <>
              <X size={15} />
              {name}
            </>
          ) : (
            "برداشتن فایل"
          )}
        </button>
      )}
    </div>
  );
}
export function Media({ id }: { id?: string | null }) {
  const { s } = useStudio();
  const f = s.files.find((a) => a.id === id);
  if (!f) return null;
  const src = "/api/file/" + f.id;
  return (
    <div className="media">
      {f.mime.startsWith("image") ? (
        <a href={src} target="_blank" rel="noreferrer">
          <img src={src} alt={f.name} loading="lazy" />
        </a>
      ) : f.mime.startsWith("video") ? (
        <video controls preload="metadata" src={src} />
      ) : f.mime.startsWith("audio") ? (
        <audio controls preload="metadata" src={src} />
      ) : (
        <a className="link" href={src} target="_blank" rel="noreferrer">
          <FileText size={17} />
          {f.mime.includes("pdf") ? "باز کردن PDF" : "دریافت سند"}
        </a>
      )}
      <a className="link" href={src + "?download"} download>
        <Download size={15} />
        {f.name}
      </a>
    </div>
  );
}
export function stats(s: Data, id: number) {
  const subs = s.submissions.filter((x) => x.userId === id),
    awards = s.awards.filter((x) => x.userId === id),
    grades = subs.filter((x) => x.grade !== null);
  const xp = [...subs, ...awards].reduce((a, b) => a + b.xp, 0),
    done = subs.filter((x) => x.status === "approved").length;
  return {
    xp,
    level: Math.floor(xp / 100) + 1,
    grade: grades.length
      ? fa(
          (grades.reduce((a, b) => a + b.grade!, 0) / grades.length).toFixed(1),
        )
      : "—",
    done,
    percent: Math.round((100 * done) / (s.lessons.length || 24)),
    awards,
  };
}
