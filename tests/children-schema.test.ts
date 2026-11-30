import { beforeEach, describe, expect, it, vi } from "vitest";

const create = vi.fn();

vi.mock("@/lib/prisma", () => ({
  default: { child: { create: (...args: unknown[]) => create(...args) } },
}));

import {
  isValidAddChildInput,
  readAddChildInput,
} from "@/features/children/schemas/child";
import { createChild } from "@/features/children/server/service";

function form(entries: Record<string, string | string[]>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      data.append(key, item);
    }
  }
  return data;
}

describe("add child — اختيار الإعاقة وربطه بالباك إند", () => {
  beforeEach(() => create.mockReset());

  it("يقرأ كل الشروط المختارة من الفورم", () => {
    const input = readAddChildInput(
      form({
        name: "  Lina  ",
        path: "SPECIAL_NEEDS",
        conditions: ["Autism", "ADHD"],
      }),
    );

    expect(input).toEqual({
      name: "Lina",
      path: "SPECIAL_NEEDS",
      conditions: ["Autism", "ADHD"],
    });
    expect(isValidAddChildInput(input)).toBe(true);
  });

  it("يرفض مسار الاحتياجات الخاصة من غير اختيار إعاقة", () => {
    const input = readAddChildInput(form({ name: "Lina", path: "SPECIAL_NEEDS" }));
    expect(isValidAddChildInput(input)).toBe(false);
  });

  it("المسار العادي مقبول من غير شروط", () => {
    const input = readAddChildInput(form({ name: "Lina", path: "NORMAL" }));
    expect(isValidAddChildInput(input)).toBe(true);
  });

  it("يخزّن الشروط على الطفل نفسه في قاعدة البيانات", async () => {
    create.mockResolvedValue({ id: "c2" });

    await createChild({
      parentId: "u1",
      name: "Lina",
      path: "SPECIAL_NEEDS",
      conditions: ["Autism", "ADHD"],
      locale: "en",
    });

    expect(create.mock.calls[0][0]).toMatchObject({
      data: {
        parentId: "u1",
        name: "Lina",
        path: "SPECIAL_NEEDS",
        conditions: "Autism, ADHD",
      },
    });
  });

  it("المسار العادي بيخزّن conditions فاضية", async () => {
    create.mockResolvedValue({ id: "c3" });

    await createChild({
      parentId: "u1",
      name: "Omar",
      path: "NORMAL",
      conditions: [],
      locale: "ar",
    });

    expect(create.mock.calls[0][0].data.conditions).toBeNull();
  });
});
