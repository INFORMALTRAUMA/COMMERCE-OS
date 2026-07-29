import pino, { type Logger } from "pino";

const isDevelopment = process.env.NODE_ENV === "development";

/**
 * Structured application logger (Pino).
 * Never log passwords, tokens, secrets, payment details, or PII.
 */
export const logger: Logger = pino({
  level: process.env.LOG_LEVEL ?? (isDevelopment ? "debug" : "info"),
  base: {
    service: "commerce-os",
  },
  ...(isDevelopment
    ? {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        },
      }
    : {}),
});

export function createLogger(module: string): Logger {
  return logger.child({ module });
}

export type { Logger };
