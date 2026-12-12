"use client";

import { useState } from "react";

import {
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";

import { useQueryClient } from "@tanstack/react-query";

import {
  useDeliveries,
  deliveryKeys,
} from "@/hooks/use-deliveries";

import {
  useAnalytics,
  analyticsKeys,
} from "@/hooks/use-analytics";

import { useAutomations } from "@/hooks/use-automations";

import { DeliveryTable } from
  "@/components/deliveries/delivery-table";

import { DeliveryDetails } from
  "@/components/deliveries/delivery-details";

import { StatCard } from
  "@/components/dashboard/stat-card";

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

type StatusFilter =
  | "all"
  | "sent"
  | "failed"
  | "pending";

export default function DeliveriesPage() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [status, setStatus] =
    useState<StatusFilter>("all");

  const [automationId, setAutomationId] =
    useState("all");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const { data: analytics } = useAnalytics();

  const { data: automations } = useAutomations();

  const {
    data,
    isPending,
    isError,
    isFetching,
    isPlaceholderData,
    refetch,
  } = useDeliveries({
    page,
    limit,

    status:
      status === "all" ? undefined : status,

    automationId:
      automationId === "all"
        ? undefined
        : automationId,
  });

  const pagination = data?.pagination;

  const handleRefresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: deliveryKeys.all,
      }),

      queryClient.invalidateQueries({
        queryKey: analyticsKeys.all,
      }),
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Delivery history
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Monitor automated messages and comment replies.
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

          Refresh
        </Button>
      </div>

      {/* Global statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Successful"
          value={analytics?.deliveries.sent ?? "—"}
          description="All-time successful requests"
          icon={CheckCircle2}
          iconClassName="bg-green-100 text-green-600"
        />

        <StatCard
          title="Failed"
          value={analytics?.deliveries.failed ?? "—"}
          description="All-time failed requests"
          icon={XCircle}
          iconClassName="bg-red-100 text-red-600"
        />

        <StatCard
          title="Pending"
          value={analytics?.deliveries.pending ?? "—"}
          description="Requests awaiting completion"
          icon={Clock}
          iconClassName="bg-amber-100 text-amber-600"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value as StatusFilter);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Delivery status" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">
              All statuses
            </SelectItem>

            <SelectItem value="sent">
              Sent
            </SelectItem>

            <SelectItem value="failed">
              Failed
            </SelectItem>

            <SelectItem value="pending">
              Pending
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={automationId}
          onValueChange={(value) => {
            setAutomationId(value ?? "all");
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder="Automation" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">
              All automations
            </SelectItem>

            {(automations ?? []).map((automation) => (
              <SelectItem
                key={automation._id}
                value={automation._id}
              >
                {automation.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="ghost"
          onClick={() => {
            setStatus("all");
            setAutomationId("all");
            setPage(1);
          }}
        >
          Clear filters
        </Button>
      </div>

      {/* Delivery table */}
      {isPending ? (
        <Skeleton className="h-80 w-full rounded-xl" />
      ) : isError && !data ? (
        <div className="space-y-4 rounded-xl border p-10 text-center">
          <p className="text-destructive">
            Failed to load delivery history.
          </p>

          <Button onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          {isError && (
            <p className="text-sm text-destructive">
              Refresh failed. Showing cached data.
            </p>
          )}

          <div
            className={cn(
              "transition-opacity",
              isPlaceholderData && "opacity-60"
            )}
          >
            <DeliveryTable
              deliveries={data?.data ?? []}
              onView={setSelectedId}
            />
          </div>

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              {pagination?.total ?? 0} total records
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Select
                value={String(limit)}
                onValueChange={(value) => {
                  setLimit(Number(value));
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="10">
                    10 rows
                  </SelectItem>

                  <SelectItem value="20">
                    20 rows
                  </SelectItem>

                  <SelectItem value="50">
                    50 rows
                  </SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="icon"
                aria-label="Previous page"
                disabled={
                  page <= 1 || isPlaceholderData
                }
                onClick={() =>
                  setPage((previous) => previous - 1)
                }
              >
                <ChevronLeft className="size-4" />
              </Button>

              <span className="text-sm">
                Page {page} of{" "}
                {Math.max(
                  pagination?.totalPages ?? 1,
                  1
                )}
              </span>

              <Button
                variant="outline"
                size="icon"
                aria-label="Next page"
                disabled={
                  !pagination?.hasNextPage ||
                  isPlaceholderData
                }
                onClick={() =>
                  setPage((previous) => previous + 1)
                }
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </>
      )}

      <DeliveryDetails
        id={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}