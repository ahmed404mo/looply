import type { ChildPath } from "../types";

export type RawAddChildInput = {
  name: string;
  path: ChildPath | null;
  conditions: string[];
};

/** Reads the untrusted form into the feature's own shape. */
export function readAddChildInput(formData: FormData): RawAddChildInput {
  const rawPath = String(formData.get("path") ?? "NORMAL");
  return {
    name: String(formData.get("name") ?? "").trim(),
    path: rawPath === "NORMAL" || rawPath === "SPECIAL_NEEDS" ? rawPath : null,
    conditions: formData
      .getAll("conditions")
      .map((value) => String(value).trim())
      .filter(Boolean),
  };
}

/**
 * A non-ordinary path is only meaningful when at least one condition is
 * chosen, so the dashboard form follows the same rule as registration.
 */
export function isValidAddChildInput(input: RawAddChildInput): boolean {
  return (
    input.name.length > 0 &&
    input.path !== null &&
    (input.path !== "SPECIAL_NEEDS" || input.conditions.length > 0)
  );
}
