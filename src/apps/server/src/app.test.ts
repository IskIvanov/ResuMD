import { HTTPException } from "hono/http-exception";
import { expect, test } from "vitest";
import { createApp } from "./app.ts";
import { createLogger } from "./logger.ts";

const saveNothing = async (): Promise<undefined> => undefined;
const listNothing = async (): Promise<[]> => [];

test("logs one info line for a successful request", async () => {
  const logLines: string[] = [];
  const app = createApp(
    createLogger(
      { LOG_LEVEL: "info" },
      { write: (line: string) => logLines.push(line) },
    ),
    saveNothing,
    listNothing,
  );

  await app.request("/");

  expect(logLines.map((line) => JSON.parse(line))).toEqual([
    expect.objectContaining({
      level: "info",
      method: "GET",
      path: "/",
      status: 200,
      durationMs: expect.any(Number),
      msg: "request completed",
    }),
  ]);
});

test("warns about a rejected resume without logging its text", async () => {
  const logLines: string[] = [];
  const app = createApp(
    createLogger(
      { LOG_LEVEL: "info" },
      { write: (line: string) => logLines.push(line) },
    ),
    saveNothing,
    listNothing,
  );

  await app.request("/validate", {
    method: "POST",
    body: JSON.stringify({ markdown: "# Jane Doe\n\n• Led Acme BV" }),
  });

  expect(logLines.map((line) => JSON.parse(line))).toEqual([
    expect.objectContaining({ level: "warn", path: "/validate", status: 400 }),
  ]);
  expect(logLines.join()).not.toMatch(/Jane Doe|Acme/);
});

test("logs an unhandled error with its stack and hides it from the client", async () => {
  const logLines: string[] = [];
  const app = createApp(
    createLogger(
      { LOG_LEVEL: "info" },
      { write: (line: string) => logLines.push(line) },
    ),
    saveNothing,
    listNothing,
  );
  app.get("/broken", () => {
    throw new Error("database unreachable");
  });

  const httpResponse = await app.request("/broken");

  expect(await httpResponse.text()).toBe("Internal Server Error");
  expect(logLines.map((line) => JSON.parse(line))).toEqual([
    expect.objectContaining({
      level: "error",
      status: 500,
      err: expect.objectContaining({
        message: "database unreachable",
        stack: expect.stringContaining("app.test.ts"),
      }),
    }),
  ]);
});

test("refuses a body that isn't JSON without logging its text", async () => {
  const logLines: string[] = [];
  const app = createApp(
    createLogger(
      { LOG_LEVEL: "info" },
      { write: (line: string) => logLines.push(line) },
    ),
    saveNothing,
    listNothing,
  );

  const httpResponse = await app.request("/validate", {
    method: "POST",
    body: "# Jane Doe",
  });

  expect(httpResponse.status).toBe(400);
  expect(logLines.join()).not.toContain("Jane");
});

test("keeps the status of an HTTPException", async () => {
  const app = createApp(createLogger({}), saveNothing, listNothing);
  app.get("/private", () => {
    throw new HTTPException(401);
  });

  const httpResponse = await app.request("/private");

  expect(httpResponse.status).toBe(401);
});

test("lists the saved versions on the timeline in the order they are read", async () => {
  const app = createApp(createLogger({}), saveNothing, async () => [
    { id: 2, createdAt: new Date("2027-01-01T14:58:00Z") },
    { id: 1, createdAt: new Date("2027-01-01T11:20:00Z") },
  ]);

  const httpResponse = await app.request("/timeline");

  expect(await httpResponse.json()).toEqual({
    versions: [
      { id: 2, createdAt: "2027-01-01T14:58:00.000Z" },
      { id: 1, createdAt: "2027-01-01T11:20:00.000Z" },
    ],
  });
});
