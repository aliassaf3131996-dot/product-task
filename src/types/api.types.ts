import type { AxiosError } from "axios";

// ── API Response Wrappers ────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiErrorData {
  detail: string;
  status_code?: number;
  errors?: Record<string, string[]>;
}

export type ApiError = AxiosError<ApiErrorData>;
