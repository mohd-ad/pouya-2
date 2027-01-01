import { db, hash, matches } from "./db";
import type { User } from "@prisma/client";
import { accessible, folders, phases, latin, gates, talents } from "./shared";
import { z } from "zod";
export function ensure(
  condition: unknown,
  message = "اجازهٔ این عملیات را ندارید.",
): asserts condition {
  if (!condition) throw new Error(message);
}
export const userFields = {
  id: true,
  login: true,
  name: true,
  role: true,
  teamId: true,
  specialty: true,
  visual: true,
  narrative: true,
  badges: true,
  talents: true,
  axes: true,
  review: true,
} as const;
const id = z.number().int().positive(),
  num = id.max(24),
  score = id.max(5),
  text = z.string().trim().max(12000),
  required = text.min(1),
  title = required.max(240),
  mode = z.enum(["open", "locked", "auto"]),
  status = z.enum(["approved", "pending", "revision", "rejected"]);
const url = z.union([z.literal(""), z.url({ protocol: /^https?$/ })]);
export async function snapshot(me: User) {
  const admin = me.role === "admin",
    support = me.role === "support",
    teamId = me.teamId ?? -1,
    userId = me.id;
  const [
    people,
    teams,
    lessons,
    resources,
    submissions,
    entries,
    notices,
    files,
    awards,
    events,
  ] = await Promise.all([
    db.user.findMany({
      where: admin
        ? {}
        : support
          ? { OR: [{ role: "student" }, { id: userId }] }
          : { OR: [{ id: userId }, { teamId }] },
      select: userFields,
      orderBy: { id: "asc" },
    }),
    db.team.findMany({
      include: {
        tasks: { orderBy: { id: "asc" } },
        gates: true,
        access: true,
        shots: { orderBy: { number: "asc" } },
      },
      orderBy: { id: "asc" },
    }),
    db.lesson.findMany({ orderBy: { number: "asc" } }),
    db.resource.findMany({
      include: { lessons: { select: { number: true } } },
      orderBy: { code: "asc" },
    }),
    db.submission.findMany({
      where: admin || support ? {} : { userId },
      orderBy: { updated: "desc" },
    }),
    db.entry.findMany({
      where: admin
        ? {}
        : {
            OR: [
              { userId },
              { teamId, kind: { in: ["chat", "gallery"] } },
              { kind: "peer", teamId, published: true },
            ],
          },
      orderBy: { id: "desc" },
    }),
    db.notice.findMany({
      where: admin
        ? {}
        : { OR: [{ teamId: null, userId: null }, { teamId }, { userId }] },
      orderBy: { id: "desc" },
    }),
    db.media.findMany({
      where: admin
        ? {}
        : {
            OR: [{ userId }, { teamId, scope: "team" }, { scope: "resource" }],
          },
      select: { id: true, name: true, mime: true },
    }),
    db.award.findMany({
      where: admin ? {} : { userId },
      orderBy: { id: "desc" },
    }),
    db.courseEvent.findMany({ orderBy: { at: "asc" } }),
  ]);
  const my = teams.find((t) => t.id === teamId);
  const show =
    admin ||
    (!support &&
      lessons.some(
        (l) =>
          l.number === 23 && accessible(l, my?.access ?? [], my?.gates ?? []),
      ));
  if (show && !admin) {
    const cuts = teams
      .flatMap((t) => (t.screeningId ? [t.screeningId] : []))
      .filter((id) => !files.some((f) => f.id === id));
    files.push(
      ...(await db.media.findMany({
        where: { id: { in: cuts } },
        select: { id: true, name: true, mime: true },
      })),
    );
  }
  const teamPoints = new Map<number, number>();
  if (!support) {
    const members = await db.user.findMany({
      where: admin ? { role: "student" } : { teamId },
      select: {
        teamId: true,
        awards: { select: { xp: true } },
        assignments: { select: { xp: true } },
      },
    });
    for (const m of members)
      if (m.teamId)
        teamPoints.set(
          m.teamId,
          (teamPoints.get(m.teamId) || 0) +
            [...m.awards, ...m.assignments].reduce((n, x) => n + x.xp, 0),
        );
  }
  if (support) {
    const ids = submissions.flatMap((x) => (x.fileId ? [x.fileId] : []));
    files.push(
      ...(await db.media.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true, mime: true },
      })),
    );
  }
  if (!admin) {
    const attached = resources
      .filter(
        (r) =>
          r.kind === "homework" &&
          r.fileId &&
          r.lessons.some(
            (ref) =>
              support ||
              lessons.some(
                (l) =>
                  l.number === ref.number &&
                  accessible(l, my?.access ?? [], my?.gates ?? []),
              ),
          ),
      )
      .map((r) => r.fileId!);
    if (attached.length)
      files.push(
        ...(await db.media.findMany({
          where: { id: { in: attached } },
          select: { id: true, name: true, mime: true },
        })),
      );
  }
  const visible = lessons.map((l) => {
    const open =
      admin || support || accessible(l, my?.access ?? [], my?.gates ?? []);
    if (admin) return { ...l, open };
    return {
      ...l,
      open,
      privateNote: "",
      materials: "",
      assistantNotes: "",
      technicalGoals: "",
      worldviewGoals: "",
      rationale: "",
      header: "",
      sessionType: "",
      scheduleHeading: "",
      schedule: [],
      feedback: "",
      ...(!open
        ? {
            exercise: null,
            summary: "",
            miniLesson: null,
            output: "",
          }
        : {}),
    };
  });
  return {
    me: userId,
    people: people.map((p) =>
      admin || p.id === userId
        ? p
        : {
            ...p,
            login: "",
            axes: [],
            badges: [],
            review: "",
            talents: [],
            visual: null,
            narrative: null,
          },
    ),
    teams: teams.map((t) => ({
      ...(admin || t.id === teamId
        ? t
        : {
            ...t,
            gates: [],
            access: [],
            cloud: "",
            checked: [],
            shots: [],
            tasks: [],
          }),
      points: teamPoints.get(t.id) ?? 0,
      screeningId: show ? t.screeningId : null,
    })),
    lessons: visible,
    events,
    resources: resources.filter(
      (r) =>
        r.kind === "material" ||
        r.lessons.some((ref) =>
          visible.some((l) => l.number === ref.number && l.open),
        ),
    ),
    submissions,
    entries,
    notices,
    files: files.filter(
      (f) =>
        admin ||
        support ||
        !resources.some(
          (r) =>
            r.kind === "homework" &&
            r.fileId === f.id &&
            !r.lessons.some((ref) =>
              visible.some((l) => l.number === ref.number && l.open),
            ),
        ),
    ),
    awards,
  };
}
export async function available(n: number, user: User) {
  const l = await db.lesson.findUnique({ where: { number: n } });
  const t = user.teamId
    ? await db.team.findUnique({
        where: { id: user.teamId },
        include: { gates: true, access: true },
      })
    : null;
  ensure(l && accessible(l, t?.access ?? [], t?.gates ?? []), "جلسه بسته است.");
}
export async function action(me: User, op: string, input: unknown) {
  const userId = me.id,
    teamId = me.teamId,
    admin = me.role === "admin";
  const file = async (
    value: string | null | undefined,
    scope: string,
    group = teamId,
  ) => {
    if (!value) return null;
    const saved = await db.media.findUnique({
      where: { id: value },
      select: { scope: true, teamId: true, userId: true },
    });
    ensure(
      saved &&
        saved.userId === userId &&
        saved.scope === scope &&
        (scope !== "team" || saved.teamId === group),
    );
    return value;
  };
  if (op === "password") {
    const d = z
      .object({ old: required, password: required.min(8).max(128) })
      .parse(input);
    ensure(await matches(d.old, me.password), "رمز فعلی درست نیست.");
    await db.$transaction([
      db.user.update({
        where: { id: userId },
        data: { password: await hash(d.password) },
      }),
      db.loginSession.deleteMany({ where: { userId } }),
    ]);
    return;
  }
  if (me.role === "support") ensure(op === "review");
  if (op === "entry") {
    const { kind, data, fileId, target } = z
      .object({
        kind: z.enum(["test", "weekly", "peer", "growth", "chat", "gallery"]),
        data: z.record(z.string(), z.unknown()),
        fileId: text.nullish(),
        target: id.optional(),
      })
      .parse(input);
    const group = kind === "chat" || kind === "gallery";
    ensure(!admin || group);
    const team = group
      ? admin
        ? target
        : teamId
      : kind === "peer"
        ? target
        : null;
    if (group || kind === "peer")
      ensure(
        team && team > 0 && (kind !== "peer" || team !== teamId),
        "تیم مقصد معتبر نیست.",
      );
    const media = await file(fileId, group ? "team" : "private", team);
    const forms = {
      chat: z.object({ text }),
      gallery: z.object({ text, prompt: text }),
      weekly: z.object({
        week: id.max(14),
        work: required,
        share: z.number().int().min(0).max(100),
        challenge: required,
        ethics: required,
        idea: text,
      }),
      test: z.object({
        before: required,
        want: required,
        after: required,
        frame1: text,
        frame2: text,
        frame3: text,
      }),
      growth: z.object({ then: required, now: required, next: required }),
      peer: z.object({ good1: required, good2: required, better: required }),
    };
    const clean = forms[kind].parse(data);
    if (group)
      ensure(media || data.text || data.prompt, "پیام یا فایل لازم است.");
    if (kind === "test")
      ensure(
        media || (data.frame1 && data.frame2 && data.frame3),
        "سه قاب را توصیف یا در یک فایل بارگذاری کنید.",
      );
    if (kind === "peer" || kind === "growth" || kind === "test")
      await available(kind === "peer" ? 23 : kind === "growth" ? 24 : 1, me);
    await db.entry.create({
      data: { kind, userId, teamId: team, data: clean, fileId: media },
    });
    return;
  }
  if (op === "submit") {
    const d = z
      .object({ lesson: num, text, fileId: text.nullish() })
      .parse(input);
    ensure(!admin);
    await available(d.lesson, me);
    ensure(d.text || d.fileId, "متن یا فایل تکلیف لازم است.");
    const where = { userId_lesson: { userId, lesson: d.lesson } };
    const old = await db.submission.findUnique({ where });
    ensure(old?.status !== "approved", "این تکلیف تأیید شده است.");
    const data = { ...d, fileId: await file(d.fileId, "private") };
    await db.submission.upsert({
      where,
      create: { userId, ...data },
      update: { ...data, status: "pending", grade: null, xp: 0 },
    });
    return;
  }
  if (op === "shot" || op === "folders" || op === "resize") {
    const t = admin ? z.object({ teamId: id }).parse(input).teamId : teamId;
    ensure(t, "ابتدا عضو یک تیم شوید.");
    if (op === "folders") {
      const { checked } = z
        .object({ checked: z.array(z.enum(folders)).max(8) })
        .parse(input);
      await db.team.update({ where: { id: t }, data: { checked } });
    } else if (op === "resize") {
      const { count } = z.object({ count: id.min(18).max(22) }).parse(input);
      await db.$transaction(async (tx) => {
        const extra = await tx.shot.findMany({
          where: { teamId: t, number: { gt: count } },
        });
        ensure(
          !extra.some(
            (s) =>
              s.description ||
              s.angle ||
              s.type ||
              s.owner ||
              s.seconds ||
              s.status !== phases[0],
          ),
          "ابتدا اطلاعات نماهای اضافه را خالی کنید.",
        );
        await tx.shot.deleteMany({
          where: { teamId: t, number: { gt: count } },
        });
        for (let number = 1; number <= count; number++)
          await tx.shot.upsert({
            where: { teamId_number: { teamId: t, number } },
            create: { teamId: t, number },
            update: {},
          });
      });
    } else {
      const { number, ...data } = z
        .object({
          number: id.max(22),
          description: text,
          type: text,
          angle: text,
          seconds: z.number().min(0).max(120),
          owner: id.nullable(),
          status: z.enum(phases),
        })
        .parse(input);
      if (data.owner)
        ensure(await db.user.count({ where: { id: data.owner, teamId: t } }));
      const where = { teamId_number: { teamId: t, number } };
      if (
        !admin &&
        (await db.gate.count({
          where: { teamId: t, number: 5, status: "approved" },
        }))
      ) {
        const old = await db.shot.findUnique({ where });
        ensure(
          old?.seconds === data.seconds,
          "زمان نما پس از گیت پنجم قفل است.",
        );
      }
      await db.shot.update({ where, data });
    }
    return;
  }
  if (op === "task" || op === "removeTask") {
    const d = z
      .object({
        teamId: id,
        id: id.optional(),
        title: title.optional(),
        owner: id.nullable().optional(),
        done: z.boolean().optional(),
      })
      .parse(input);
    ensure(admin || teamId === d.teamId);
    if (d.owner)
      ensure(
        await db.user.count({
          where: { id: d.owner, teamId: d.teamId, role: "student" },
        }),
        "مسئول باید عضو همین تیم باشد.",
      );
    if (op === "removeTask") {
      ensure(d.id);
      await db.teamTask.delete({ where: { id: d.id, teamId: d.teamId } });
    } else if (d.id)
      await db.teamTask.update({
        where: { id: d.id, teamId: d.teamId },
        data: { title: d.title, owner: d.owner, done: d.done },
      });
    else {
      ensure(d.title);
      await db.teamTask.create({
        data: { title: d.title, owner: d.owner, teamId: d.teamId },
      });
    }
    return;
  }
  ensure(admin || (me.role === "support" && op === "review"));
  switch (op) {
    case "supportAccount": {
      const d = z
        .object({ name: title, password: required.min(12).max(128) })
        .parse(input);
      const password = await hash(d.password);
      await db.$transaction(async (tx) => {
        const old = await tx.user.findUnique({ where: { login: "support" } });
        ensure(!old || old.role === "support");
        if (old) {
          await tx.loginSession.deleteMany({ where: { userId: old.id } });
          await tx.user.update({
            where: { id: old.id },
            data: { name: d.name, password },
          });
        } else
          await tx.user.create({
            data: { name: d.name, password, role: "support", login: "support" },
          });
      });
      break;
    }
    case "teacherNote":
    case "summary": {
      const d = z.object({ lesson: num, value: text }).parse(input);
      await db.lesson.update({
        where: { number: d.lesson },
        data:
          op === "teacherNote"
            ? { privateNote: d.value }
            : { summary: d.value },
      });
      break;
    }
    case "sessionDate": {
      const d = z
        .object({ lesson: num, at: z.iso.datetime().nullable() })
        .parse(input);
      await db.lesson.update({
        where: { number: d.lesson },
        data: { scheduledAt: d.at },
      });
      break;
    }
    case "event": {
      const { id: key, ...d } = z
        .object({
          id: id.optional(),
          title,
          lesson: num.nullable(),
          at: z.iso.datetime(),
          note: text,
          kind: z.enum(["homework", "project", "event"]),
        })
        .parse(input);
      if (d.kind === "homework")
        ensure(d.lesson, "جلسهٔ این تکلیف را انتخاب کنید.");
      if (key) await db.courseEvent.update({ where: { id: key }, data: d });
      else await db.courseEvent.create({ data: d });
      break;
    }
    case "removeEvent":
      await db.courseEvent.delete({ where: { id: id.parse(input) } });
      break;

    case "screening": {
      const d = z
        .object({ teamId: id, submissionId: id.nullable() })
        .parse(input);
      let screeningId: string | null = null;
      if (d.submissionId) {
        const cut = await db.submission.findUnique({
          where: { id: d.submissionId },
          include: { user: true },
        });
        ensure(
          cut?.user.teamId === d.teamId &&
            cut.lesson === 22 &&
            cut.status === "approved" &&
            cut.fileId,
        );
        ensure(
          await db.media.count({
            where: { id: cut.fileId, mime: { startsWith: "video/" } },
          }),
          "فقط ویدئوی تأییدشدهٔ جلسهٔ ۲۲ قابل نمایش است.",
        );
        screeningId = cut.fileId;
      }
      await db.team.update({ where: { id: d.teamId }, data: { screeningId } });
      break;
    }
    case "notice": {
      const d = z
        .object({
          userId: id.nullable(),
          teamId: id.nullable(),
          deadline: z.coerce.date().nullable(),
          text: required,
        })
        .parse(input);
      ensure(!(d.userId && d.teamId));
      await db.notice.create({ data: d });
      break;
    }
    case "removeNotice":
      await db.notice.delete({ where: { id: id.parse(input) } });
      break;
    case "publish": {
      const d = z.object({ id, published: z.boolean() }).parse(input);
      await db.entry.update({
        where: { id: d.id, kind: "peer" },
        data: { published: d.published },
      });
      break;
    }
    case "review": {
      const { id: key, ...data } = z
        .object({
          id,
          status,
          grade: z.number().int().min(0).max(20).nullable(),
          xp: z.number().int().min(0).max(10000),
          note: text,
        })
        .parse(input);
      await db.$transaction(async (tx) => {
        const sub = await tx.submission.update({ where: { id: key }, data });
        if (sub.fileId && data.status !== "approved")
          await tx.team.updateMany({
            where: { screeningId: sub.fileId },
            data: { screeningId: null },
          });
      });
      break;
    }
    case "gate": {
      const d = z
        .object({
          teamId: id,
          number: score,
          status,
          note: text,
          backup: text,
          fileId: text.nullish(),
        })
        .parse(input);
      const data = { ...d, fileId: await file(d.fileId, "team", d.teamId) };
      const key = { teamId: d.teamId, number: d.number };
      await db.gate.upsert({
        where: { teamId_number: key },
        create: data,
        update: data,
      });
      break;
    }
    case "award": {
      const d = z
        .object({
          userId: id.nullable(),
          teamId: id.nullable(),
          xp: z.number().int().min(0).max(10000),
          badge: text,
          reason: required,
        })
        .parse(input);
      ensure(d.xp || d.badge, "امتیاز یا نشان وارد کنید.");
      const users = await db.user.findMany({
        where: {
          role: "student",
          ...(d.userId ? { id: d.userId } : { teamId: d.teamId ?? -1 }),
        },
      });
      ensure(users.length, "هنرجویی انتخاب نشده است.");
      await db.award.createMany({
        data: users.map((u) => ({
          userId: u.id,
          xp: d.xp,
          badge: d.badge,
          reason: d.reason,
        })),
      });
      break;
    }
    case "evaluation": {
      const { id: key, ...data } = z
        .object({
          id,
          visual: score.nullable(),
          narrative: score.nullable(),
          axes: z.array(score).length(9),
          talents: z.array(z.enum(talents)),
          review: text,
        })
        .parse(input);
      await db.user.update({ where: { id: key, role: "student" }, data });
      break;
    }
    case "user": {
      const {
        id: key,
        password,
        ...data
      } = z
        .object({
          id: id.optional(),
          login: title.regex(/^\d{3,15}$/),
          name: title,
          password: text.max(128),
          teamId: id.nullable(),
          specialty: text,
          visual: score.nullable(),
          narrative: score.nullable(),
        })
        .parse(input);
      if (!key || password)
        ensure(password.length >= 4, "رمز حداقل ۴ نویسه باشد.");
      const newPassword = password ? await hash(password) : null;
      await db.$transaction(async (tx) => {
        if (data.teamId)
          ensure(
            (await tx.user.count({
              where: { teamId: data.teamId, id: { not: key ?? -1 } },
            })) < 3,
            "ظرفیت تیم تکمیل است.",
          );
        if (!key)
          await tx.user.create({ data: { ...data, password: newPassword! } });
        else {
          const prev = await tx.user.findUniqueOrThrow({
            where: { id: key, role: "student" },
          });
          if (prev.teamId !== data.teamId) {
            await tx.teamTask.updateMany({
              where: { owner: key },
              data: { owner: null },
            });
            await tx.shot.updateMany({
              where: { owner: key },
              data: { owner: null },
            });
            const cuts = await tx.submission.findMany({
              where: { userId: key, lesson: 22 },
            });
            for (const cut of cuts)
              if (cut.fileId)
                await tx.team.updateMany({
                  where: { screeningId: cut.fileId },
                  data: { screeningId: null },
                });
          }
          await tx.user.update({
            where: { id: key },
            data: {
              ...data,
              ...(newPassword ? { password: newPassword } : {}),
            },
          });
          if (newPassword)
            await tx.loginSession.deleteMany({ where: { userId: key } });
        }
      });
      break;
    }
    case "removeUser": {
      const key = id.parse(input);
      await db.$transaction([
        db.shot.updateMany({ where: { owner: key }, data: { owner: null } }),
        db.user.delete({ where: { id: key, role: "student" } }),
      ]);
      break;
    }
    case "team": {
      const { id: key, ...data } = z
        .object({ id: id.optional(), name: title, project: text, cloud: url })
        .parse(input);
      if (key) await db.team.update({ where: { id: key }, data });
      else
        await db.team.create({
          data: {
            ...data,
            shots: {
              create: Array.from({ length: 20 }, (_, i) => ({ number: i + 1 })),
            },
          },
        });
      break;
    }
    case "removeTeam": {
      const key = id.parse(input);
      ensure(
        !(await db.user.count({ where: { teamId: key } })),
        "ابتدا اعضای این تیم را جابه‌جا کنید.",
      );
      await db.team.delete({ where: { id: key } });
      break;
    }
    case "pair": {
      await db.$transaction(
        async (tx) => {
          const list = await tx.user.findMany({
            where: { role: "student", teamId: null },
            orderBy: { id: "asc" },
          });
          ensure(
            list.length >= 2 && list.every((p) => p.visual && p.narrative),
            "حداقل دو هنرجوی بدون تیم لازم است. هر دو امتیاز سنجش را برای همهٔ آن‌ها وارد کنید.",
          );
          list.sort(
            (a, b) => b.visual! - b.narrative! - (a.visual! - a.narrative!),
          );
          let counter = 1;
          while (list.length >= 2) {
            const members = [list.shift()!, list.pop()!];
            if (list.length === 1) members.push(list.pop()!);
            let name = "";
            do {
              name = "گروه " + counter++;
            } while (await tx.team.findUnique({ where: { name } }));
            const team = await tx.team.create({
              data: {
                name,
                shots: {
                  create: Array.from({ length: 20 }, (_, i) => ({
                    number: i + 1,
                  })),
                },
              },
            });
            for (const [i, p] of members.entries())
              await tx.user.update({
                where: { id: p.id },
                data: {
                  teamId: team.id,
                  specialty: ["تصویر و فضا", "روایت و صدا", "تدوین"][i],
                },
              });
          }
        },
        { timeout: 30000 },
      );
      break;
    }
    case "access": {
      const d = z
        .object({
          numbers: z.array(num).min(1).max(24),
          mode,
          teamId: id.nullable(),
        })
        .parse(input);
      if (!d.teamId)
        await db.lesson.updateMany({
          where: { number: { in: d.numbers } },
          data: { mode: d.mode },
        });
      else if (d.mode === "auto")
        await db.access.deleteMany({
          where: { teamId: d.teamId, lesson: { in: d.numbers } },
        });
      else
        await db.$transaction(
          d.numbers.map((lesson) => {
            const key = { lesson, teamId: d.teamId! };
            return db.access.upsert({
              where: { teamId_lesson: key },
              create: { ...key, mode: d.mode },
              update: { mode: d.mode },
            });
          }),
        );
      break;
    }
    case "lesson": {
      const d = z
        .object({
          number: num,
          shortTitle: text.max(140),
          scheduledAt: z.coerce.date().nullable(),
          title,
          header: text,
          sessionType: text,
          output: text,
          technicalGoals: required,
          worldviewGoals: required,
          exercise: text.nullable(),
          materials: text,
          miniLesson: text.nullable(),
          rationale: text,
          scheduleHeading: text,
          feedback: text,
          assistantNotes: text,
          schedule: z
            .array(
              z.object({
                time: required,
                startMinute: z.number().int().min(0),
                endMinute: id.max(120),
                title: required,
                description: required,
              }),
            )
            .min(1),
        })
        .parse(input);
      ensure(
        d.schedule.every(
          (s, i) =>
            s.startMinute === (i ? d.schedule[i - 1].endMinute : 0) &&
            s.endMinute > s.startMinute,
        ) && d.schedule.at(-1)?.endMinute === 120,
        "زمان‌بندی باید بدون فاصله از ۰ تا ۱۲۰ باشد.",
      );
      const step = Math.ceil(d.number / 2);
      await db.lesson.upsert({
        where: { number: d.number },
        create: {
          ...d,
          step,
          week: step + (step > 8 ? 2 : 0),
          gate: gates.indexOf(d.number) + 1 || null,
        },
        update: d,
      });
      break;
    }
    case "removeLesson":
      await db.lesson.delete({ where: { number: num.parse(input) } });
      break;
    case "resource": {
      const { numbers, ...d } = z
        .object({
          kind: z.enum(["material", "homework"]).default("material"),
          code: title,
          title,
          description: text,
          url,
          fileId: text.nullish(),
          numbers: z.array(num),
        })
        .parse(input);
      if (d.code.startsWith("lesson-"))
        ensure(d.url || d.fileId, "یک فایل یا پیوند اضافه کنید.");
      if (d.kind === "homework")
        ensure(
          numbers.length > 0 && (d.url || d.fileId),
          "فایل یا لینک تکلیف و جلسهٔ مربوط را انتخاب کنید.",
        );
      const data = {
        ...d,
        fileId: await file(
          d.fileId,
          d.kind === "homework" ? "homework" : "resource",
        ),
      };
      const link = numbers.map((number) => ({ number }));
      await db.resource.upsert({
        where: { code: d.code },
        create: { ...data, lessons: { connect: link } },
        update: { ...data, lessons: { set: link } },
      });
      break;
    }
    case "removeResource":
      await db.resource.delete({ where: { code: title.parse(input) } });
      break;
    default:
      throw new Error("درخواست ناشناخته است.");
  }
}
