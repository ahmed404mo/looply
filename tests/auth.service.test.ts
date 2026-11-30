import { beforeEach, describe, expect, it, vi } from "vitest";

const userCreate = vi.fn();
const childCreate = vi.fn();
const transaction = vi.fn((callback: (tx: unknown) => unknown) =>
  callback({
    user: { create: (...args: unknown[]) => userCreate(...args) },
    child: { create: (...args: unknown[]) => childCreate(...args) },
  }),
);

vi.mock("@/lib/prisma", () => ({
  default: {
    $transaction: (...args: unknown[]) => transaction(...(args as [never])),
  },
}));

vi.mock("@/server/auth/password", () => ({
  hashPassword: vi.fn(() => "hashed"),
}));

import { EmailTakenError, registerParent } from "@/features/auth/server/service";

const normalInput = {
  name: "Parent",
  email: "p@example.com",
  password: "secret123",
  path: "NORMAL" as const,
  consent: true,
  conditions: [] as string[],
  childName: "Kid",
  locale: "en" as const,
};

beforeEach(() => {
  userCreate.mockReset();
  childCreate.mockReset();
  transaction.mockClear();
});

describe("registerParent — ذرّي ودور ثابت", () => {
  it("المستخدم والطفل يتعملوا في transaction واحدة ودور PARENT", async () => {
    userCreate.mockResolvedValue({ id: "u1" });
    childCreate.mockResolvedValue({ id: "c1" });

    await registerParent(normalInput);

    expect(transaction).toHaveBeenCalledTimes(1);
    expect(userCreate.mock.calls[0][0].data).toMatchObject({
      role: "PARENT",
      specialNeeds: null,
    });
    expect(childCreate.mock.calls[0][0].data).toMatchObject({
      parentId: "u1",
      name: "Kid",
      path: "NORMAL",
    });
  });

  it("SPECIAL_NEEDS بيخزّن الشروط على ولي الأمر", async () => {
    userCreate.mockResolvedValue({ id: "u1" });
    childCreate.mockResolvedValue({ id: "c1" });

    await registerParent({
      ...normalInput,
      path: "SPECIAL_NEEDS",
      consent: true,
  conditions: ["/autism", "ADHD"],
    });

    expect(userCreate.mock.calls[0][0].data.specialNeeds).toBe(
      "/autism, ADHD",
    );
  });

  it("فشل الطفل يتراجع عن المستخدم (مفيش حساب يتيم)", async () => {
    userCreate.mockResolvedValue({ id: "u1" });
    childCreate.mockRejectedValue(new Error("child failed"));

    await expect(registerParent(normalInput)).rejects.toThrow("child failed");
  });

  it("بريد مكرر → EmailTakenError", async () => {
    userCreate.mockRejectedValue({ code: "P2002" });

    await expect(registerParent(normalInput)).rejects.toBeInstanceOf(
      EmailTakenError,
    );
  });
});
