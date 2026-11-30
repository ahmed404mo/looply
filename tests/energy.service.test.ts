import { beforeEach, describe, expect, it, vi } from "vitest";

const updateMany = vi.fn();

vi.mock("@/lib/prisma", () => ({
  default: { child: { updateMany: (...args: unknown[]) => updateMany(...args) } },
}));

import {
  ENERGY_COST,
  MAX_ENERGY,
} from "@/features/energy/constants";
import {
  EnergyFullError,
  NotEnoughTokensError,
  refillEnergy,
} from "@/features/energy/server/service";

const child = { id: "c1", tokens: 20, energy: 1 };

describe("refillEnergy — منع الصرف المزدوج والإنفاق الزائد", () => {
  beforeEach(() => updateMany.mockReset());

  it("يكتب شروط الرصيد والطاقة جوّه UPDATE نفسه (مش بس في الذاكرة)", async () => {
    updateMany.mockResolvedValue({ count: 1 });

    await refillEnergy(child);

    expect(updateMany).toHaveBeenCalledTimes(1);
    const args = updateMany.mock.calls[0][0];
    expect(args.where.id).toBe("c1");
    expect(args.where.tokens).toEqual({ gte: ENERGY_COST });
    expect(args.where.energy).toEqual({ lt: MAX_ENERGY });
    expect(args.data).toEqual({
      tokens: { decrement: ENERGY_COST },
      energy: { increment: 1 },
    });
  });

  it("يرجع نجاح لما الشرط يتحقق", async () => {
    updateMany.mockResolvedValue({ count: 1 });
    await expect(refillEnergy(child)).resolves.toEqual({ count: 1 });
  });

  it("يرمي NotEnoughTokensError لما النجوم غير كفاية", async () => {
    updateMany.mockResolvedValue({ count: 0 });
    await expect(
      refillEnergy({ ...child, tokens: ENERGY_COST - 1 }),
    ).rejects.toBeInstanceOf(NotEnoughTokensError);
  });

  it("يرمي EnergyFullError لما الطاقة مليانة", async () => {
    updateMany.mockResolvedValue({ count: 0 });
    await expect(
      refillEnergy({ ...child, energy: MAX_ENERGY }),
    ).rejects.toBeInstanceOf(EnergyFullError);
  });

  it("الـ updateMany يتطلب التوكن والطاقة مع بعض — ضد الـ race condition", async () => {
    updateMany.mockResolvedValue({ count: 0 });
    await expect(
      refillEnergy({ ...child, tokens: 0, energy: MAX_ENERGY }),
    ).rejects.toBeInstanceOf(NotEnoughTokensError);
    expect(updateMany).toHaveBeenCalledTimes(1);
  });
});
