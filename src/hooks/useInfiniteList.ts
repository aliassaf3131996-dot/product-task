import { useState, useCallback, useMemo, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { InfiniteData, QueryKey } from "@tanstack/react-query";

interface UseInfiniteListOptions<TPage, TItem> {
  queryKey: QueryKey;
  queryFn: (pageParam: number) => Promise<TPage>;
  select: (page: TPage) => TItem[];
  getNextPageParam: (lastPage: TPage) => number | undefined;
  initialPageParam?: number;
  enabled?: boolean;
}

export function useInfiniteList<TPage, TItem>({
  queryKey,
  queryFn,
  select,
  getNextPageParam,
  initialPageParam = 0,
  enabled = true,
}: UseInfiniteListOptions<TPage, TItem>) {
  const [refreshing, setRefreshing] = useState(false);

  // Stable ref for select to avoid useMemo deps issue
  const selectRef = useRef(select);
  selectRef.current = select;

  const query = useInfiniteQuery<TPage, Error, InfiniteData<TPage>, QueryKey, number>({
    queryKey,
    queryFn: ({ pageParam }) => queryFn(pageParam),
    getNextPageParam,
    initialPageParam,
    enabled,
  });

  const data = useMemo(
    () => query.data?.pages.flatMap((page) => selectRef.current(page)) ?? [],
    [query.data],
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await query.refetch();
    setRefreshing(false);
  }, [query]);

  const onEndReached = useCallback(() => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      void query.fetchNextPage();
    }
  }, [query]);

  return {
    data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    refetch: query.refetch,
    refreshing,
    onRefresh,
    onEndReached,
    onEndReachedThreshold: 0.4 as const,
  };
}
