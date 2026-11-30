import { beforeEach, describe, expect, it, vi } from "vitest";

const userFindUnique = vi.fn();
const userUpdate = vi.fn();
const tokenDeleteMany = vi.fn();
const tokenCreate = vi.fn();
const tokenFindUnique = vi.fn();
const tokenUpdateMany = vi.fn();
const transaction = vi.fn((arg: unknown) => {
  // Support both $transaction([...]) and the interactive $transaction(tx => …)
  // form: the callback receives a client backed by the same mocked models.
  if (typeof arg === "function") {
    const tx = {
      user: { update: (...a: unknown[]) => userUpdate(...a) },
      passwordResetToken: {
        updateMany: (...a: unknown[]) => tokenUpdateMany(...a),
      },
    };
    return (arg as (tx: unknown) => unknown)(tx);
  }
  return Promise.all(arg as unknown[]);
});
const sendMail = vi.fn();

vi.mock("@/lib/prisma", () => ({
  default: {
    user: {
      findUnique: (...args: unknown[]) => userFindUnique(...args),
      update: (...args: unknown[]) => userUpdate(...args),
    },
    passwordResetToken: {
      deleteMany: (...args: unknown[]) => tokenDeleteMany(...args),
      create: (...args: unknown[]) => tokenCreate(...args),
      findUnique: (...args: unknown[]) => tokenFindUnique(...args),
      updateMany: (...args: unknown[]) => tokenUpdateMany(...args),
    },
    $transaction: (...args: unknown[]) => transaction(...(args as [never])),
  },
}));

vi.mock("@/server/auth/password", () => ({
  hashPassword: vi.fn(() => "hashed"),
}));

vi.mock("@/server/mail", () => ({
  sendMail: (...args: unknown[]) => sendMail(...args),
}));

import {
  requestPasswordReset,
  resetPassword,
  ResetTokenInvalidError,
} from "@/features/auth/server/reset-service";
import { hashResetToken } from "@/server/auth/reset-token";

beforeEach(() => {
  for (const fn of [
    userFindUnique,
    userUpdate,
    tokenDeleteMany,
    tokenCreate,
    tokenFindUnique,
    tokenUpdateMany,
    sendMail,
  ]) {
    fn.mockReset();
  }
  transaction.mockClear();
});

describe("requestPasswordReset", () => {
  it("does nothing for an unknown email (no enumeration)", async () => {
    userFindUnique.mockResolvedValue(null);
    await requestPasswordReset("ghost@example.com", "en");
    expect(tokenCreate).not.toHaveBeenCalled();
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("replaces old tokens and emails a fresh link", async () => {
    userFindUnique.mockResolvedValue({
      id: "u1",
      email: "p@example.com",
      name: "Parent",
    });
    await requestPasswordReset("p@example.com", "ar");
    expect(transaction).toHaveBeenCalledOnce();
    expect(tokenDeleteMany).toHaveBeenCalledWith({ where: { userId: "u1" } });
    expect(tokenCreate).toHaveBeenCalledOnce();
    const created = tokenCreate.mock.calls[0][0] as {
      data: { tokenHash: string; expiresAt: Date };
    };
    expect(created.data.tokenHash).toMatch(/^[0-9a-f]{64}$/);
    expect(created.data.expiresAt.getTime()).toBeGreaterThan(Date.now());
    const mail = sendMail.mock.calls[0][0] as { to: string; text: string };
    expect(mail.to).toBe("p@example.com");
    expect(mail.text).toContain("/ar/reset-password?token=");
  });
});

describe("resetPassword", () => {
  it("rejects an unknown token", async () => {
    tokenFindUnique.mockResolvedValue(null);
    await expect(resetPassword("nope", "longenough1")).rejects.toBeInstanceOf(
      ResetTokenInvalidError,
    );
    expect(userUpdate).not.toHaveBeenCalled();
  });

  it("rejects an already-used token", async () => {
    tokenFindUnique.mockResolvedValue({
      id: "t1",
      userId: "u1",
      usedAt: new Date(),
      expiresAt: new Date(Date.now() + 60000),
    });
    await expect(resetPassword("x", "longenough1")).rejects.toBeInstanceOf(
      ResetTokenInvalidError,
    );
  });

  it("rejects an expired token", async () => {
    tokenFindUnique.mockResolvedValue({
      id: "t1",
      userId: "u1",
      usedAt: null,
      expiresAt: new Date(Date.now() - 1000),
    });
    await expect(resetPassword("x", "longenough1")).rejects.toBeInstanceOf(
      ResetTokenInvalidError,
    );
  });

  it("rejects when a concurrent request burned the token first", async () => {
    tokenFindUnique.mockResolvedValue({
      id: "t1",
      userId: "u1",
      usedAt: null,
      expiresAt: new Date(Date.now() + 60000),
    });
    tokenUpdateMany.mockResolvedValue({ count: 0 });
    await expect(resetPassword("x", "longenough1")).rejects.toBeInstanceOf(
      ResetTokenInvalidError,
    );
    expect(userUpdate).not.toHaveBeenCalled();
  });

  it("burns the token and updates the password", async () => {
    tokenFindUnique.mockResolvedValue({
      id: "t1",
      userId: "u1",
      usedAt: null,
      expiresAt: new Date(Date.now() + 60000),
    });
    tokenUpdateMany.mockResolvedValue({ count: 1 });
    await resetPassword("good-token", "longenough1");
    expect(tokenFindUnique).toHaveBeenCalledWith({
      where: { tokenHash: hashResetToken("good-token") },
    });
    expect(tokenUpdateMany).toHaveBeenCalledOnce();
    expect(userUpdate).toHaveBeenCalledWith({
      where: { id: "u1" },
      data: { password: "hashed" },
    });
  });
});
