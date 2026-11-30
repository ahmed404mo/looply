import { beforeEach, describe, expect, it, vi } from "vitest";

const progressUpdateMany = vi.fn();
const progressFindUnique = vi.fn();
const childUpdate = vi.fn();
const childUpdateMany = vi.fn();
const transaction = vi.fn((callback: (tx: unknown) => unknown) =>
  callback({
    islandProgress: {
      updateMany: (...args: unknown[]) => progressUpdateMany(...args),
      findUnique: (...args: unknown[]) => progressFindUnique(...args),
    },
    child: { update: (...args: unknown[]) => childUpdate(...args) },
  }),
);

vi.mock("@/lib/prisma", () => ({
  default: {
    child: { updateMany: (...args: unknown[]) => childUpdateMany(...args) },
    $transaction: (...args: unknown[]) => transaction(...(args as [never])),
  },
}));

import {
  completeStory,
  consumeEnergy,
  LockedStoryError,
  NoEnergyError,
} from "@/features/explorer/server/service";

beforeEach(() => {
  progressUpdateMany.mockReset();
  progressFindUnique.mockReset();
  childUpdate.mockReset();
  childUpdateMany.mockReset();
  transaction.mockClear();
});

describe("completeStory — المكافأة مرة واحدة بس", () => {
  it("الاستعلام الشرطي هو اللي بيحدد من ياخد النجوم", async () => {
    progressUpdateMany.mockResolvedValue({ count: 1 });
    childUpdate.mockResolvedValue({ count: 1 });

    await expect(completeStory("c1", "Autism")).resolves.toEqual({
      rewarded: true,
    });

    const where = progressUpdateMany.mock.calls[0][0].where;
    expect(where).toEqual({
      childId: "c1",
      islandName: "Autism",
      isVideoWatched: true,
      isStoryCompleted: false,
    });
  });

  it("مفيش فيديو متشاف → القصة مقفولة ومفيش نجوم", async () => {
    progressUpdateMany.mockResolvedValue({ count: 0 });
    progressFindUnique.mockResolvedValue({ isVideoWatched: false });

    await expect(completeStory("c1", "Autism")).rejects.toBeInstanceOf(
      LockedStoryError,
    );
    expect(childUpdate).not.toHaveBeenCalled();
  });

  it("إعادة لعب قصة مكتملة → نجاح بدون صرف نجوم تانية", async () => {
    progressUpdateMany.mockResolvedValue({ count: 0 });
    progressFindUnique.mockResolvedValue({ isVideoWatched: true });

    await expect(completeStory("c1", "Autism")).resolves.toEqual({
      rewarded: false,
    });
    expect(childUpdate).not.toHaveBeenCalled();
  });

  it("النجوم بتتزاد جوّه نفس الـ transaction", async () => {
    progressUpdateMany.mockResolvedValue({ count: 1 });
    childUpdate.mockResolvedValue({ count: 1 });

    await completeStory("c1", "Autism");

    expect(transaction).toHaveBeenCalledTimes(1);
    expect(childUpdate.mock.calls[0][0]).toEqual({
      where: { id: "c1" },
      data: { tokens: { increment: 10 } },
    });
  });
});

describe("consumeEnergy — استهلاك ذرّي", () => {
  it("الشرط جوّه UPDATE عشان طلبين متزامنين ما يصرفوش نفس الطاقة", async () => {
    childUpdateMany.mockResolvedValue({ count: 1 });
    await consumeEnergy("c1");
    expect(childUpdateMany.mock.calls[0][0]).toEqual({
      where: { id: "c1", energy: { gt: 0 } },
      data: { energy: { decrement: 1 } },
    });
  });

  it("الطاقة خلصت → NoEnergyError", async () => {
    childUpdateMany.mockResolvedValue({ count: 0 });
    await expect(consumeEnergy("c1")).rejects.toBeInstanceOf(NoEnergyError);
  });
});
