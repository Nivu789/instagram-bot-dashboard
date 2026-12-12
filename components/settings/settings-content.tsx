"use client";

import {
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { useSettings } from "@/hooks/use-settings";

import { InstagramAccountCard } from
  "@/components/settings/instagram-account-card";

import { IntegrationHealthCard } from
  "@/components/settings/integration-health-card";

import { AdminAccountCard } from
  "@/components/settings/admin-account-card";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { cn } from "@/lib/utils";

export function SettingsContent({
  email,
}: {
  email: string;
}) {
  const {
    data,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useSettings();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Settings
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your account and Instagram integration.
          </p>
        </div>

        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          <RefreshCw
            className={cn(
              "size-4",
              isFetching && "animate-spin"
            )}
          />

          {isFetching
            ? "Checking..."
            : "Check connection"}
        </Button>
      </div>

      {isPending ? (
        <div className="grid gap-6 xl:grid-cols-2">
          <Skeleton className="h-[400px] rounded-xl" />

          <Skeleton className="h-[400px] rounded-xl" />
        </div>
      ) : isError && !data ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border p-10 text-center">
          <AlertCircle className="size-8 text-destructive" />

          <div>
            <p className="font-medium">
              Failed to load settings
            </p>

            <p className="text-sm text-muted-foreground">
              Unable to retrieve integration information.
            </p>
          </div>

          <Button onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : data ? (
        <>
          {isError && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
              Connection check failed. Showing previously
              retrieved information.
            </div>
          )}

          <div className="grid items-start gap-6 xl:grid-cols-2">
            <InstagramAccountCard
              instagram={data.instagram}
            />

            <IntegrationHealthCard
              integration={data.integration}
            />
          </div>
        </>
      ) : null}

      <AdminAccountCard email={email} />
    </div>
  );
}