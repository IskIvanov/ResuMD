import { expect, onTestFinished, test, vi } from "vitest";
import { z } from "zod";
import { fetchAPI, HttpMethod } from "./fetch-api.ts";

const ValidationSchema = z.object({ isValid: z.boolean() });

test("sends the body as JSON and returns the checked response", async () => {
  const fetch = vi.fn(async () => Response.json({ isValid: true }));

  const validation = await fetchAPI("/validate", {
    method: HttpMethod.POST,
    body: { markdown: "# Jane Doe" },
    responseSchema: ValidationSchema,
    fetch,
  });

  expect(validation).toEqual({ isValid: true });
  expect(fetch).toHaveBeenCalledWith("/api/validate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: '{"markdown":"# Jane Doe"}',
  });
});

test("rejects with AbortError when aborted while the response arrives", async () => {
  const abortController = new AbortController();
  const pendingValidation = fetchAPI("/validate", {
    responseSchema: ValidationSchema,
    signal: abortController.signal,
    fetch: async (_url, httpRequest) =>
      new Response(
        new ReadableStream({
          start(stream) {
            httpRequest?.signal?.addEventListener("abort", () =>
              stream.error(httpRequest.signal?.reason),
            );
          },
        }),
      ),
  });

  setTimeout(() => abortController.abort());

  await expect(pendingValidation).rejects.toMatchObject({ name: "AbortError" });
});

test("throws the server's message for an error response", async () => {
  await expect(
    fetchAPI("/validate", {
      responseSchema: ValidationSchema,
      fetch: async () =>
        Response.json({ error: "Markdown is required" }, { status: 400 }),
    }),
  ).rejects.toThrow("Markdown is required");
});

test("names the endpoint and status when an error response isn't JSON", async () => {
  await expect(
    fetchAPI("/validate", {
      responseSchema: ValidationSchema,
      fetch: async () => new Response("Internal Server Error", { status: 500 }),
    }),
  ).rejects.toThrow("/validate failed with status 500.");
});

test("lists what's wrong when the response doesn't match the schema", async () => {
  await expect(
    fetchAPI("/validate", {
      responseSchema: ValidationSchema,
      fetch: async () => Response.json({ isValid: "yes" }),
    }),
  ).rejects.toThrow(/^Unexpected response from \/validate:\n {2}isValid: /);
});

test("names the endpoint when a successful response isn't JSON", async () => {
  await expect(
    fetchAPI("/validate", {
      responseSchema: ValidationSchema,
      fetch: async () => new Response("<!doctype html>"),
    }),
  ).rejects.toThrow("Unexpected response from /validate:");
});

test("sends a GET with the browser's fetch by default", async () => {
  const browserFetch = vi.fn(async () => Response.json({ isValid: true }));
  vi.stubGlobal("fetch", browserFetch);
  onTestFinished(() => {
    vi.unstubAllGlobals();
  });

  await fetchAPI("/validate", { responseSchema: ValidationSchema });

  expect(browserFetch).toHaveBeenCalledWith(
    "/api/validate",
    expect.objectContaining({ method: "GET" }),
  );
});
