/**
 * fetch-api.ts
 *
 * How the web app calls its own server (`src/apps/server`): sends a request,
 * then returns the JSON it answers with, checked against a schema.
 */

import { parseOrThrow } from "@resumd/core/utils/schema.ts";
import type { FetchFunction } from "@resumd/core/utils/types.ts";
import { z } from "zod";

const API_PREFIX = "/api";
const JSON_HEADERS = { "content-type": "application/json" };

const requestFailed = (endpoint: string, status: number): string =>
  `${endpoint} failed with status ${status}.`;

const unexpectedResponse = (endpoint: string): string =>
  `Unexpected response from ${endpoint}:`;

/** What the server answers with when it refuses or fails a request. */
const ServerErrorSchema = z.object({ error: z.string() });

export enum HttpMethod {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  DELETE = "DELETE",
}

interface FetchApiOptions<TResponse> {
  responseSchema: z.ZodType<TResponse>;
  method?: HttpMethod;
  body?: object;
  signal?: AbortSignal;
  fetch?: FetchFunction;
}

async function readJson(httpResponse: Response): Promise<unknown> {
  const responseText = await httpResponse.text();
  try {
    return JSON.parse(responseText);
  } catch {
    return undefined;
  }
}

async function assertSucceeded(
  endpoint: string,
  httpResponse: Response,
): Promise<void> {
  if (httpResponse.ok) return;

  const serverError = ServerErrorSchema.safeParse(await readJson(httpResponse));
  if (serverError.success) throw new Error(serverError.data.error);
  throw new Error(requestFailed(endpoint, httpResponse.status));
}

/**
 * Calls an endpoint of the server and checks the JSON it answers with.
 *
 * @param endpoint - The path without `/api`, e.g. `/validate`.
 * @param options - What to send and the schema the response must match.
 * @returns The checked response.
 * @throws If the server answers with an error or an unexpected response. An
 *   aborted call rejects with the signal's own reason, an `AbortError`.
 *
 * @example
 * await fetchAPI("/validate", {
 *   method: HttpMethod.POST,
 *   body: { markdown },
 *   signal: abortController.signal,
 *   responseSchema: ValidationSchema,
 * });
 */
export async function fetchAPI<TResponse>(
  endpoint: string,
  options: FetchApiOptions<TResponse>,
): Promise<TResponse> {
  const {
    responseSchema,
    body,
    fetch: sendRequest = globalThis.fetch,
    ...methodAndSignal
  } = options;

  const httpResponse = await sendRequest(`${API_PREFIX}${endpoint}`, {
    method: HttpMethod.GET,
    ...methodAndSignal,
    headers: JSON_HEADERS,
    body: JSON.stringify(body),
  });
  await assertSucceeded(endpoint, httpResponse);

  const responseJson = await readJson(httpResponse);
  return parseOrThrow(
    responseSchema,
    responseJson,
    unexpectedResponse(endpoint),
  );
}
