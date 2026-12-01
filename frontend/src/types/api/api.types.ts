import type { PaginationMeta } from "../pagination/pagination.type";

export interface IApiErrorResponse {
  success: boolean;
  message: string;
  code: string;
  statusCode: number;
}

export interface IAxiosRes<T> {
  data: {
    message: string;
    success: boolean;
    data: T;
  };
}

export interface IApiResponse<T> {
  success: boolean;
  status: number;
  message: string;
  data: T;
  errors: unknown[] | null;
  pagination: PaginationMeta | null;
  timestamp: string;
  path: string;
}
