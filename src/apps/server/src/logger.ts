/**
 * logger.ts
 *
 * The server's log: JSON lines from pino, one per request. Off unless
 * LOG_LEVEL is set.
 */

import { ResumdError } from "@resumd/core/utils/error.ts";
import type { EnvironmentVariables } from "@resumd/core/utils/types.ts";
import type { MiddlewareHandler } from "hono";
import { type DestinationStream, type Logger, pino } from "pino";

const REQUEST_COMPLETED = "request completed";

enum LogLevel {
  DEBUG = "debug",
  INFO = "info",
  WARN = "warn",
  ERROR = "error",
  SILENT = "silent",
}

const unknownLevel = (level: string): string =>
  `LOG_LEVEL is "${level}". Use one of: ${Object.values(LogLevel).join(", ")}.`;

function readLevel(environmentVariables: EnvironmentVariables): LogLevel {
  const requested = environmentVariables.LOG_LEVEL || LogLevel.SILENT;
  const level = Object.values(LogLevel).find((known) => known === requested);
  if (level === undefined) throw new ResumdError(unknownLevel(requested));
  return level;
}

function levelFor(status: number): "info" | "warn" | "error" {
  if (status >= 500) return "error";
  if (status >= 400) return "warn";
  return "info";
}

export function createLogger(
  environmentVariables: EnvironmentVariables,
  destination?: DestinationStream,
): Logger {
  const options = {
    level: readLevel(environmentVariables),
    formatters: { level: (label: string) => ({ level: label }) },
  };
  return pino(options, destination);
}

/**
 * Logs each request once it's answered. Only the method, path, status and time:
 * bodies and headers hold the resume and must stay out of the log.
 */
export function requestLogger(logger: Logger): MiddlewareHandler {
  return async (context, next) => {
    const startedAt = performance.now();
    await next();
    logger[levelFor(context.res.status)](
      {
        method: context.req.method,
        path: context.req.path,
        status: context.res.status,
        durationMs: Math.round(performance.now() - startedAt),
        err: context.error,
      },
      REQUEST_COMPLETED,
    );
  };
}
