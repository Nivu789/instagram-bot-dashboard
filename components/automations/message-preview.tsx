import { Camera } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

interface MessagePreviewProps {
  message: string;
  productLink: string;
  publicReply: {
    enabled: boolean;
    message: string;
  };
}

export function MessagePreview({
  message,
  productLink,
  publicReply,
}: MessagePreviewProps) {
  const preview = message.replace(
    /\{\{(username|productLink)\}\}/g,
    (_, variable) =>
      variable === "username"
        ? "instagram_user"
        : productLink || "https://example.com/product"
  );

  const replyPreview = publicReply.message.replace(
    /\{\{username\}\}/g,
    "instagram_user"
  );

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="size-5" />
          Message preview
        </CardTitle>

        <CardDescription>
          See how your automated messages might appear.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="overflow-hidden rounded-xl border">
          <div className="flex items-center gap-3 border-b p-4">
            <div className="flex size-9 items-center justify-center rounded-full bg-violet-100 text-violet-600">
              <Camera className="size-5" />
            </div>

            <div>
              <p className="text-sm font-semibold">
                Your Instagram account
              </p>

              <p className="text-xs text-muted-foreground">
                Private message
              </p>
            </div>
          </div>

          <div className="flex min-h-64 flex-col justify-end bg-muted/30 p-4">
            <div className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-violet-600 px-4 py-3 text-sm text-white">
              {preview || "Your message appears here..."}
            </div>

            <p className="mt-2 text-right text-xs text-muted-foreground">
              Just now
            </p>
          </div>
        </div>

        {publicReply.enabled && (
          <div className="space-y-3">
            <p className="text-sm font-medium">
              Public comment preview
            </p>

            <div className="rounded-lg border p-4">
              <p className="text-xs font-semibold">
                Your Instagram account
              </p>

              <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                {replyPreview || "Your reply appears here..."}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                Just now · Reply
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}