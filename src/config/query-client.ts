import { QueryClient } from "@tanstack/react-query";

import type { ApiError } from "@/types/api.types";
import i18n from "@/lib/i18n";
import { showToastFromOutside } from "@/components/feedback/ToastProvider";

function handleQueryError(error: unknown): void {
  const apiError = error as ApiError;
  const message = apiError?.response?.data?.detail ?? apiError?.message;
  showToastFromOutside(message || i18n.t("common.error"), { type: "error" });
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
    mutations: {
      onError: handleQueryError,
    },
  },
});
