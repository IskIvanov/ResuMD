import { createApp } from "./app.ts";
import { insertResumeVersion } from "./db/queries/insert.ts";
import { listResumeVersions } from "./db/queries/select.ts";
import { createLogger } from "./logger.ts";

export default createApp(
  createLogger(process.env),
  insertResumeVersion,
  listResumeVersions,
);
