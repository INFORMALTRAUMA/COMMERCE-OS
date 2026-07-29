import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";
import { toErrorMessage } from "@/lib/helpers";
import { HTTP_STATUS } from "@/config/constants";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types";

const log = createLogger("api");

export function apiSuccess<T>(
  data: T,
  status: number = HTTP_STATUS.OK,
): Response {
  const body: ApiSuccessResponse<T> = { success: true, data };
  return Response.json(body, { status });
}

export function apiError(error: unknown): Response {
  if (error instanceof AppError) {
    if (!error.isOperational) {
      log.error({ err: toErrorMessage(error), code: error.code }, error.message);
    } else {
      log.warn({ code: error.code }, error.message);
    }

    const body: ApiErrorResponse = {
      success: false,
      error: {
        code: error.code,
        message: error.message,
      },
    };

    return Response.json(body, { status: error.statusCode });
  }

  log.error({ err: toErrorMessage(error) }, "Unhandled API error");

  const body: ApiErrorResponse = {
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
    },
  };

  return Response.json(body, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR });
}
