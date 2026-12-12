import clientApi from "@/lib/client-api";

import type { ApiResponse } from "@/types/api.types";

import type {
  Analytics,
  AutomationAnalytics,
  AnalyticsRange,
  DailyAnalytics,
  TopAutomation,
} from "@/types/analytics.types";

export const getAnalytics = async () => {
  const { data } =
    await clientApi.get<ApiResponse<Analytics>>(
      "/analytics"
    );

  return data.data;
};

export const getAutomationAnalytics = async (
  automationId: string
) => {
  const { data } = await clientApi.get<
    ApiResponse<AutomationAnalytics>
  >(`/analytics/${automationId}`);

  return data.data;
};

export const getDailyAnalytics = async (
  days: AnalyticsRange = 7
) => {
  const { data } = await clientApi.get<
    ApiResponse<DailyAnalytics>
  >("/analytics/daily", {
    params: { days },
  });

  return data.data;
};

export const getTopAutomations = async (
  days: AnalyticsRange = 7,
  limit = 10
) => {
  const { data } = await clientApi.get<
    ApiResponse<TopAutomation[]>
  >("/analytics/top-automations", {
    params: {
      days,
      limit,
    },
  });

  return data.data;
};