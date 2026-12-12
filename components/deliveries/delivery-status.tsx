import {
  CheckCircle2,
  XCircle,
  Clock,
  MinusCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

type Status =
  | "sent"
  | "failed"
  | "pending"
  | "skipped";

const statusConfig = {
  sent: {
    label: "Sent",
    icon: CheckCircle2,
    className: "bg-green-100 text-green-700",
  },

  failed: {
    label: "Failed",
    icon: XCircle,
    className: "bg-red-100 text-red-700",
  },

  pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-amber-100 text-amber-700",
  },

  skipped: {
    label: "Skipped",
    icon: MinusCircle,
    className: "bg-gray-100 text-gray-600",
  },
};

export function DeliveryStatus({
  status,
}: {
  status: Status;
}) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge
      variant="secondary"
      className={config.className}
    >
      <Icon className="size-3" />
      {config.label}
    </Badge>
  );
}