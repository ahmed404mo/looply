import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";

/**
 * Real-database concurrency checks. These DO NOT touch the app's DATABASE_URL:
 * point TEST_DATABASE_URL at a throwaway Neon branch (or local Postgres) and
 * the module swaps the env before importing the Prisma singleton. Without the
 * env var the whole suite skips, so `npm test` stays safe by default.
 *
 *   TEST_DATABASE_URL=postgresql://... npm test
 */
if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  process.env.DATABASE_URL_UNPOOLED = process.env.TEST_DATABASE_URL;
}

const hasTestDb = Boolean(process.env.TEST_DATABASE_URL);

const { default: prisma } = await import("@/lib/prisma");
const { refillEnergy } = await import("@/features/energy/server/service");
const { consumeEnergy, completeStory } = await import(
  "@/features/explorer/server/service"
);
const { startChildSession } = await import(
  "@/features/explorer/server/session.service"
);

const email = `concurrency-test-${process.pid}@example.com`;
let childId = "";

async function resetChild(tokens: number, energy: number) {
  await prisma.playSession.deleteMany({ where: { child: { parent: { email } } } });
  await prisma.islandProgress.deleteMany({
    where: { child: { parent: { email } } },
  });
  const child = await prisma.child.findFirst({
    where: { parent: { email } },
  });
  if (!child) throw new Error("integration fixture missing");
  childId = child.id;
  await prisma.child.update({
    where: { id: childId },
    data: { tokens, energy },
  });
  return child;
}

beforeAll(async () => {
  if (!hasTestDb) return;
  await prisma.user.deleteMany({ where: { email } });
  const user = await prisma.user.create({
    data: {
      email,
      name: "Concurrency test",
      password: "test",
      role: "PARENT",
    },
  });
  await prisma.child.create({
    data: { parentId: user.id, name: "Test kid", path: "NORMAL" },
  });
});

afterAll(async () => {
  if (!hasTestDb) return;
  await prisma.user.deleteMany({ where: { email } });
  await prisma.$disconnect();
});

describe.skipIf(!hasTestDb)("Integration — التزامن على Postgres", () => {
  it("طلبين تجديد في نفس اللحظة: نجوم واحدة بس تُصرف", async () => {
    const child = await resetChild(10, 1);
    const results = await Promise.allSettled([
      refillEnergy(child),
      refillEnergy(child),
    ]);

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const fresh = await prisma.child.findUniqueOrThrow({
      where: { id: childId },
    });
    expect(fresh.tokens).toBe(0);
    expect(fresh.energy).toBe(2);
  });

  it("طلبين استهلاك في نفس اللحظة: طاقة واحدة بس تُخصم", async () => {
    await resetChild(0, 1);
    const results = await Promise.allSettled([
      consumeEnergy(childId),
      consumeEnergy(childId),
    ]);

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const fresh = await prisma.child.findUniqueOrThrow({
      where: { id: childId },
    });
    expect(fresh.energy).toBe(0);
  });

  it("قصة واحدة لا تمنح النجوم مرتين حتى مع استدعائين متزامنين", async () => {
    await resetChild(0, 3);
    await prisma.islandProgress.create({
      data: {
        childId,
        islandName: "Autism",
        isVideoWatched: true,
      },
    });

    const results = await Promise.all([
      completeStory(childId, "Autism"),
      completeStory(childId, "Autism"),
    ]);

    expect(results.filter((r) => r.rewarded)).toHaveLength(1);
    const fresh = await prisma.child.findUniqueOrThrow({
      where: { id: childId },
    });
    expect(fresh.tokens).toBe(10);
  });

  it("جلستان في نفس اللحظة: واحدة مفتوحة بس في النهاية", async () => {
    await resetChild(0, 3);
    await Promise.all([startChildSession(childId), startChildSession(childId)]);

    const open = await prisma.playSession.count({
      where: { childId, endTime: null },
    });
    expect(open).toBe(1);
  });
});
