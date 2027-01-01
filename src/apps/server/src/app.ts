import { type Context, type Env, Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { parseResumeMd } from "@resumd/core/resume-md/parser.ts";
import { describeCaught } from "@resumd/core/utils/error.ts";
import { validateResumeMd } from "@resumd/core/resume-md/schema.ts";
import type { Logger } from "pino";
import { requestLogger } from "./logger.ts";
import type { NewResumeVersion } from "./db/queries/insert.ts";
import type { ResumeVersionSummary } from "./db/queries/select.ts";

const UNHANDLED_ERROR = "Internal Server Error";
const BODY_NOT_JSON = "The request body must be JSON.";
const SAVED_NAME = "Resume.md";
const VALIDATION_ERROR = "Resume.md validation error";
const SAVE_STARTED = "Saving resume version";
const SAVE_SUCCEEDED = "Saved resume version";
const SAVE_REJECTED_NOT_JSON = "Resume not saved: body is not JSON";
const SAVE_REJECTED_INVALID = "Resume not saved: invalid Resume.md";

/** Saves a Version and answers with its id. */
type SaveResumeVersion = (
  newResumeVersion: NewResumeVersion,
) => Promise<number | undefined>;

/** Every saved Version, newest first. */
type ListResumeVersions = () => Promise<ResumeVersionSummary[]>;

export function createApp(
  logger: Logger,
  saveResumeVersion: SaveResumeVersion,
  listResumeVersions: ListResumeVersions,
): Hono {
  const app = new Hono();
  app.use(requestLogger(logger));
  // requestLogger logs the error; without this Hono also prints it unformatted.
  app.onError((error, context) => {
    if (error instanceof HTTPException) return error.getResponse();
    return context.text(UNHANDLED_ERROR, 500);
  });

  app.get("/", (context: Context<Env>) => {
    return context.text("Server is running...");
  });

  app.get("/timeline", async (context: Context<Env>) => {
    const versions = await listResumeVersions();
    return context.json({ versions });
  });

  // Validates the markdown agains the resumd schema.
  app.post("/validate", async (context: Context<Env>) => {
    let markdown: string;
    try {
      ({ markdown } = await context.req.json<{ markdown: string }>());
    } catch {
      // Not logged: the parser's message quotes the body, which is the resume.
      return context.json({ isValid: false, error: BODY_NOT_JSON }, 400);
    }
    try {
      const resume = parseResumeMd(markdown);
      const validatedResume = validateResumeMd(resume);
      // logger.info({ validatedResume }, "Validated resume");
      if (validatedResume) {
        return context.json({ isValid: true });
      } else {
        return context.json({ isValid: false, error: "Invalid resume" }, 400);
      }
    } catch (caught) {
      logger.debug({ err: caught }, VALIDATION_ERROR);
      return context.json(
        { isValid: false, error: describeCaught(caught) },
        400,
      );
    }
  });

  // saves a new version of the cv
  app.post("/save", async (context: Context<Env>) => {
    let markdown: string;
    try {
      ({ markdown } = await context.req.json<{ markdown: string }>());
    } catch {
      logger.warn(SAVE_REJECTED_NOT_JSON);
      return context.json({ success: false, error: BODY_NOT_JSON }, 400);
    }
    let newResumeVersion: NewResumeVersion;
    try {
      const resume = validateResumeMd(parseResumeMd(markdown));
      newResumeVersion = { markdown, resume };
    } catch (caught) {
      logger.warn(SAVE_REJECTED_INVALID);
      // Debug only: a parser error can quote a line of the resume.
      logger.debug({ err: caught }, VALIDATION_ERROR);
      return context.json(
        { success: false, error: describeCaught(caught) },
        400,
      );
    }
    // Outside the try: a database failure is a 500, not an invalid resume.
    logger.debug(SAVE_STARTED);
    const versionId = await saveResumeVersion(newResumeVersion);
    logger.info({ versionId }, SAVE_SUCCEEDED);
    return context.json({ success: true, saved: SAVED_NAME });
  });

  return app;
}
