import { beforeEach, describe, expect, it, vi } from "vitest";

const getServerSession = vi.fn();
const redirect = vi.fn((url: string): never => {
  throw new Error(`REDIRECT:${url}`);
});
const notFound = vi.fn((): never => {
  throw new Error("NOT_FOUND");
});
const childFindFirst = vi.fn();

vi.mock("next/server", () => ({
  connection: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("next-auth", () => ({
  getServerSession: (...args: unknown[]) => getServerSession(...args),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => redirect(url),
  notFound: () => notFound(),
}));

vi.mock("@/server/auth/options", () => ({ authOptions: {} }));

vi.mock("@/lib/prisma", () => ({
  default: { child: { findFirst: (...args: unknown[]) => childFindFirst(...args) } },
}));

import { requireOwnedChild, requireSession } from "@/server/auth/guards";

const parentSession = {
  user: { id: "parent-1", role: "PARENT", name: "Parent" },
  expires: "2099-01-01",
};
const adminSession = {
  user: { id: "admin-1", role: "ADMIN", name: "Admin" },
  expires: "2099-01-01",
};

beforeEach(() => {
  getServerSession.mockReset();
  redirect.mockClear();
  notFound.mockClear();
  childFindFirst.mockReset();
});

describe("requireSession — فصل صلاحيات الأدمن عن ولي الأمر", () => {
  it("مفيش جلسة → تحويل لصفحة الدخول", async () => {
    getServerSession.mockResolvedValue(null);
    await expect(requireSession("en", ["ADMIN"])).rejects.toThrow(
      "REDIRECT:/en/login",
    );
  });

  it("جلسة بدون roll → تحويل لصفحة الدخول", async () => {
    getServerSession.mockResolvedValue({ user: { id: "x" } });
    await expect(requireSession("ar")).rejects.toThrow("REDIRECT:/ar/login");
  });

  it("PARENT بيفتح مسار ADMIN → يتحوّل لdash لولى الأمر", async () => {
    getServerSession.mockResolvedValue(parentSession);
    await expect(requireSession("en", ["ADMIN"])).rejects.toThrow(
      "REDIRECT:/en/dashboard",
    );
  });

  it("ADMIN بيفتح مسار ADMIN → يعدّي", async () => {
    getServerSession.mockResolvedValue(adminSession);
    await expect(requireSession("en", ["ADMIN"])).resolves.toBe(adminSession);
  });

  it("ADMIN يقدر يفتح لوحة ولي الأمر كمان (القاعدة المعلنة)", async () => {
    getServerSession.mockResolvedValue(adminSession);
    await expect(
      requireSession("ar", ["PARENT", "ADMIN"]),
    ).resolves.toBe(adminSession);
  });
});

describe("requireOwnedChild — منع تعديل childId", () => {
  it("childId فاضي → notFound", async () => {
    getServerSession.mockResolvedValue(parentSession);
    await expect(requireOwnedChild("", "en")).rejects.toThrow("NOT_FOUND");
  });

  it("طفل مش مملوك للي دخوله → notFound", async () => {
    getServerSession.mockResolvedValue(parentSession);
    childFindFirst.mockResolvedValue(null);
    await expect(requireOwnedChild("someone-elses-child", "en")).rejects.toThrow(
      "NOT_FOUND",
    );
    expect(childFindFirst.mock.calls[0][0].where).toEqual({
      id: "someone-elses-child",
      parentId: "parent-1",
    });
  });

  it("طفل مملوك → يرجّع الجلسة والطفل", async () => {
    const owned = { id: "mine", parentId: "parent-1" };
    getServerSession.mockResolvedValue(parentSession);
    childFindFirst.mockResolvedValue(owned);
    await expect(requireOwnedChild("mine", "en")).resolves.toEqual({
      session: parentSession,
      child: owned,
    });
  });
});
