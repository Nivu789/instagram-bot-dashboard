"use client";

import { useQuery } from "@tanstack/react-query";

import { getSettings } from "@/services/settings.service";

export const settingsKeys = {
  all: ["settings"] as const,

  overview: () =>
    [...settingsKeys.all, "overview"] as const,
};

export const useSettings = () => {
  return useQuery({
    queryKey: settingsKeys.overview(),
    queryFn: getSettings,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });
};