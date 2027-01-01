import { expect, test } from "vitest";
import { readDatabaseUrl } from "./database-url.ts";

test("returns DATABASE_URL", () => {
  expect(
    readDatabaseUrl({ DATABASE_URL: "postgres://localhost:5432/resumd" }),
  ).toBe("postgres://localhost:5432/resumd");
});

test("says how to set DATABASE_URL when it's missing or empty", () => {
  const message = "DATABASE_URL is not set. Copy .env.example to .env.";

  expect(() => readDatabaseUrl({})).toThrow(message);
  expect(() => readDatabaseUrl({ DATABASE_URL: "" })).toThrow(message);
});
