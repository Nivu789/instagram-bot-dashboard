export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface PaginatedResponse<T>
  extends ApiResponse<T[]> {
  pagination: Pagination;
}

export interface CursorPagination {
  hasNextPage: boolean;
  after: string | null;
}

export interface CursorResponse<T>
  extends ApiResponse<T[]> {
  pagination: CursorPagination;
}