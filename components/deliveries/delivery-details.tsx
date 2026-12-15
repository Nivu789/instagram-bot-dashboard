
"use client";

import type { ReactNode } from "react";

import {
  Clock,
  Timer,
  Loader2,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Send,
} from "lucide-react";

import { useDelivery } from "@/hooks/use-deliveries";
import { formatDate } from "@/lib/format-date";

import { DeliveryStatus } from "./delivery-status";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

// Reusable detail row
function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">
        {label}
      </p>

      <div className="break-all text-sm font-medium">
        {children ?? "—"}
      </div>
    </div>
  );
}

// Reusable message display component
function MessageDetail({
  label,
  message,
}: {
  label: string;
  message: string;
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">
        {label}
      </p>

      <div className="whitespace-pre-wrap break-words rounded-lg border bg-muted/30 p-3 text-sm">
        {message}
      </div>
    </div>
  );
}

// Calculate duration between two timestamps
function getDuration(
  start?: string | null,
  end?: string | null
): number | null {
  if (!start || !end) return null;

  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();

  if (
    !Number.isFinite(startTime) ||
    !Number.isFinite(endTime) ||
    endTime < startTime
  ) {
    return null;
  }

  return Math.round((endTime - startTime) / 1000);
}

// Format duration into readable text
function formatDuration(seconds: number | null) {
  if (seconds === null) return "—";

  if (seconds < 60) {
    return `${seconds}s`;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes < 60) {
    return `${minutes}m ${remainingSeconds}s`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}h ${remainingMinutes}m ${remainingSeconds}s`;
}

// Display scheduling-aware delivery status
function ScheduledDeliveryStatus({
  status,
  scheduledAt,
  processingStartedAt,
}: {
  status: "pending" | "sent" | "failed" | "skipped";
  scheduledAt?: string | null;
  processingStartedAt?: string | null;
}) {
  if (status === "pending" && processingStartedAt) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
        <Loader2 className="size-3 animate-spin" />
        Processing
      </span>
    );
  }

  if (status === "pending" && scheduledAt) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:text-amber-400">
        <Clock className="size-3" />
        Queued
      </span>
    );
  }

  return <DeliveryStatus status={status} />;
}

// Reusable error display
function ErrorDetail({
  label,
  error,
}: {
  label: string;
  error: string;
}) {
  return (
    <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
      <div className="flex items-center gap-2 text-destructive">
        <XCircle className="size-4" />

        <p className="text-xs font-semibold">
          {label}
        </p>
      </div>

      <p className="mt-2 break-words text-sm text-destructive">
        {error}
      </p>
    </div>
  );
}

// Reusable timeline item
function TimelineItem({
  label,
  timestamp,
  completed = false,
  last = false,
}: {
  label: string;
  timestamp?: string | null;
  completed?: boolean;
  last?: boolean;
}) {
  return (
    <div className="relative flex gap-3">
      {!last && (
        <div className="absolute bottom-0 left-[9px] top-5 w-px bg-border" />
      )}

      <div className="relative z-10 mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-background">
        {completed ? (
          <CheckCircle2 className="size-5 text-emerald-500" />
        ) : (
          <Clock className="size-4 text-muted-foreground" />
        )}
      </div>

      <div className="space-y-1 pb-5">
        <p className="text-sm font-medium">
          {label}
        </p>

        <p className="text-xs text-muted-foreground">
          {timestamp ? formatDate(timestamp) : "—"}
        </p>
      </div>
    </div>
  );
}

export function DeliveryDetails({
  id,
  onClose,
}: {
  id: string | null;
  onClose: () => void;
}) {
  const {
    data: delivery,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useDelivery(id || "");

  const publicReply = delivery?.publicReply;

  // Configured DM scheduling delay
  const dmScheduledDelay = getDuration(
    delivery?.createdAt,
    delivery?.scheduledAt
  );

  // Actual time taken to deliver DM
  const dmDeliveryDelay = getDuration(
    delivery?.createdAt,
    delivery?.sentAt
  );

  // Configured public reply scheduling delay
  const publicReplyScheduledDelay = getDuration(
    delivery?.sentAt,
    publicReply?.scheduledAt
  );

  // Actual delay between DM and public reply
  const publicReplyDeliveryDelay = getDuration(
    delivery?.sentAt,
    publicReply?.sentAt
  );

  // Total delivery time
  const totalDeliveryTime = getDuration(
    delivery?.createdAt,
    publicReply?.sentAt || delivery?.sentAt
  );

  const hasSchedulingData = Boolean(
    delivery?.scheduledAt ||
    publicReply?.scheduledAt
  );

  const timeline = [
    {
      label: "Delivery record created",
      timestamp: delivery?.createdAt,
      completed: Boolean(delivery?.createdAt),
    },
    {
      label: "Private DM scheduled for",
      timestamp: delivery?.scheduledAt,
      completed: Boolean(
        delivery?.processingStartedAt ||
        delivery?.sentAt
      ),
    },
    {
      label: "Private DM processing started",
      timestamp: delivery?.processingStartedAt,
      completed: Boolean(
        delivery?.processingStartedAt
      ),
    },
    {
      label: "Private DM sent",
      timestamp: delivery?.sentAt,
      completed: Boolean(delivery?.sentAt),
    },
    {
      label: "Public reply scheduled for",
      timestamp: publicReply?.scheduledAt,
      completed: Boolean(
        publicReply?.processingStartedAt ||
        publicReply?.sentAt
      ),
    },
    {
      label: "Public reply processing started",
      timestamp: publicReply?.processingStartedAt,
      completed: Boolean(
        publicReply?.processingStartedAt
      ),
    },
    {
      label: "Public reply sent",
      timestamp: publicReply?.sentAt,
      completed: Boolean(publicReply?.sentAt),
    },
  ].filter((item) => Boolean(item.timestamp));

  return (
    <Sheet
      open={Boolean(id)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Delivery details</SheetTitle>

          <SheetDescription>
            Inspect an individual automation execution.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 px-4 pb-6">
          {isPending ? (
            <div className="space-y-4">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : isError ? (
            <div className="space-y-3">
              <p className="text-sm text-destructive">
                Failed to load delivery details.
              </p>

              <Button onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          ) : delivery ? (
            <>
              {/* Delivery summary */}
              <div className="flex items-center justify-between gap-3">
                <ScheduledDeliveryStatus
                  status={delivery.status}
                  scheduledAt={delivery.scheduledAt}
                  processingStartedAt={
                    delivery.processingStartedAt
                  }
                />

                <Button
                  variant="outline"
                  size="sm"
                  disabled={isFetching}
                  onClick={() => refetch()}
                >
                  {isFetching && (
                    <Loader2 className="mr-1 size-3 animate-spin" />
                  )}

                  Refresh
                </Button>
              </div>

              {/* Comment information */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <MessageCircle className="size-4 text-muted-foreground" />

                  <h3 className="font-semibold">
                    Comment information
                  </h3>
                </div>

                <DetailRow label="Username">
                  {delivery.username
                    ? `@${delivery.username}`
                    : "—"}
                </DetailRow>

                {delivery.commentText != null && (
                  <MessageDetail
                    label="Original comment"
                    message={
                      delivery.commentText ||
                      "(Empty comment text)"
                    }
                  />
                )}

                <DetailRow label="Automation">
                  {delivery.automationId?.name ||
                    "Unavailable"}
                </DetailRow>

                <DetailRow label="Comment ID">
                  {delivery.commentId}
                </DetailRow>

                <DetailRow label="Media ID">
                  {delivery.mediaId}
                </DetailRow>

                <DetailRow label="Recipient ID">
                  {delivery.recipientId}
                </DetailRow>
              </section>

              <Separator />

              {/* Private message details */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Send className="size-4 text-muted-foreground" />

                  <h3 className="font-semibold">
                    Private message
                  </h3>
                </div>

                <DetailRow label="Status">
                  <ScheduledDeliveryStatus
                    status={delivery.status}
                    scheduledAt={delivery.scheduledAt}
                    processingStartedAt={
                      delivery.processingStartedAt
                    }
                  />
                </DetailRow>

                {delivery.dmMessage && (
                  <MessageDetail
                    label={
                      delivery.status === "sent"
                        ? "Sent private message"
                        : "Rendered private message"
                    }
                    message={delivery.dmMessage}
                  />
                )}

                <DetailRow label="Message ID">
                  {delivery.messageId}
                </DetailRow>

                <div className="grid grid-cols-2 gap-4">
                  <DetailRow label="Scheduled for">
                    {formatDate(delivery.scheduledAt)}
                  </DetailRow>

                  <DetailRow label="Processing started">
                    {formatDate(
                      delivery.processingStartedAt
                    )}
                  </DetailRow>

                  <DetailRow label="Sent at">
                    {formatDate(delivery.sentAt)}
                  </DetailRow>

                  <DetailRow label="Scheduling delay">
                    {formatDuration(dmScheduledDelay)}
                  </DetailRow>

                  <DetailRow label="Actual delivery delay">
                    {formatDuration(dmDeliveryDelay)}
                  </DetailRow>
                </div>

                {delivery.error && (
                  <ErrorDetail
                    label="Delivery error"
                    error={delivery.error}
                  />
                )}
              </section>

              <Separator />

              {/* Public reply details */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <MessageCircle className="size-4 text-muted-foreground" />

                  <h3 className="font-semibold">
                    Public comment reply
                  </h3>
                </div>

                <DetailRow label="Status">
                  <ScheduledDeliveryStatus
                    status={
                      publicReply?.status || "skipped"
                    }
                    scheduledAt={
                      publicReply?.scheduledAt
                    }
                    processingStartedAt={
                      publicReply?.processingStartedAt
                    }
                  />
                </DetailRow>

                {delivery.status === "pending" &&
                  (!publicReply ||
                    publicReply.status === "skipped") && (
                    <p className="text-xs text-muted-foreground">
                      Public reply scheduling is evaluated
                      after successful private DM delivery.
                    </p>
                  )}

                {publicReply?.template && (
                  <MessageDetail
                    label="Selected reply template"
                    message={publicReply.template}
                  />
                )}

                {publicReply?.message && (
                  <MessageDetail
                    label={
                      publicReply.status === "sent"
                        ? "Sent public reply"
                        : "Rendered public reply"
                    }
                    message={publicReply.message}
                  />
                )}

                {/* Backward compatibility */}
                {publicReply?.status === "sent" &&
                  !publicReply.template &&
                  !publicReply.message && (
                    <div className="rounded-lg border border-dashed p-3">
                      <p className="text-xs text-muted-foreground">
                        Reply message tracking is unavailable
                        for this delivery record.
                      </p>
                    </div>
                  )}

                <DetailRow label="Reply ID">
                  {publicReply?.replyId}
                </DetailRow>

                <div className="grid grid-cols-2 gap-4">
                  <DetailRow label="Scheduled for">
                    {formatDate(publicReply?.scheduledAt)}
                  </DetailRow>

                  <DetailRow label="Processing started">
                    {formatDate(
                      publicReply?.processingStartedAt
                    )}
                  </DetailRow>

                  <DetailRow label="Sent at">
                    {formatDate(publicReply?.sentAt)}
                  </DetailRow>

                  <DetailRow label="Scheduling delay after DM">
                    {formatDuration(
                      publicReplyScheduledDelay
                    )}
                  </DetailRow>

                  <DetailRow label="Actual delay after DM">
                    {formatDuration(
                      publicReplyDeliveryDelay
                    )}
                  </DetailRow>
                </div>

                {publicReply?.error && (
                  <ErrorDetail
                    label="Public reply error"
                    error={publicReply.error}
                  />
                )}
              </section>

              {hasSchedulingData && (
                <>
                  <Separator />

                  {/* Delivery timeline */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Clock className="size-4 text-muted-foreground" />

                      <h3 className="font-semibold">
                        Delivery timeline
                      </h3>
                    </div>

                    <div className="rounded-lg border p-4">
                      {timeline.map((item, index) => (
                        <TimelineItem
                          key={item.label}
                          label={item.label}
                          timestamp={item.timestamp}
                          completed={item.completed}
                          last={
                            index === timeline.length - 1
                          }
                        />
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2 rounded-lg border bg-muted/20 p-3">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Timer className="size-3.5" />

                          <p className="text-xs">
                            DM delivery time
                          </p>
                        </div>

                        <p className="text-2xl font-semibold">
                          {formatDuration(dmDeliveryDelay)}
                        </p>
                      </div>

                      <div className="space-y-2 rounded-lg border bg-muted/20 p-3">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Timer className="size-3.5" />

                          <p className="text-xs">
                            Last successful delivery
                          </p>
                        </div>

                        <p className="text-2xl font-semibold">
                          {formatDuration(totalDeliveryTime)}
                        </p>
                      </div>
                    </div>
                  </section>
                </>
              )}

              <Separator />

              {/* Record information */}
              <section className="space-y-4">
                <h3 className="font-semibold">
                  Record information
                </h3>

                <DetailRow label="Delivery ID">
                  {delivery._id}
                </DetailRow>

                <DetailRow label="Created at">
                  {formatDate(delivery.createdAt)}
                </DetailRow>

                <DetailRow label="Last updated">
                  {formatDate(delivery.updatedAt)}
                </DetailRow>
              </section>
            </>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
