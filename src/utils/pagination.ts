export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export const getPaginationOptions = (query: { page?: unknown; limit?: unknown }): PaginationParams => {
  const page = Math.max(1, parseInt(query.page as string) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(query.limit as string) || 10)); // Default 10, max 100
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

export const getPaginationMetadata = (totalItems: number, page: number, limit: number) => {
  const totalPages = Math.ceil(totalItems / limit);
  return {
    page,
    limit,
    totalItems,
    totalPages,
  };
};
