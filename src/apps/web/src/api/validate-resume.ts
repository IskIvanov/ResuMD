import { z } from "zod";
import { fetchAPI, HttpMethod } from "./fetch-api.ts";

const VALIDATE_ENDPOINT = "/validate";
const ValidationSchema = z.object({ isValid: z.boolean() });

/**
 * Asks the server whether a Resume.md is valid.
 *
 * @param markdown - The text of the Resume.md.
 * @param signal - Cancels the request when aborted.
 * @throws If the resume is invalid, with the server's explanation, or if the
 *   request fails or is aborted.
 *
 * @example
 * await validateResume(markdown, abortController.signal);
 */
export async function validateResume(
  markdown: string,
  signal: AbortSignal,
): Promise<void> {
  await fetchAPI(VALIDATE_ENDPOINT, {
    method: HttpMethod.POST,
    body: { markdown },
    responseSchema: ValidationSchema,
    signal,
  });
}
