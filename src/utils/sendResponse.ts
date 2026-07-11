import { Response } from 'express';

interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: PaginationMeta;
  metadata?: Record<string, unknown>;
  error?: unknown;
}

export const sendResponse = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T,
  pagination?: PaginationMeta,
  metadata?: Record<string, unknown>
): void => {
  const responseBody: ApiResponse<T> = {
    success: statusCode >= 200 && statusCode < 300,
    message,
    data,
  };

  if (pagination) {
    responseBody.pagination = pagination;
  }

  if (metadata) {
    responseBody.metadata = metadata;
  }

  res.status(statusCode).json(responseBody);
};
