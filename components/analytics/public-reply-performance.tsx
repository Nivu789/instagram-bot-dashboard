"use client";

import { DonutChart } from
  "@/components/dashboard/donut-chart";

import type {
  DailyAnalytics,
} from "@/types/analytics.types";

export function PublicReplyPerformance({
  summary,
}: {
  summary: DailyAnalytics["summary"];
}) {
  const rate = summary.publicReplySuccessRate;

  return (
    <DonutChart
      title="Public reply performance"
      description={
        rate === null
          ? "No completed public replies"
          : `${rate}% success rate`
      }
      totalLabel="Completed replies"
      data={[
        {
          name: "Successful",
          value: summary.publicRepliesSent,
          color: "#16a34a",
        },
        {
          name: "Failed",
          value: summary.publicRepliesFailed,
          color: "#ef4444",
        },
      ]}
    />
  );
}