export type RegisterField =
  | "name"
  | "childName"
  | "email"
  | "password"
  | "conditions"
  | "consent";

export type RegisterState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Partial<Record<RegisterField, string>>;
};

export type RegisterPath = "NORMAL" | "SPECIAL_NEEDS";

export type RegisterInput = {
  name: string;
  childName: string;
  email: string;
  password: string;
  path: RegisterPath;
  conditions: string[];
  consent: boolean;
};

export type ForgotPasswordState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Partial<Record<"email", string>>;
};

export type ResetPasswordState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Partial<Record<"password" | "confirm", string>>;
};
