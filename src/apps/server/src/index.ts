import { createApp } from "./app.ts";
import { createLogger } from "./logger.ts";

export default createApp(createLogger(process.env));
