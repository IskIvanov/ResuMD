import { type Context, type Env, Hono } from "hono";
import { parseResumeMd } from "@resumd/core/resume-md/parser.ts";
import { describeCaught } from "@resumd/core/utils/error.ts";
import { validateResumeMd } from "@resumd/core/resume-md/schema.ts";

const app = new Hono();

app.get("/", (context: Context<Env>) => {
  return context.text("Hello Hono!");
});

app.post("/validate", async (context: Context<Env>) => {
  const { markdown } = await context.req.json<{ markdown: string }>();
  try {
    const resume = parseResumeMd(markdown);
    const validatedResume = validateResumeMd(resume);

    if (validatedResume) {
      return context.json({ isValid: true });
    } else {
      return context.json({ isValid: false, error: "Invalid resume" }, 400);
    }
  } catch (caught) {
    return context.json({ isValid: false, error: describeCaught(caught) }, 400);
  }
});

// app.post()
export default app;
