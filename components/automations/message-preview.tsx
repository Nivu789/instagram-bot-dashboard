"use client";

import { useState } from "react";

import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Shuffle,
} from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

interface MessagePreviewProps {
  message: string;
  productLink: string;

  publicReply: {
    enabled: boolean;
    messages: string[];
  };
}

const PREVIEW_USERNAME = "instagram_user";

export function MessagePreview({
  message,
  productLink,
  publicReply,
}: MessagePreviewProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Render private message preview
  const preview = message.replace(
    /\{\{\s*(username|productLink)\s*\}\}/g,
    (_, variable) =>
      variable === "username"
        ? PREVIEW_USERNAME
        : productLink || "https://example.com/product"
  );

  // NEW: Multiple public reply templates
  const replyMessages = publicReply.messages ?? [];

  const totalReplies = replyMessages.length;

  // Prevent invalid indexes when templates are removed
  const activeIndex = Math.min(
    selectedIndex,
    Math.max(0, totalReplies - 1)
  );

  const selectedTemplate =
    replyMessages[activeIndex] ?? "";

  // Render the selected public reply template
  const replyPreview = selectedTemplate.replace(
    /\{\{\s*username\s*\}\}/g,
    PREVIEW_USERNAME
  );

  // Navigate to previous template
  const previousReply = () => {
    if (totalReplies <= 1) return;

    setSelectedIndex(
      (activeIndex - 1 + totalReplies) % totalReplies
    );
  };

  // Navigate to next template
  const nextReply = () => {
    if (totalReplies <= 1) return;

    setSelectedIndex(
      (activeIndex + 1) % totalReplies
    );
  };

  // Simulate backend random reply selection
  const randomReply = () => {
    if (totalReplies <= 1) return;

    const randomIndex = Math.floor(
      Math.random() * totalReplies
    );

    setSelectedIndex(randomIndex);
  };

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
        {/* Private message preview */}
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

        {/* Public reply preview */}
        {publicReply.enabled && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium">
                Public comment preview
              </p>

              {totalReplies > 0 && (
                <span className="text-xs text-muted-foreground">
                  Reply {activeIndex + 1} of {totalReplies}
                </span>
              )}
            </div>

            {/* Template navigation */}
            {totalReplies > 1 && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-8"
                    aria-label="Previous reply template"
                    onClick={previousReply}
                  >
                    <ChevronLeft className="size-4" />
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-8"
                    aria-label="Next reply template"
                    onClick={nextReply}
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={randomReply}
                >
                  <Shuffle className="size-4" />
                  Random reply
                </Button>
              </div>
            )}

            {/* Instagram comment simulation */}
            <div className="rounded-lg border p-4">
              <div className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                  <Camera className="size-4 text-muted-foreground" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold">
                    {PREVIEW_USERNAME}
                  </p>

                  <p className="mt-1 text-sm">
                    Link ❤️
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Just now · Reply
                  </p>

                  {/* Automated public reply */}
                  <div className="mt-4 flex items-start gap-2 border-l pl-3">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                      <Camera className="size-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold">
                          Your Instagram account
                        </p>

                        <span className="text-xs text-muted-foreground">
                          Author
                        </span>
                      </div>

                      <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                        {replyPreview ||
                          "Your reply appears here..."}
                      </p>

                      <p className="mt-2 text-xs text-muted-foreground">
                        Just now · Reply
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Reply selection indicators */}
            {totalReplies > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {replyMessages.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Preview reply ${index + 1}`}
                    aria-pressed={index === activeIndex}
                    onClick={() => setSelectedIndex(index)}
                    className={`size-2 rounded-full transition-colors ${
                      index === activeIndex
                        ? "bg-violet-600"
                        : "bg-muted-foreground/30 hover:bg-muted-foreground/60"
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Empty configuration information */}
            {totalReplies === 0 && (
              <p className="text-xs text-destructive">
                Add at least one public reply template.
              </p>
            )}

            {totalReplies > 1 && (
              <p className="text-xs text-muted-foreground">
                One of your {totalReplies} reply templates
                will be randomly selected after a successful
                private message.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}