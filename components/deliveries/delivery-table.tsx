"use client";

import { Eye } from "lucide-react";

import type { Delivery } from "@/types/delivery.types";

import { formatDate } from "@/lib/format-date";
import { DeliveryStatus } from "./delivery-status";

import { Button } from "@/components/ui/button";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface DeliveryTableProps {
  deliveries: Delivery[];
  onView: (id: string) => void;
}

function getAutomationName(
  automation: Delivery["automationId"]
) {
  if (!automation) {
    return "Deleted automation";
  }

  if (typeof automation === "string") {
    return automation;
  }

  return automation.name;
}

export function DeliveryTable({
  deliveries,
  onView,
}: DeliveryTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Automation</TableHead>
            <TableHead>Comment ID</TableHead>
            <TableHead>DM status</TableHead>
            <TableHead>Public reply</TableHead>
            <TableHead>Created at</TableHead>

            <TableHead className="text-right">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {deliveries.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={6}
                className="h-32 text-center text-muted-foreground"
              >
                No delivery records found.
              </TableCell>
            </TableRow>
          ) : (
            deliveries.map((delivery) => (
              <TableRow key={delivery._id}>
                <TableCell className="font-medium">
                  {getAutomationName(
                    delivery.automationId
                  )}
                </TableCell>

                <TableCell className="font-mono text-xs">
                  {delivery.commentId}
                </TableCell>

                <TableCell>
                  <DeliveryStatus
                    status={delivery.status}
                  />
                </TableCell>

                <TableCell>
                  <DeliveryStatus
                    status={
                      delivery.publicReply?.status ||
                      "skipped"
                    }
                  />
                </TableCell>

                <TableCell className="whitespace-nowrap text-sm">
                  {formatDate(delivery.createdAt)}
                </TableCell>

                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="View delivery details"
                    onClick={() =>
                      onView(delivery._id)
                    }
                  >
                    <Eye className="size-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}