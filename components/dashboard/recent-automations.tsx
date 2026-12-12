"use client";

import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";

import { useAutomations } from "@/hooks/use-automations";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function RecentAutomations() {
  const {
    data,
    isPending,
    isError,
    refetch,
  } = useAutomations();

  const automations = [...(data ?? [])]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  return (
    <Card className="shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="space-y-1">
          <CardTitle>Recent automations</CardTitle>

          <CardDescription>
            Your latest automation configurations.
          </CardDescription>
        </div>

        <Link
          href="/dashboard/automations"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          View all
          <ArrowRight className="size-4" />
        </Link>
      </CardHeader>

      <CardContent>
        {isPending ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-16 w-full"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="space-y-3 py-6 text-center">
            <p className="text-sm text-muted-foreground">
              Failed to load automations.
            </p>

            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
            >
              Try again
            </Button>
          </div>
        ) : automations.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <Zap className="size-8 text-muted-foreground" />

            <p className="text-sm text-muted-foreground">
              No automations created yet.
            </p>

            <Link href="/dashboard/posts" className={buttonVariants()}>
              Browse Instagram posts
            </Link>
          </div>
        ) : (
          <div className="divide-y">
            {automations.map((automation) => (
              <div
                key={automation._id}
                className="flex items-center gap-4 py-4"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                  <Zap className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {automation.name}
                  </p>

                  <p className="truncate text-xs text-muted-foreground">
                    Keywords: {automation.keywords.join(", ")}
                  </p>
                </div>

                <Badge
                  variant="secondary"
                  className={
                    automation.isActive
                      ? "bg-green-100 text-green-700"
                      : ""
                  }
                >
                  {automation.isActive
                    ? "Active"
                    : "Inactive"}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}