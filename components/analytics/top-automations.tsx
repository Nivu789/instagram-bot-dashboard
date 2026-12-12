import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import type {
  TopAutomation,
} from "@/types/analytics.types";

export function TopAutomations({
  automations,
}: {
  automations: TopAutomation[];
}) {
  const maxSent = Math.max(
    1,
    ...automations.map((item) => item.sent)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Top performing automations
        </CardTitle>

        <CardDescription>
          Ranked by successful private messages
        </CardDescription>
      </CardHeader>

      <CardContent>
        {automations.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No automation activity in this period.
          </div>
        ) : (
          <div className="space-y-6">
            {automations.map((automation, index) => (
              <div
                key={automation.automationId}
                className="flex items-start gap-4"
              >
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold">
                  {index + 1}
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="break-words text-sm font-medium">
                      {automation.name}
                    </p>

                    <Badge
                      variant={
                        automation.isActive
                          ? "default"
                          : "secondary"
                      }
                    >
                      {automation.isActive
                        ? "Active"
                        : "Inactive"}
                    </Badge>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    {automation.successRate === null
                      ? "No completed requests"
                      : `${automation.successRate}% success rate`}
                  </p>

                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-violet-500 transition-all"
                      style={{
                        width: `${
                          (automation.sent / maxSent) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-semibold">
                    {automation.sent.toLocaleString()}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    DMs sent
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}