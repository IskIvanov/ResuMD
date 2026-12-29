import { type Context, type Env, Hono } from "hono";
import { parseResumeMd } from "@resumd/core/resume-md/parser.ts";
import { describeCaught } from "@resumd/core/utils/error.ts";
import { validateResumeMd } from "@resumd/core/resume-md/schema.ts";

const app = new Hono();

app.get("/", (context: Context<Env>) => {
  return context.text("Server is running...");
});

// Validates the markdown agains the resumd schema.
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

// saves a new version of the cv
// app.post("/save", async (context: Context<Env>) => {
//   // const { markdown } = await context.req.json<{ markdown: string }>();
//   try {
//     // check if the markdown is valid if it is valid store it in a db
//     // add a db schema for the markdown
//   } catch (caught) {}
//   // save the markdown into a database
// });
export default app;
