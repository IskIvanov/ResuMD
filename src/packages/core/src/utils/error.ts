/**
 * error.ts
 *
 * The app's base error, and generic helpers for errors the tools catch.
 */

/**
 * The base of every error the app throws: its message says what went wrong
 * and what to do.
 *
 * @example
 * throw new ResumdError(RESUME_UPDATE_FAILED, { cause: caught });
 */
export class ResumdError extends Error {
  override name = "ResumdError";
}

/**
 * Words a caught value as one line, led by its `code` when it has one, as
 * Bun's network errors do (`ConnectionRefused`, `CERT_HAS_EXPIRED`, …).
 *
 * @param error - Anything caught.
 * @returns `code: message`, the message alone, or the value as a string.
 *
 * @example
 * describeCaught(Object.assign(new Error("Unable to connect."), {
 *   code: "ConnectionRefused",
 * }));
 * // "ConnectionRefused: Unable to connect."
 */
export function describeCaught(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  if ("code" in error && typeof error.code === "string") {
    return `${error.code}: ${error.message}`;
  }
  return error.message;
}
