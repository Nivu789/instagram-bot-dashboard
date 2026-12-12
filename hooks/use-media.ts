"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { getMedia } from "@/services/media.service";

export const mediaKeys = {
  all: ["media"] as const,

  lists: () =>
    [...mediaKeys.all, "list"] as const,

  list: (limit: number) =>
    [...mediaKeys.lists(), limit] as const,
};

export const useMedia = (limit = 12) => {
  return useInfiniteQuery({
    queryKey: mediaKeys.list(limit),

    queryFn: ({ pageParam }) =>
      getMedia({
        limit,
        after: pageParam,
      }),

    initialPageParam: undefined as string | undefined,

    getNextPageParam: (lastPage) => {
      if (!lastPage.pagination.hasNextPage) {
        return undefined;
      }

      return lastPage.pagination.after || undefined;
    },
  });
};