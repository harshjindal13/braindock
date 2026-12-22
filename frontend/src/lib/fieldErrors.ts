import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

/**
 * Shows the server's field errors next to their fields. The API sends them as
 * `{ errors: { fieldName: ["message", ...] } }` on a 400 (sign-up, sign-in and
 * saving content all use this shape). Returns true when at least one was shown,
 * so the caller can fall back to a general message when it returns false.
 */
export function applyServerFieldErrors<T extends FieldValues>(
  data: unknown,
  fields: readonly Path<T>[],
  setError: UseFormSetError<T>,
): boolean {
  const errors = (data as { errors?: unknown } | null | undefined)?.errors;
  if (!errors || typeof errors !== "object") return false;

  let shown = false;
  for (const field of fields) {
    const messages = (errors as Record<string, unknown>)[field];
    const first = Array.isArray(messages)
      ? messages.find((message) => typeof message === "string")
      : undefined;
    if (first) {
      setError(field, { type: "server", message: first });
      shown = true;
    }
  }
  return shown;
}
