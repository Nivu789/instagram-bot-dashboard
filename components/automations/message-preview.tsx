
"use client";

import { useState } from "react";

import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Users,
  ExternalLink,
  RotateCcw,
  CheckCircle2,
  Info,
} from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import type {
  FollowerVerification,
} from "@/types/automation.types";

import {
  DEFAULT_FOLLOWER_VERIFICATION,
} from "@/schemas/automation.schema";

interface MessagePreviewProps {
  message: string;
  productLink: string;

  followerVerification?: FollowerVerification;

  publicReply: {
    enabled: boolean;
    messages: string[];
  };
}

type FollowerStatus =
  | "following"
  | "not_following"
  | "unknown";

type PreviewStage =
  | "opening"
  | "invitation"
  | "completed";

const PREVIEW_USERNAME = "instagram_user";

const FOLLOWER_SCENARIOS: {
  value: FollowerStatus;
  label: string;
}[] = [
  {
    value: "not_following",
    label: "Non-follower",
  },
  {
    value: "following",
    label: "Follower",
  },
  {
    value: "unknown",
    label: "Unknown",
  },
];

export function MessagePreview({
  message,
  productLink,
  followerVerification,
  publicReply,
}: MessagePreviewProps) {
  const [selectedIndex, setSelectedIndex] =
    useState(0);

  const [followerStatus, setFollowerStatus] =
    useState<FollowerStatus>("not_following");

  const [previewStage, setPreviewStage] =
    useState<PreviewStage>("opening");

  const configuration = {
    ...DEFAULT_FOLLOWER_VERIFICATION,
    ...followerVerification,
  };

  const {
    enabled,
    openingMessage,
    buttonTitle,
    followInvitationMessage,
  } = configuration;

  // Render final private message preview
  const preview = message.replace(
    /\{\{\s*(username|productLink)\s*\}\}/g,
    (_, variable) =>
      variable === "username"
        ? PREVIEW_USERNAME
        : productLink || "https://example.com/product"
  );

  // Render opening DM
  const openingPreview = openingMessage.replace(
    /\{\{\s*username\s*\}\}/g,
    PREVIEW_USERNAME
  );

  const openingButtonTitle =
    buttonTitle.trim() || "Get product link";

  // Change scenario and restart preview
  const changeFollowerStatus = (
    status: FollowerStatus
  ) => {
    setFollowerStatus(status);
    setPreviewStage("opening");
  };

  // Simulate opening button interaction
  const handleOpeningInteraction = () => {
    if (previewStage !== "opening") {
      return;
    }

    if (followerStatus === "not_following") {
      setPreviewStage("invitation");
      return;
    }

    // Existing followers and unknown follower
    // status receive the final link directly.
    setPreviewStage("completed");
  };

  // Simulate Continue to link interaction
  const handleContinueInteraction = () => {
    if (previewStage !== "invitation") {
      return;
    }

    setPreviewStage("completed");
  };

  // Restart the conversation simulation
  const resetPreview = () => {
    setPreviewStage("opening");
  };

  const showOpeningInteraction =
    enabled && previewStage !== "opening";

  const showInvitation =
    enabled &&
    followerStatus === "not_following" &&
    (
      previewStage === "invitation" ||
      previewStage === "completed"
    );

  const showFinalMessage =
    !enabled || previewStage === "completed";

  // Multiple public reply templates
  const replyMessages =
    publicReply.messages ?? [];

  const totalReplies = replyMessages.length;

  // Prevent invalid indexes when templates are removed
  const activeIndex = Math.min(
    selectedIndex,
    Math.max(0, totalReplies - 1)
  );

  const selectedTemplate =
    replyMessages[activeIndex] ?? "";

  // Render selected public reply template
  const replyPreview = selectedTemplate.replace(
    /\{\{\s*username\s*\}\}/g,
    PREVIEW_USERNAME
  );

  // Navigate to previous template
  const previousReply = () => {
    if (totalReplies <= 1) return;

    setSelectedIndex(
      (activeIndex - 1 + totalReplies) %
        totalReplies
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
          {enabled
            ? "Interact with the buttons to simulate your automated conversation."
            : "See how your automated messages might appear."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Follower scenario selection */}
        {enabled && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="size-4 text-violet-500" />

                <p className="text-sm font-medium">
                  Preview scenario
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetPreview}
                className="text-muted-foreground"
              >
                <RotateCcw className="size-3.5" />

                Restart
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-lg border bg-muted/40 p-1">
              {FOLLOWER_SCENARIOS.map(
                (scenario) => (
                  <button
                    key={scenario.value}
                    type="button"
                    aria-pressed={
                      followerStatus ===
                      scenario.value
                    }
                    onClick={() =>
                      changeFollowerStatus(
                        scenario.value
                      )
                    }
                    className={`rounded-md px-2 py-2 text-xs font-medium transition-colors ${
                      followerStatus ===
                      scenario.value
                        ? "bg-violet-600 text-white shadow-sm"
                        : "text-muted-foreground hover:bg-background hover:text-foreground"
                    }`}
                  >
                    {scenario.label}
                  </button>
                )
              )}
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              {followerStatus === "not_following"
                ? "Simulate a user who does not follow your Instagram account."
                : followerStatus === "following"
                  ? "Simulate an existing follower who receives the product link directly after the opening interaction."
                  : "Simulate a user whose follower status could not be verified."}
            </p>
          </div>
        )}

        {/* Private message preview */}
        <div className="overflow-hidden rounded-xl border">
          {/* Conversation header */}
          <div className="flex items-center gap-3 border-b p-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600">
              <Camera className="size-5" />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold">
                Your Instagram account
              </p>

              <p className="text-xs text-muted-foreground">
                Private message
              </p>
            </div>
          </div>

          {/* Conversation messages */}
          <div className="flex min-h-64 flex-col justify-end gap-4 bg-muted/30 p-4">
            {/* Opening message */}
            {enabled && (
              <div className="ml-auto w-fit max-w-[90%]">
                <p className="mb-1.5 text-right text-[11px] text-muted-foreground">
                  Opening DM
                </p>

                <div className="overflow-hidden rounded-2xl rounded-br-sm border bg-background shadow-sm">
                  <div className="whitespace-pre-wrap break-words px-4 py-3 text-sm">
                    {openingPreview ||
                      "Your opening message appears here..."}
                  </div>

                  <button
                    type="button"
                    disabled={
                      previewStage !== "opening"
                    }
                    onClick={
                      handleOpeningInteraction
                    }
                    className="w-full border-t px-3 py-3 text-center text-sm font-semibold text-violet-600 transition-colors hover:bg-violet-500/5 disabled:cursor-default disabled:opacity-60"
                  >
                    {openingButtonTitle}
                  </button>
                </div>

                <p className="mt-1 text-right text-[11px] text-muted-foreground">
                  Just now
                </p>
              </div>
            )}

            {/* Simulated opening button interaction */}
            {showOpeningInteraction && (
              <div className="mr-auto max-w-[85%]">
                <p className="mb-1 text-[11px] text-muted-foreground">
                  {PREVIEW_USERNAME}
                </p>

                <div className="rounded-2xl rounded-bl-sm bg-muted px-4 py-2.5 text-sm">
                  {openingButtonTitle}
                </div>
              </div>
            )}

            {/* Follow invitation */}
            {showInvitation && (
              <div className="ml-auto w-fit max-w-[90%]">
                <p className="mb-1.5 text-right text-[11px] text-muted-foreground">
                  Follow invitation
                </p>

                <div className="overflow-hidden rounded-2xl rounded-br-sm border bg-background shadow-sm">
                  <div className="whitespace-pre-wrap break-words px-4 py-3 text-sm">
                    {followInvitationMessage ||
                      "Your follow invitation appears here..."}
                  </div>

                  {/* Profile button representation */}
                  <div className="flex items-center justify-center gap-2 border-t px-3 py-3 text-center text-sm font-semibold text-violet-600">
                    Visit my profile

                    <ExternalLink className="size-3.5" />
                  </div>

                  {/* Continue button */}
                  <button
                    type="button"
                    disabled={
                      previewStage !== "invitation"
                    }
                    onClick={
                      handleContinueInteraction
                    }
                    className="w-full border-t px-3 py-3 text-center text-sm font-semibold text-violet-600 transition-colors hover:bg-violet-500/5 disabled:cursor-default disabled:opacity-60"
                  >
                    Continue to link
                  </button>
                </div>

                <p className="mt-1 text-right text-[11px] text-muted-foreground">
                  Just now
                </p>
              </div>
            )}

            {/* Simulated continue interaction */}
            {showInvitation &&
              previewStage === "completed" && (
                <div className="mr-auto max-w-[85%]">
                  <p className="mb-1 text-[11px] text-muted-foreground">
                    {PREVIEW_USERNAME}
                  </p>

                  <div className="rounded-2xl rounded-bl-sm bg-muted px-4 py-2.5 text-sm">
                    Continue to link
                  </div>
                </div>
              )}

            {/* Final product link message */}
            {showFinalMessage && (
              <div className="ml-auto w-fit max-w-[85%]">
                {enabled && (
                  <p className="mb-1.5 text-right text-[11px] text-muted-foreground">
                    Final product link message
                  </p>
                )}

                <div className="whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-violet-600 px-4 py-3 text-sm text-white">
                  {preview ||
                    "Your message appears here..."}
                </div>

                <p className="mt-2 text-right text-xs text-muted-foreground">
                  Just now
                </p>
              </div>
            )}
          </div>

          {/* Interactive preview footer */}
          {enabled && (
            <div className="border-t bg-background p-3">
              {previewStage === "opening" && (
                <p className="text-center text-xs text-muted-foreground">
                  Tap the opening button to continue.
                </p>
              )}

              {previewStage === "invitation" && (
                <p className="text-center text-xs text-muted-foreground">
                  Tap Continue to link to receive
                  the product link.
                </p>
              )}

              {previewStage === "completed" && (
                <div className="flex items-center justify-center gap-2 text-xs font-medium text-green-600 dark:text-green-400">
                  <CheckCircle2 className="size-4" />

                  Conversation completed
                </div>
              )}
            </div>
          )}
        </div>

        {/* Follower verification information */}
        {enabled && (
          <div className="flex items-start gap-2 rounded-lg border border-violet-500/20 bg-violet-500/5 p-3">
            <Info className="mt-0.5 size-4 shrink-0 text-violet-500" />

            <div className="space-y-1">
              <p className="text-xs font-medium">
                Preview only
              </p>

              <p className="text-xs leading-relaxed text-muted-foreground">
                This simulation does not send
                Instagram messages or check actual
                follower status. The profile button
                represents your connected Instagram
                account when its profile is available.
                Following is optional.
              </p>
            </div>
          </div>
        )}

        {/* Public reply preview */}
        {publicReply.enabled && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium">
                Public comment preview
              </p>

              {totalReplies > 0 && (
                <span className="text-xs text-muted-foreground">
                  Reply {activeIndex + 1} of{" "}
                  {totalReplies}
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
                    aria-pressed={
                      index === activeIndex
                    }
                    onClick={() =>
                      setSelectedIndex(index)
                    }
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
                Add at least one public reply
                template.
              </p>
            )}

            {totalReplies > 1 && (
              <p className="text-xs text-muted-foreground">
                One of your {totalReplies} reply
                templates will be randomly selected
                after a successful{" "}
                {enabled
                  ? "opening private message."
                  : "private message."}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
