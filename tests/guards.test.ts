import { beforeEach, describe, expect, it, vi } from "vitest";

const getServerSession = vi.fn();
const redirect = vi.fn((url: string): never => {
  throw new Error(`REDIRECT:${url}`);
});
const notFound = vi.fn((): never => {
  throw new Error("NOT_FOUND");
});
const childFindFirst = vi.fn();
const userFindUnique = vi.fn();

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
  default: {
    child: { findFirst: (...args: unknown[]) => childFindFirst(...args) },
    user: { findUnique: (...args: unknown[]) => userFindUnique(...args) },
  },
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
  userFindUnique.mockReset();
  userFindUnique.mockImplementation(
    async ({ where }: { where: { id: string } }) => {
      if (where.id === "parent-1") return { role: "PARENT", disabledAt: null };
      if (where.id === "admin-1") return { role: "ADMIN", disabledAt: null };
      return null;
    },
  );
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

describe("requireSession — إعادة التحقق من الجلسة ضد قاعدة البيانات", () => {
  it("حساب اتحذف بعد الدخول → الجلسة تتلغي ويتحوّل للدخول", async () => {
    getServerSession.mockResolvedValue({
      user: { id: "ghost-1", role: "PARENT", name: "Ghost" },
      expires: "2099-01-01",
    });
    await expect(requireSession("en")).rejects.toThrow("REDIRECT:/en/login");
  });

  it("حساب اتعطّل بعد الدخول → الجلسة تتلغي ويتحوّل للدخول", async () => {
    getServerSession.mockResolvedValue(parentSession);
    userFindUnique.mockResolvedValue({
      role: "PARENT",
      disabledAt: new Date("2026-11-30"),
    });
    await expect(requireSession("ar")).rejects.toThrow("REDIRECT:/ar/login");
  });

  it("صلاحية أدمن اتشالت من القاعدة → التوكن القديم مبيفتحش الأدمن", async () => {
    getServerSession.mockResolvedValue(adminSession);
    userFindUnique.mockResolvedValue({ role: "PARENT", disabledAt: null });
    await expect(requireSession("en", ["ADMIN"])).rejects.toThrow(
      "REDIRECT:/en/dashboard",
    );
  });

  it("صلاحية أدمن اتضافت في القاعدة → الجلسة بتعكسها فورًا", async () => {
    getServerSession.mockResolvedValue({ ...parentSession });
    userFindUnique.mockResolvedValue({ role: "ADMIN", disabledAt: null });
    const session = await requireSession("en", ["ADMIN"]);
    expect(session.user.role).toBe("ADMIN");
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
