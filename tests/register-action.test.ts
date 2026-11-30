import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  class EmailTakenError extends Error {
    override name = "EmailTakenError";
  }
  return { EmailTakenError, registerParent: vi.fn() };
});

vi.mock("@/features/auth/server/service", () => mocks);

import { registerAction } from "@/features/auth/server/actions";
import { siteCopy } from "@/messages";

function validForm(locale: "en" | "ar" = "en"): FormData {
  const form = new FormData();
  form.set("locale", locale);
  form.set("name", "Parent");
  form.set("childName", "Kid");
  form.set("email", "parent@example.com");
  form.set("password", "secret123");
  form.set("path", "NORMAL");
  form.set("consent", "on");
  return form;
}

beforeEach(() => {
  mocks.registerParent.mockReset();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("registerAction — رسائل الخطأ", () => {
  it("validation بيرجّع أسماء الحقول مع رسالة الحقول المظللة", async () => {
    const form = validForm("ar");
    form.set("email", "not-an-email");
    form.set("password", "short");

    const state = await registerAction({}, form);

    expect(state.fieldErrors).toEqual({
      email: siteCopy.ar.signup.validation.email,
      password: siteCopy.ar.signup.validation.password,
    });
    expect(state.message).toBe(siteCopy.ar.signup.error);
  });

  it("البريد المكرر بيرجّع رسالة الإيميل فقط", async () => {
    mocks.registerParent.mockRejectedValue(new mocks.EmailTakenError());

    const state = await registerAction({}, validForm("ar"));

    expect(state.fieldErrors).toEqual({
      email: siteCopy.ar.signup.emailTaken,
    });
    expect(state.message).toBe(siteCopy.ar.signup.emailTaken);
  });

  it("أي فشل تاني بيرجّع رسالة خدمة منفصلة وبيسجّل السبب على السيرفر", async () => {
    const failure = Object.assign(new Error("connection lost"), {
      code: "P1001",
    });
    mocks.registerParent.mockRejectedValue(failure);

    const state = await registerAction({}, validForm("en"));

    expect(state).toEqual({ message: siteCopy.en.signup.serviceError });
    expect(console.error).toHaveBeenCalledWith(
      "[registerAction] registration failed",
      expect.objectContaining({ locale: "en", code: "P1001" }),
    );
  });
});
