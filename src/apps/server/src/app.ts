import { type Context, type Env, Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { parseResumeMd } from "@resumd/core/resume-md/parser.ts";
import { describeCaught } from "@resumd/core/utils/error.ts";
import { validateResumeMd } from "@resumd/core/resume-md/schema.ts";
import type { Logger } from "pino";
import { requestLogger } from "./logger.ts";

const UNHANDLED_ERROR = "Internal Server Error";
const BODY_NOT_JSON = "The request body must be JSON.";

export function createApp(logger: Logger): Hono {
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

      if (validatedResume) {
        return context.json({ isValid: true });
      } else {
        return context.json({ isValid: false, error: "Invalid resume" }, 400);
      }
    } catch (caught) {
      return context.json(
        { isValid: false, error: describeCaught(caught) },
        400,
      );
    }
  });

  // saves a new version of the cv
  app.post("/save", async (context: Context<Env>) => {
    const { markdown } = await context.req.json<{ markdown: string }>();
    try {
      const resume = parseResumeMd(markdown);
      const validatedResume = validateResumeMd(resume);
      if (validatedResume) {
        // insert the markdown into a database
        // TODO: add insertion query to the DB.
        // db.insert({ markdown, createdAt: new Date() });
      }
      // check if the markdown is valid if it is valid store it in a db
      // add a db schema for the markdown
    } catch (caught) {
      return context.json(
        { isValid: false, error: describeCaught(caught) },
        400,
      );
    }
    // save the markdown into a database
  });

  return app;
}
