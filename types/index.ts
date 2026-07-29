/**
 * Shared domain types and DTOs.
 * Never expose Prisma models directly to the UI.
 */

export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
};

export type ApiErrorResponse = {
  success: false;
  error: {
    code: string;
    message: string;
  };
};

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export type PaginatedResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type Id = string;

export type Timestamps = {
  createdAt: Date;
  updatedAt: Date;
};
