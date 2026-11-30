import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const findMany = vi.fn();
const updateMany = vi.fn();
const create = vi.fn();
const queryRaw = vi.fn();
const transaction = vi.fn((callback: (tx: unknown) => unknown) =>
  callback({
    $queryRaw: (...args: unknown[]) => queryRaw(...args),
    playSession: {
      updateMany: (...args: unknown[]) => updateMany(...args),
      create: (...args: unknown[]) => create(...args),
    },
  }),
);

vi.mock("@/lib/prisma", () => ({
  default: {
    playSession: {
      findMany: (...args: unknown[]) => findMany(...args),
    },
    $transaction: (...args: unknown[]) => transaction(...(args as [never])),
  },
}));

import {
  checkChildSession,
  COOLDOWN_MS,
  DAILY_PLAY_LIMIT_MS,
  startChildSession,
} from "@/features/explorer/server/session.service";

// Fixed point inside a UTC day so midnight math is deterministic.
const NOW = new Date("2026-06-15T10:00:00.000Z").getTime();
const MIDNIGHT = new Date("2026-06-15T00:00:00.000Z");

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  findMany.mockReset();
  updateMany.mockReset();
  create.mockReset();
  queryRaw.mockReset();
  transaction.mockClear();
});

afterEach(() => vi.useRealTimers());

describe("checkChildSession — نافذة اللعب والراحة", () => {
  it("مفيش جلسات → يسمح بلعب جديد بطول اليوم", async () => {
    findMany.mockResolvedValue([]);
    const result = await checkChildSession("c1");

    expect(result).toEqual({
      canPlay: true,
      isNewSession: true,
      timeLeftMs: DAILY_PLAY_LIMIT_MS,
    });
  });

  it("يمرّر فلتر الملكية والتاريخ على استعلام Prisma", async () => {
    findMany.mockResolvedValue([]);
    await checkChildSession("c1");
    const args = findMany.mock.calls[0][0];
    expect(args.where.childId).toBe("c1");
    expect(args.where.startTime.gte).toEqual(MIDNIGHT);
  });

  it("جلسة مفتوحة → يسمح باللعب لكنها مش جلسة جديدة", async () => {
    findMany.mockResolvedValue([
      {
        childId: "c1",
        startTime: new Date(NOW - 5 * 60_000),
        endTime: null,
      },
    ]);
    const result = await checkChildSession("c1");

    expect(result.canPlay).toBe(true);
    expect(result.isNewSession).toBe(false);
    expect(result.timeLeftMs).toBeLessThan(DAILY_PLAY_LIMIT_MS);
  });

  it("استهلاك كامل 20 دقيقة → يمنع اللعب ويحسب وقت الراحة", async () => {
    findMany.mockResolvedValue([
      {
        childId: "c1",
        startTime: MIDNIGHT,
        endTime: new Date(MIDNIGHT.getTime() + DAILY_PLAY_LIMIT_MS),
      },
    ]);
    const result = await checkChildSession("c1");

    expect(result.canPlay).toBe(false);
    expect(result.isNewSession).toBe(false);
    expect(result.timeLeftMs).toBe(
      Math.max(0, MIDNIGHT.getTime() + COOLDOWN_MS - NOW),
    );
  });
});

describe("startChildSession — ذرّي ضد التزامن", () => {
  it("يقفل صف الطفل ويقفل أي نافذة مفتوحة قبل ما يفتح جلسة جديدة", async () => {
    updateMany.mockResolvedValue({ count: 1 });
    create.mockResolvedValue({ id: "s1" });

    await startChildSession("c1");

    expect(transaction).toHaveBeenCalledTimes(1);
    expect(queryRaw).toHaveBeenCalledTimes(1);
    expect(updateMany.mock.calls[0][0]).toEqual({
      where: { childId: "c1", endTime: null },
      data: { endTime: new Date(NOW) },
    });
    expect(create.mock.calls[0][0]).toEqual({
      data: { childId: "c1", startTime: new Date(NOW) },
    });
  });

  it("كل العمليات جوّه نفس الـ transaction — مفيش create برّه", async () => {
    updateMany.mockResolvedValue({ count: 0 });
    create.mockResolvedValue({ id: "s1" });

    await startChildSession("c1");

    expect(create).toHaveBeenCalledTimes(1);
    expect(queryRaw).toHaveBeenCalledTimes(1);
    expect(findMany).not.toHaveBeenCalled();
  });
});
