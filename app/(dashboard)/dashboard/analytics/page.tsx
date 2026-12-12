"use client";

import { useState } from "react";

import {
  Send,
  Activity,
  MessageCircle,
  AlertCircle,
  RefreshCw,
  CalendarDays,
} from "lucide-react";

import {
  useDailyAnalytics,
  useTopAutomations,
} from "@/hooks/use-analytics";

import type {
  AnalyticsRange,
} from "@/types/analytics.types";

import { StatCard } from
  "@/components/dashboard/stat-card";

import { DonutChart } from
  "@/components/dashboard/donut-chart";

import { PerformanceChart } from
  "@/components/analytics/performance-chart";

import { TopAutomations } from
  "@/components/analytics/top-automations";

import { PublicReplyPerformance } from
  "@/components/analytics/public-reply-performance";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { cn } from "@/lib/utils";

export default function AnalyticsPage() {
  const [days, setDays] =
    useState<AnalyticsRange>(7);

  const dailyQuery = useDailyAnalytics(days);

  const topQuery = useTopAutomations(days, 10);

  const summary = dailyQuery.data?.summary;

  const isFetching =
    dailyQuery.isFetching || topQuery.isFetching;

  const handleRefresh = async () => {
    await Promise.all([
      dailyQuery.refetch(),
      topQuery.refetch(),
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Analytics
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Understand your automation performance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={String(days)}
            onValueChange={(value) =>
              setDays(Number(value) as AnalyticsRange)
            }
          >
            <SelectTrigger className="w-44">
              <CalendarDays className="size-4" />
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="7">
                Last 7 days
              </SelectItem>

              <SelectItem value="30">
                Last 30 days
              </SelectItem>

              <SelectItem value="90">
                Last 90 days
              </SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="icon"
            aria-label="Refresh analytics"
            disabled={isFetching}
            onClick={handleRefresh}
          >
            <RefreshCw
              className={cn(
                "size-4",
                isFetching && "animate-spin"
              )}
            />
          </Button>
        </div>
      </div>

      {/* Daily analytics */}
      {dailyQuery.isPending ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map(
              (_, index) => (
                <Skeleton
                  key={index}
                  className="h-32 rounded-xl"
                />
              )
            )}
          </div>

          <Skeleton className="h-[420px] rounded-xl" />
        </div>
      ) : dailyQuery.isError && !dailyQuery.data ? (
        <div className="space-y-4 rounded-xl border p-10 text-center">
          <p className="text-destructive">
            Failed to load analytics.
          </p>

          <Button onClick={() => dailyQuery.refetch()}>
            Try again
          </Button>
        </div>
      ) : summary && dailyQuery.data ? (
        <>
          {dailyQuery.isError && (
            <p className="text-sm text-destructive">
              Refresh failed. Showing cached analytics.
            </p>
          )}

          {/* Statistics cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="DMs sent"
              value={summary.sent.toLocaleString()}
              description={`Last ${days} days`}
              icon={Send}
              iconClassName="bg-violet-100 text-violet-600"
            />

            <StatCard
              title="Success rate"
              value={
                summary.successRate === null
                  ? "N/A"
                  : `${summary.successRate}%`
              }
              description="Completed DM requests"
              icon={Activity}
              iconClassName="bg-green-100 text-green-600"
            />

            <StatCard
              title="Public replies"
              value={
                summary.publicRepliesSent.toLocaleString()
              }
              description={`Last ${days} days`}
              icon={MessageCircle}
              iconClassName="bg-blue-100 text-blue-600"
            />

            <StatCard
              title="Failed DMs"
              value={summary.failed.toLocaleString()}
              description={`Last ${days} days`}
              icon={AlertCircle}
              iconClassName="bg-red-100 text-red-600"
            />
          </div>

          {/* Time-series chart */}
          <PerformanceChart
            data={dailyQuery.data.daily}
          />

          {/* Delivery breakdown */}
          <div className="grid gap-6 lg:grid-cols-2">
            <DonutChart
              title="DM delivery breakdown"
              description="Private message request statuses"
              totalLabel="Total requests"
              data={[
                {
                  name: "Successful",
                  value: summary.sent,
                  color: "#16a34a",
                },
                {
                  name: "Failed",
                  value: summary.failed,
                  color: "#ef4444",
                },
                {
                  name: "Pending",
                  value: summary.pending,
                  color: "#f59e0b",
                },
              ]}
            />

            <PublicReplyPerformance
              summary={summary}
            />
          </div>
        </>
      ) : null}

      {/* Top-performing automations */}
      {topQuery.isPending ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : topQuery.isError && !topQuery.data ? (
        <div className="space-y-3 rounded-xl border p-8 text-center">
          <p className="text-destructive">
            Failed to load automation rankings.
          </p>

          <Button onClick={() => topQuery.refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          {topQuery.isError && (
            <p className="text-sm text-destructive">
              Refresh failed. Showing cached rankings.
            </p>
          )}

          <TopAutomations
            automations={topQuery.data ?? []}
          />
        </>
      )}

      <p className="text-xs text-muted-foreground">
        Analytics use UTC calendar days and include
        the current day. Sent messages represent
        requests successfully accepted by Instagram,
        not confirmed reads.
      </p>
    </div>
  );
}