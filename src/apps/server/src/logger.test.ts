import { expect, test } from "vitest";
import { createLogger } from "./logger.ts";

test("drops lines below LOG_LEVEL", () => {
  const logLines: string[] = [];
  const logger = createLogger(
    { LOG_LEVEL: "warn" },
    { write: (line: string) => logLines.push(line) },
  );

  logger.info("request completed");
  logger.warn("request completed");

  expect(logLines.map((line) => JSON.parse(line).level)).toEqual(["warn"]);
});

test("names the allowed levels when LOG_LEVEL isn't one of them", () => {
  expect(() => createLogger({ LOG_LEVEL: "verbose" })).toThrow(
    'LOG_LEVEL is "verbose". Use one of: debug, info, warn, error, silent.',
  );
});

test("logs nothing when LOG_LEVEL isn't set", () => {
  const logLines: string[] = [];
  const logger = createLogger(
    {},
    { write: (line: string) => logLines.push(line) },
  );

  logger.error("request completed");

  expect(logLines).toEqual([]);
});
