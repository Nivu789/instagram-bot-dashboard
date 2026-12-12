"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getAnalytics,
  getAutomationAnalytics,
  getDailyAnalytics,
  getTopAutomations,
} from "@/services/analytics.service";

import type {
  AnalyticsRange,
} from "@/types/analytics.types";

export const analyticsKeys = {
  all: ["analytics"] as const,

  overview: () =>
    [...analyticsKeys.all, "overview"] as const,

  automation: (id: string) =>
    [...analyticsKeys.all, "automation", id] as const,

  daily: (days: AnalyticsRange) =>
    [...analyticsKeys.all, "daily", days] as const,

  topAutomations: (
    days: AnalyticsRange,
    limit: number
  ) =>
    [
      ...analyticsKeys.all,
      "top-automations",
      days,
      limit,
    ] as const,
};

export const useAnalytics = () => {
  return useQuery({
    queryKey: analyticsKeys.overview(),
    queryFn: getAnalytics,
  });
};

export const useAutomationAnalytics = (
  id: string
) => {
  return useQuery({
    queryKey: analyticsKeys.automation(id),
    queryFn: () => getAutomationAnalytics(id),
    enabled: Boolean(id),
  });
};

export const useDailyAnalytics = (
  days: AnalyticsRange = 7
) => {
  return useQuery({
    queryKey: analyticsKeys.daily(days),
    queryFn: () => getDailyAnalytics(days),
  });
};

export const useTopAutomations = (
  days: AnalyticsRange = 7,
  limit = 10
) => {
  return useQuery({
    queryKey: analyticsKeys.topAutomations(
      days,
      limit
    ),
    queryFn: () => getTopAutomations(days, limit),
  });
};