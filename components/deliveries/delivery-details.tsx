"use client";

import type { ReactNode } from "react";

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
        {children || "—"}
      </div>
    </div>
  );
}

// NEW: Reusable message display component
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
    refetch,
  } = useDelivery(id || "");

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
              {/* Private message details */}
              <section className="space-y-4">
                <h3 className="font-semibold">
                  Private message
                </h3>

                <DetailRow label="Status">
                  <DeliveryStatus status={delivery.status} />
                </DetailRow>

                <DetailRow label="Delivery ID">
                  {delivery._id}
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

                <DetailRow label="Message ID">
                  {delivery.messageId}
                </DetailRow>

                <DetailRow label="Sent at">
                  {formatDate(delivery.sentAt)}
                </DetailRow>

                {delivery.error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                    <p className="text-xs font-semibold text-red-700">
                      Delivery error
                    </p>

                    <p className="mt-2 break-words text-sm text-red-600">
                      {delivery.error}
                    </p>
                  </div>
                )}
              </section>

              <Separator />

              {/* Public reply details */}
              <section className="space-y-4">
                <h3 className="font-semibold">
                  Public comment reply
                </h3>

                <DetailRow label="Status">
                  <DeliveryStatus
                    status={
                      delivery.publicReply?.status ||
                      "skipped"
                    }
                  />
                </DetailRow>

                {/* NEW: Selected template */}
                {delivery.publicReply?.template && (
                  <MessageDetail
                    label="Selected reply template"
                    message={delivery.publicReply.template}
                  />
                )}

                {/* NEW: Rendered public reply */}
                {delivery.publicReply?.message && (
                  <MessageDetail
                    label={
                      delivery.publicReply.status === "sent"
                        ? "Sent public reply"
                        : "Rendered public reply"
                    }
                    message={delivery.publicReply.message}
                  />
                )}

                {/* Backward compatibility for old records */}
                {delivery.publicReply?.status === "sent" &&
                  !delivery.publicReply?.template &&
                  !delivery.publicReply?.message && (
                    <div className="rounded-lg border border-dashed p-3">
                      <p className="text-xs text-muted-foreground">
                        Reply message tracking is unavailable
                        for this delivery record.
                      </p>
                    </div>
                  )}

                <DetailRow label="Reply ID">
                  {delivery.publicReply?.replyId}
                </DetailRow>

                <DetailRow label="Sent at">
                  {formatDate(
                    delivery.publicReply?.sentAt
                  )}
                </DetailRow>

                {delivery.publicReply?.error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                    <p className="text-xs font-semibold text-red-700">
                      Public reply error
                    </p>

                    <p className="mt-2 break-words text-sm text-red-600">
                      {delivery.publicReply.error}
                    </p>
                  </div>
                )}
              </section>

              <Separator />

              {/* Record information */}
              <section className="space-y-4">
                <h3 className="font-semibold">
                  Record information
                </h3>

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