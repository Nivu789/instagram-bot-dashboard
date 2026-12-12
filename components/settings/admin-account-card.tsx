import {
  UserCircle,
  ShieldCheck,
  LockKeyhole,
} from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export function AdminAccountCard({
  email,
}: {
  email: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Administrator account</CardTitle>

        <CardDescription>
          Your dashboard access and security configuration.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted">
            <UserCircle className="size-7" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-medium">
              Administrator
            </p>

            <p className="break-all text-sm text-muted-foreground">
              {email}
            </p>
          </div>

          <Badge variant="secondary">
            Admin
          </Badge>
        </div>

        <Separator />

        <div className="flex items-start gap-3">
          <ShieldCheck className="size-5 shrink-0 text-green-600" />

          <div>
            <p className="text-sm font-medium">
              Server-side credentials
            </p>

            <p className="text-xs text-muted-foreground">
              Meta access tokens and backend API keys
              are managed on the server.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <LockKeyhole className="size-5 shrink-0 text-green-600" />

          <div>
            <p className="text-sm font-medium">
              Protected session
            </p>

            <p className="text-xs text-muted-foreground">
              Dashboard authentication uses an HTTP-only
              session cookie.
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
          Administrator credentials are currently managed
          through server environment variables.
        </div>
      </CardContent>
    </Card>
  );
}