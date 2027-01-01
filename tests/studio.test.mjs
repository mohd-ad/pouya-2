import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, copyFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { PrismaClient } from "@prisma/client";
const tmp = mkdtempSync(resolve(".test-"));
const schema = join(tmp, "schema.prisma");
copyFileSync("prisma/schema.prisma", schema);
writeFileSync(join(tmp, "studio.db"), "");
execFileSync(
  process.execPath,
  [
    "node_modules/prisma/build/index.js",
    "db",
    "push",
    "--schema",
    schema,
    "--skip-generate",
  ],
  { stdio: "pipe" },
);
const db = (globalThis.studio = new PrismaClient({
  datasourceUrl: "file:" + join(tmp, "studio.db").replaceAll("\\", "/"),
}));
after(async () => {
  await db.$disconnect();
  rmSync(tmp, { recursive: true, force: true });
});
process.env.STUDIO_DEMO = "1";
delete process.env.STUDIO_ADMIN_PASSWORD;
delete process.env.STUDIO_SUPPORT_PASSWORD;
const { main, validateSessions } = await import("../prisma/seed.ts");
const { action, snapshot } = await import("../lib/service.ts");
await main();
const find = (login) => db.user.findUniqueOrThrow({ where: { login } });
const [a, p, q, r] = await Promise.all(
  ["admin", "70101", "70102", "70103"].map(find),
);
test("۲۴ جلسه با زمان‌بندی پیوسته و ۱۶ منبع", async () => {
  assert.deepEqual(validateSessions(), {
    lessons: 24,
    slots: 109,
    workshops: 12,
  });
  await main();
  const s = await snapshot(a);
  assert.equal(s.lessons.length, 24);
  assert.equal(s.people.length, 6);
  assert.equal(s.resources.length, 16);
  assert.equal(s.teams.length, 2);
  assert.equal(s.lessons[16].week, 11);
  assert.equal(s.lessons[23].week, 14);
});
test("دسترسی هنرجو و جداسازی داده‌های تیم‌ها", async () => {
  const s = await snapshot(p);
  assert.equal(s.people.length, 2);
  assert.ok(s.people.every((u) => !("password" in u)));
  assert.equal(s.people.find((u) => u.id === q.id).login, "");
  assert.equal(s.lessons[0].assistantNotes, "");
  assert.equal(s.lessons[4].schedule.length, 0);
  await assert.rejects(action(p, "removeUser", q.id));
  await assert.rejects(action(p, "submit", { lesson: 5, text: "x" }));
  await action(p, "entry", {
    kind: "chat",
    data: { text: "test group" },
    target: r.teamId,
  });
  assert.ok(
    (await snapshot(q)).entries.some((x) => x.data.text === "test group"),
  );
  assert.ok(
    !(await snapshot(r)).entries.some((x) => x.data.text === "test group"),
  );
});
test("تحویل، نمره، امتیاز، مجوز تیم و قفل دستی", async () => {
  await action(p, "submit", { lesson: 4, text: "فیلمنامه" });
  const sub = (await snapshot(p)).submissions[0];
  await action(a, "review", {
    id: sub.id,
    status: "approved",
    xp: 81,
    grade: 19,
    note: "خوب",
  });
  assert.equal((await snapshot(p)).submissions[0].grade, 19);
  assert.equal((await snapshot(q)).submissions.length, 0);
  await action(a, "gate", {
    teamId: p.teamId,
    number: 1,
    status: "approved",
    note: "",
    backup: "",
  });
  assert.equal((await snapshot(q)).lessons[4].open, true);
  assert.equal((await snapshot(r)).lessons[4].open, false);
  await action(a, "access", {
    teamId: p.teamId,
    numbers: [5, 6],
    mode: "locked",
  });
  assert.equal((await snapshot(q)).lessons[4].open, false);
  await action(a, "access", {
    teamId: p.teamId,
    numbers: [5, 6],
    mode: "auto",
  });
  assert.equal((await snapshot(q)).lessons[4].open, true);
});
test("نقد همتا تا زمان تأیید برای تیم سازنده پنهان است", async () => {
  await action(a, "access", { teamId: p.teamId, numbers: [23], mode: "open" });
  await action(p, "entry", {
    kind: "peer",
    target: r.teamId,
    data: { good1: "روایت", good2: "نور", better: "اصلاح صدا" },
  });
  const e = (await snapshot(a)).entries.find((e) => e.kind === "peer");
  assert.ok(!(await snapshot(r)).entries.some((x) => x.id === e.id));
  await action(a, "publish", { id: e.id, published: true });
  assert.ok((await snapshot(r)).entries.some((x) => x.id === e.id));
});
test("تیم‌سازی مکمل و گروه سه‌نفره در تعداد فرد", async () => {
  for (const i of [1, 2, 3, 4, 5])
    await action(a, "user", {
      name: "هنرجو " + i,
      login: "8080" + i,
      teamId: null,
      password: "1234",
      specialty: "",
      visual: i,
      narrative: 6 - i,
    });
  await action(a, "pair", {});
  const group = await db.user.findMany({
    where: { login: { startsWith: "8080" } },
    orderBy: { login: "asc" },
  });
  assert.equal(group[0].teamId, group[4].teamId);
  assert.equal(group.filter((p) => p.teamId === group[2].teamId).length, 3);
});
test("راهنمای هر ۲۴ جلسه و حفظ متن ویرایش‌شدهٔ سرپرست", async () => {
  const { guide } = await import("../lib/guides.ts");
  const lessons = (await snapshot(a)).lessons;
  const texts = lessons.map((l) => guide(l.output));
  assert.equal(new Set(texts).size, 24);
  lessons.forEach((l, i) => assert.notEqual(l.output, texts[i]));
  assert.equal(guide("تمرین اختصاصی کلاس"), "تمرین اختصاصی کلاس");
});
test("پشتیبان فقط تکالیف را بررسی می‌کند و طرح درس و یادداشت خصوصی دریافت نمی‌کند", async () => {
  const b = await find("support");
  await action(a, "teacherNote", { lesson: 1, value: "# نکتهٔ خصوصی" });
  await action(a, "summary", { lesson: 1, value: "خلاصهٔ مشترک" });
  for (const who of [b, p]) {
    const l = (await snapshot(who)).lessons[0];
    assert.equal(l.technicalGoals, "");
    assert.equal(l.privateNote, "");
    assert.deepEqual(l.schedule, []);
    assert.equal(l.summary, "خلاصهٔ مشترک");
    await assert.rejects(
      action(who, "teacherNote", { lesson: 1, value: "تغییر" }),
    );
  }
  assert.equal((await snapshot(a)).lessons[0].privateNote, "# نکتهٔ خصوصی");
  await action(q, "submit", { lesson: 2, text: "پاسخ" });
  const x = (await snapshot(b)).submissions.find((x) => x.userId === q.id);
  assert.ok(x);
  await action(b, "review", {
    id: x.id,
    status: "approved",
    grade: 17,
    xp: 20,
    note: "مناسب",
  });
  const s = await snapshot(q);
  assert.equal(s.submissions[0].grade, 17);
  assert.equal(s.teams.find((t) => t.id === q.teamId).points, 101);
  assert.ok(!(await snapshot(b)).entries.some((e) => e.kind === "chat"));
  await assert.rejects(action(b, "submit", { lesson: 1, text: "مورد" }));
  await assert.rejects(action(b, "access", { numbers: [5], mode: "open" }));
  await assert.rejects(action(b, "removeLesson", 7));
  await assert.rejects(
    action(p, "review", {
      id: x.id,
      status: "approved",
      grade: 20,
      xp: 500,
      note: "",
    }),
  );
});
test("تنظیم زمان جلسه و مهلت تحویل فقط با مدرس است", async () => {
  const at = "2027-01-21T11:00:00.000Z",
    event = {
      lesson: 1,
      title: "پایان فرصت تمرین",
      kind: "homework",
      at,
      note: "",
    };
  for (const u of [p, await find("support")])
    await assert.rejects(action(u, "event", event));
  await action(a, "sessionDate", { lesson: 1, at });
  await action(a, "event", event);
  const s = await snapshot(p);
  assert.equal(s.lessons[0].scheduledAt.toISOString(), at);
  assert.equal(s.events[0].title, event.title);
  await action(a, "event", {
    ...event,
    id: s.events[0].id,
    kind: "project",
    lesson: null,
  });
  assert.equal((await snapshot(q)).events[0].kind, "project");
  await action(a, "removeEvent", s.events[0].id);
  assert.equal((await snapshot(q)).events.length, 0);
});
test("کار تیم برای اعضای همان گروه قابل مدیریت است", async () => {
  const teamId = p.teamId;
  await action(p, "task", { title: "طراحی", owner: q.id, teamId });
  const task = (await snapshot(q)).teams.find((t) => t.id === teamId).tasks[0];
  await action(q, "task", { id: task.id, done: true, teamId });
  assert.ok((await db.teamTask.findUnique({ where: { id: task.id } })).done);
  await assert.rejects(
    action(p, "task", { title: "کار", owner: r.id, teamId }),
  );
  await assert.rejects(action(r, "removeTask", { id: task.id, teamId }));
  assert.equal(
    (await snapshot(r)).teams.find((t) => t.id === teamId).tasks.length,
    0,
  );
  await action(p, "removeTask", { id: task.id, teamId });
});
test("پیوست تمرین با مجوز همان جلسه در دسترس است", async () => {
  const f = await db.media.create({
    data: {
      scope: "homework",
      name: "test.pdf",
      mime: "application/pdf",
      bytes: Buffer.from("sample"),
      userId: a.id,
    },
  });
  await action(a, "resource", {
    fileId: f.id,
    title: "برگهٔ تمرین",
    description: "",
    kind: "homework",
    url: "",
    code: "HW",
    numbers: [5],
  });
  for (const u of [q, await find("support")]) {
    const s = await snapshot(u);
    assert.ok(s.files.some((x) => x.id === f.id));
    assert.ok(s.resources.some((x) => x.code === "HW"));
  }
  const outside = await snapshot(r);
  assert.ok(!outside.resources.some((x) => x.code === "HW"));
  assert.ok(!outside.files.some((x) => x.id === f.id));
});
test("ساخت پشتیبان در کلاس قبلی و پایان نشست‌ها پس از تغییر رمز", async () => {
  const { matches } = await import("../lib/db.ts");
  const data = { name: "پشتیبان کلاس", password: "demo-support-account" };
  await db.user.delete({ where: { login: "support" } });
  await main();
  assert.equal(await db.user.count({ where: { role: "support" } }), 0);
  await assert.rejects(action(p, "supportAccount", data));
  await assert.rejects(
    action(a, "supportAccount", { ...data, password: "1234" }),
  );
  await action(a, "supportAccount", data);
  const b = await find("support");
  assert.equal(b.role, "support");
  assert.ok(await matches(data.password, b.password));
  await assert.rejects(action(b, "supportAccount", data));
  await db.loginSession.create({
    data: {
      userId: b.id,
      token: "test-session",
      expires: new Date(Date.now() + 3600000),
    },
  });
  await action(a, "supportAccount", {
    ...data,
    password: "updated-account-test",
  });
  assert.equal(await db.loginSession.count({ where: { userId: b.id } }), 0);
  const afterReset = await find("support");
  assert.equal(afterReset.id, b.id);
  assert.ok(!(await matches(data.password, afterReset.password)));
  assert.ok(await matches("updated-account-test", afterReset.password));
});
