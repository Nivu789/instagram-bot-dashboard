
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

import {
  useAutomation,
  useUpdateAutomation,
} from "@/hooks/use-automations";

import { AutomationForm } from "./automation-form";

import {
  DEFAULT_FOLLOWER_VERIFICATION,
  type AutomationFormValues,
} from "@/schemas/automation.schema";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function EditAutomation({
  id,
}: {
  id: string;
}) {
  const router = useRouter();

  const {
    data: automation,
    isPending,
    isError,
    refetch,
  } = useAutomation(id);

  const mutation = useUpdateAutomation();

  const onSubmit = async (
    values: AutomationFormValues
  ) => {
    try {
      await mutation.mutateAsync({
        id,
        payload: values,
      });

      toast.success("Automation updated successfully");

      router.push("/dashboard/automations");
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message ||
              "Failed to update automation"
          : "Failed to update automation"
      );
    }
  };

  if (isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError && !automation) {
    return (
      <div className="space-y-4">
        <p>Unable to load automation.</p>

        <Button onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!automation) return null;

  // Normalize existing public reply templates
  const existingMessages = Array.isArray(
    automation.publicReply?.messages
  )
    ? automation.publicReply.messages
    : [];

  // Legacy single-message fallback
  const legacyMessage =
    automation.publicReply?.message?.trim() ?? "";

  // Prioritize multiple templates
  const publicReplyMessages =
    existingMessages.length > 0
      ? [...existingMessages]
      : legacyMessage
        ? [legacyMessage]
        : [];

  // NEW: Normalize follower verification configuration
  const followerVerification = {
    enabled:
      automation.followerVerification?.enabled ??
      DEFAULT_FOLLOWER_VERIFICATION.enabled,

    openingMessage:
      automation.followerVerification?.openingMessage ??
      DEFAULT_FOLLOWER_VERIFICATION.openingMessage,

    buttonTitle:
      automation.followerVerification?.buttonTitle ??
      DEFAULT_FOLLOWER_VERIFICATION.buttonTitle,

    followInvitationMessage:
      automation.followerVerification?.followInvitationMessage ??
      DEFAULT_FOLLOWER_VERIFICATION.followInvitationMessage,
  };

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        render={<Link href="/dashboard/automations" />}
        nativeButton={false}
      >
        <ArrowLeft className="size-4" />
        Back to automations
      </Button>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Edit automation
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Update your existing automation configuration.
        </p>
      </div>

      <AutomationForm
        key={automation._id}
        defaultValues={{
          name: automation.name,
          mediaId: automation.mediaId,
          triggerMode: automation.triggerMode ?? "keyword",
          keywords: automation.keywords ?? [],
          message: automation.message,
          productLink: automation.productLink || "",

          // NEW: Load saved follower verification settings
          followerVerification,

          // Support multiple public reply templates
          publicReply: {
            enabled:
              automation.publicReply?.enabled ?? false,

            messages: publicReplyMessages,
          },

          isActive: automation.isActive,
        }}
        onSubmit={onSubmit}
        submitLabel="Save changes"
      />
    </div>
  );
}
