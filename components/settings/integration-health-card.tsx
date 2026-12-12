import {
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import { Separator } from "@/components/ui/separator";

import { formatDate } from "@/lib/format-date";

import type {
  IntegrationHealth,
} from "@/types/settings.types";

interface HealthRowProps {
  label: string;
  description: string;
  status: boolean | null;
  healthyText?: string;
  unhealthyText?: string;
}

function HealthRow({
  label,
  description,
  status,
  healthyText = "Healthy",
  unhealthyText = "Unavailable",
}: HealthRowProps) {
  const Icon =
    status === true
      ? CheckCircle2
      : status === false
        ? XCircle
        : AlertCircle;

  const color =
    status === true
      ? "text-green-600"
      : status === false
        ? "text-red-600"
        : "text-amber-600";

  return (
    <div className="flex items-start gap-3">
      <Icon
        className={`mt-0.5 size-5 shrink-0 ${color}`}
      />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">
          {label}
        </p>

        <p className="text-xs text-muted-foreground">
          {description}
        </p>
      </div>

      <span className={`text-right text-xs font-medium ${color}`}>
        {status === true
          ? healthyText
          : status === false
            ? unhealthyText
            : "Unknown"}
      </span>
    </div>
  );
}

export function IntegrationHealthCard({
  integration,
}: {
  integration: IntegrationHealth;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Integration health</CardTitle>

        <CardDescription>
          Current connection and configuration checks.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <HealthRow
          label="Meta Graph API"
          description="Instagram profile access"
          status={integration.graphApiReachable}
          healthyText="Accessible"
          unhealthyText="Check failed"
        />

        <HealthRow
          label="MongoDB database"
          description="Backend database connection"
          status={integration.databaseConnected}
          healthyText="Connected"
          unhealthyText="Disconnected"
        />

        <HealthRow
          label="Subscription API"
          description="Access to webhook subscriptions"
          status={
            integration.subscriptionCheckSuccessful
          }
          healthyText="Accessible"
          unhealthyText="Check failed"
        />

        <HealthRow
          label="Comments subscription"
          description="Meta app registered for comment events"
          status={integration.commentsSubscribed}
          healthyText="Subscribed"
          unhealthyText="Not subscribed"
        />

        <Separator />

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">
            Graph API version
          </span>

          <code className="rounded-md bg-muted px-2 py-1 text-sm">
            {integration.graphApiVersion}
          </code>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">
            Last checked
          </span>

          <span className="text-right text-sm">
            {formatDate(integration.checkedAt)}
          </span>
        </div>

        <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
          Subscription status confirms Meta configuration.
          It does not confirm that live webhook events
          are reaching the server.
        </div>
      </CardContent>
    </Card>
  );
}