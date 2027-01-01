import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db, hash, matches, digest } from "@/lib/db";
import { action, snapshot, ensure, available } from "@/lib/service";
import { latin } from "@/lib/shared";
import Papa from "papaparse";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const cookie = "pouya_session";
const attempts = new Map<string, { time: number; count: number }>();
const json = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const allowed: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};
async function importStudents(f: File) {
  ensure(f.size <= 2 * 1024 * 1024, "حداکثر حجم فهرست ۲ مگابایت است.");
  let rows: string[][] = [];
  if (f.name.toLowerCase().endsWith(".csv")) {
    rows = Papa.parse<string[]>(await f.text(), {
      skipEmptyLines: "greedy",
    }).data;
  } else {
    ensure(f.name.toLowerCase().endsWith(".xlsx"), "فقط CSV و XLSX مجازند.");
    const Excel = (await import("exceljs")).default;
    const book = new Excel.Workbook();
    await book.xlsx.load(await f.arrayBuffer());
    book.worksheets[0].eachRow((row) => {
      rows.push([1, 2, 3].map((n) => row.getCell(n).text));
    });
  }
  ensure(
    rows.length >= 2 && rows.length <= 201,
    "یک سطر عنوان و بین ۱ تا ۲۰۰ هنرجو وارد کنید.",
  );
  const data = [];
  for (const [i, row] of rows.slice(1).entries()) {
    const [login, name, password] = row.map((v) => v.trim());
    ensure(
      login &&
        /^\d{3,15}$/.test(latin(login)) &&
        name &&
        name.length <= 120 &&
        password?.length >= 4 &&
        password.length <= 128,
      "خطا در ردیف " + (i + 2),
    );
    data.push({ login: latin(login), name, password: await hash(password) });
  }
  await db.user.createMany({ data });
}
async function handle(req: NextRequest) {
  try {
    const [, op, key] = req.nextUrl.pathname.split("/").filter(Boolean);
    const post = req.method === "POST";
    if (post) {
      ensure(req.headers.get("x-studio") === "1");
      const origin = req.headers.get("origin");
      if (origin) ensure(new URL(origin).host === req.headers.get("host"));
      ensure(
        Number(req.headers.get("content-length") || 0) < 52 * 1024 * 1024,
        "حجم درخواست بیش از حد مجاز است.",
      );
    }
    const token = digest(req.cookies.get(cookie)?.value || "");
    if (post && op === "login") {
      const d = z
        .object({
          login: z.string().trim().min(1).max(64),
          password: z.string().max(128),
          role: z.enum(["admin", "student", "support"]).optional(),
        })
        .parse(await req.json());
      const login = latin(d.login);
      const now = Date.now();
      for (const [k, v] of attempts) if (v.time < now) attempts.delete(k);
      const a = attempts.get(login) ?? { count: 0, time: now + 60000 };
      if (a.count >= 8)
        return json({ error: "یک دقیقه بعد دوباره امتحان کنید." }, 429);
      a.count++;
      attempts.set(login, a);
      const u = await db.user.findUnique({ where: { login } });
      if (
        !u ||
        !(await matches(d.password, u.password)) ||
        (d.role && u.role !== d.role)
      )
        return json(
          { error: "کد یا رمز عبور درست نیست. دوباره امتحان کنید." },
          401,
        );
      attempts.delete(login);
      const raw = randomBytes(32).toString("hex");
      await db.loginSession.deleteMany({
        where: { OR: [{ expires: { lt: new Date() } }, { token }] },
      });
      await db.loginSession.create({
        data: {
          token: digest(raw),
          userId: u.id,
          expires: new Date(now + 43200000),
        },
      });
      const res = json({ ok: true });
      res.cookies.set(cookie, raw, {
        path: "/",
        sameSite: "lax",
        httpOnly: true,
        maxAge: 43200,
        secure:
          process.env.STUDIO_HTTPS === "1" || req.nextUrl.protocol === "https:",
      });
      return res;
    }
    if (post && op === "logout") {
      await db.loginSession.deleteMany({ where: { token } });
      const res = json({ ok: true });
      res.cookies.delete(cookie);
      return res;
    }
    const session = await db.loginSession.findUnique({
      where: { token },
      include: { user: true },
    });
    if (!session || session.expires < new Date())
      return json({ error: "دوباره وارد شوید." }, 401);
    const u = session.user,
      admin = u.role === "admin";
    if (!post && op === "state") return json(await snapshot(u));
    if (!post && op === "file" && key) {
      const f = await db.media.findUnique({ where: { id: key } });
      if (!f) return json({ error: "فایل در دسترس نیست." }, 404);
      if (f.scope === "homework" && !admin) {
        const refs = await db.resource.findMany({
          where: { kind: "homework", fileId: key },
          select: { lessons: { select: { number: true } } },
        });
        const allowed =
          refs.length &&
          (u.role === "support" ||
            (await snapshot(u)).resources.some((r) => r.fileId === key));
        if (!allowed) return json({ error: "فایل در دسترس نیست." }, 404);
      }
      if (!(
        admin ||
        f.scope === "homework" ||
        (u.role === "support" &&
          (await db.submission.count({ where: { fileId: key } }))) ||
        f.userId === u.id ||
        f.scope === "resource" ||
        (f.scope === "team" && f.teamId && f.teamId === u.teamId)
      )) {
        if (!(await db.team.count({ where: { screeningId: key } })))
          return json({ error: "فایل در دسترس نیست." }, 404);
        await available(23, u);
      }
      const download =
        req.nextUrl.searchParams.has("download") ||
        f.mime.includes("officedocument");
      const headers = new Headers({
        "Content-Type": f.mime,
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
        "Accept-Ranges": "bytes",
        "Content-Disposition":
          (download ? "attachment" : "inline") +
          "; filename*=UTF-8''" +
          encodeURIComponent(f.name),
      });
      const range = req.headers.get("range")?.match(/^bytes=(\d+)-(\d*)$/),
        len = f.bytes.length;
      if (range) {
        const a = +range[1],
          b = range[2] ? Math.min(+range[2], len - 1) : len - 1;
        if (a > b)
          return new Response(null, {
            status: 416,
            headers: { "Content-Range": "bytes */" + len },
          });
        headers.set("Content-Range", "bytes " + a + "-" + b + "/" + len);
        headers.set("Content-Length", String(b - a + 1));
        return new Response(new Uint8Array(f.bytes.slice(a, b + 1)), {
          status: 206,
          headers,
        });
      }
      headers.set("Content-Length", String(len));
      return new Response(new Uint8Array(f.bytes), { headers });
    }
    if (!post) return json({ error: "مسیر نامعتبر است." }, 404);
    if (op === "import" || op === "upload") {
      ensure(u.role !== "support");
      const form = await req.formData(),
        f = form.get("file");
      ensure(
        f instanceof File && f.size && f.size <= 48 * 1024 * 1024,
        "فایل خالی یا بزرگ‌تر از ۴۸ مگابایت است.",
      );
      if (op === "import") {
        ensure(admin);
        await importStudents(f);
        return json({ ok: true });
      }
      const scope = z
        .enum(["team", "private", "resource", "homework"])
        .parse(form.get("scope"));
      const teamId =
        scope === "team"
          ? admin
            ? Number(form.get("teamId"))
            : u.teamId
          : null;
      ensure(
        (!["resource", "homework"].includes(scope) || admin) &&
          (scope !== "team" || teamId),
      );
      const ext = f.name.split(".").pop()!.toLowerCase();
      ensure(Object.hasOwn(allowed, ext), "فرمت فایل پشتیبانی نمی‌شود.");
      const bytes = new Uint8Array(await f.arrayBuffer());
      const magic = Buffer.from(bytes.subarray(0, 12)).toString("hex");
      const signatures: Record<string, RegExp> = {
        png: /^89504e470d0a1a0a/,
        jpg: /^ffd8ff/,
        jpeg: /^ffd8ff/,
        webp: /^52494646.{8}57454250/,
        mp4: /^.{8}66747970/,
        webm: /^1a45dfa3/,
        mp3: /^(494433|fff|ffe)/,
        wav: /^52494646.{8}57415645/,
        pdf: /^255044462d/,
        docx: /^504b0304/,
      };
      ensure(
        signatures[ext]?.test(magic),
        "محتوای فایل با پسوند آن سازگار نیست.",
      );
      const created = await db.media.create({
        data: {
          userId: u.id,
          scope,
          teamId,
          bytes,
          mime: allowed[ext],
          name: f.name.slice(-180),
        },
        select: { id: true },
      });
      return json(created);
    }
    await action(u, op, await req.json());
    return json({ ok: true });
  } catch (e) {
    if (e instanceof z.ZodError)
      return json(
        {
          error:
            "ورودی نامعتبر است. فیلد " +
            e.issues[0]?.path.join(".") +
            " را بررسی کنید.",
        },
        400,
      );
    if (e instanceof Prisma.PrismaClientKnownRequestError)
      return json(
        {
          error:
            e.code === "P2002"
              ? "این شناسه یا نام قبلاً ثبت شده است."
              : "این تغییر با داده‌های وابسته سازگار نیست.",
        },
        409,
      );
    if (
      e instanceof Error &&
      e.constructor === Error &&
      /[آ-ی]/.test(e.message)
    )
      return json({ error: e.message }, 400);
    console.error(e instanceof Error ? e.name : "error");
    return json(
      {
        error:
          "درخواست انجام نشد. اطلاعات ورودی یا اتصال به پایگاه را بررسی کنید.",
      },
      500,
    );
  }
}
export { handle as GET, handle as POST };
