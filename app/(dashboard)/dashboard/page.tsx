"use client";

import {
  Send,
  Zap,
  MessageCircle,
  Activity,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { useQueryClient } from "@tanstack/react-query";

import {
  useAnalytics,
  analyticsKeys,
} from "@/hooks/use-analytics";

import {
  automationKeys,
} from "@/hooks/use-automations";

import { StatCard } from "@/components/dashboard/stat-card";
import { DonutChart } from "@/components/dashboard/donut-chart";
import { RecentAutomations } from "@/components/dashboard/recent-automations";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const queryClient = useQueryClient();

  const {
    data,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useAnalytics();

  const handleRefresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: analyticsKeys.all,
      }),

      queryClient.invalidateQueries({
        queryKey: automationKeys.all,
      }),
    ]);
  };

  if (isPending) {
    return <DashboardSkeleton />;
  }

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <AlertCircle className="size-10 text-destructive" />

        <h2 className="text-xl font-semibold">
          Unable to load dashboard
        </h2>

        <p className="text-sm text-muted-foreground">
          Something went wrong while fetching analytics.
        </p>

        <Button onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!data) return null;

  const { automations, deliveries } = data;

  const deliveryChartData = [
    {
      name: "Successful",
      value: deliveries.sent,
      color: "#16a34a",
    },
    {
      name: "Failed",
      value: deliveries.failed,
      color: "#ef4444",
    },
    {
      name: "Pending",
      value: deliveries.pending,
      color: "#eab308",
    },
  ];

  const automationChartData = [
    {
      name: "Active",
      value: automations.active,
      color: "#8b5cf6",
    },
    {
      name: "Inactive",
      value: automations.inactive,
      color: "#94a3b8",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Overview
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Monitor and manage your Instagram automations.
          </p>
        </div>

        <Button
          variant="outline"
          disabled={isFetching}
          onClick={handleRefresh}
        >
          <RefreshCw
            className={cn(
              "size-4",
              isFetching && "animate-spin"
            )}
          />

          {isFetching ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {isError && (
        <p className="text-sm text-destructive">
          Refresh failed. Showing previously cached data.
        </p>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total DMs sent"
          value={deliveries.sent}
          description="Messages accepted by Meta"
          icon={Send}
          iconClassName="bg-violet-100 text-violet-600"
        />

        <StatCard
          title="Active automations"
          value={automations.active}
          description={`${automations.total} total automations`}
          icon={Zap}
          iconClassName="bg-amber-100 text-amber-600"
        />

        <StatCard
          title="Public replies"
          value={deliveries.publicRepliesSent}
          description="Automated comment replies"
          icon={MessageCircle}
          iconClassName="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="Success rate"
          value={
            deliveries.successRate === null
              ? "N/A"
              : `${deliveries.successRate}%`
          }
          description="Based on completed requests"
          icon={Activity}
          iconClassName="bg-green-100 text-green-600"
        />
      </div>

      {/* Performance charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <DonutChart
          title="Delivery performance"
          description="All-time message statistics"
          data={deliveryChartData}
          totalLabel="Total requests"
        />

        <DonutChart
          title="Automation status"
          description="Current automation configuration"
          data={automationChartData}
          totalLabel="Automations"
        />
      </div>

      {/* Recent automations */}
      <RecentAutomations />
    </div>
  );
}