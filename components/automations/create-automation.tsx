
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

import { AutomationForm } from "./automation-form";
import { useCreateAutomation } from "@/hooks/use-automations";

import {
  DEFAULT_FOLLOWER_VERIFICATION,
  type AutomationFormValues,
} from "@/schemas/automation.schema";

import { Button } from "@/components/ui/button";

export function CreateAutomation({
  mediaId,
}: {
  mediaId: string;
}) {
  const router = useRouter();
  const mutation = useCreateAutomation();

  const onSubmit = async (
    values: AutomationFormValues
  ) => {
    try {
      await mutation.mutateAsync(values);

      toast.success("Automation created successfully");

      router.push("/dashboard/automations");
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message ||
              "Failed to create automation"
          : "Failed to create automation"
      );
    }
  };

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        render={<Link href="/dashboard/posts" />}
        nativeButton={false}
      >
        <ArrowLeft className="size-4" />
        Back to posts
      </Button>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Create automation
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Configure a new comment-to-DM automation.
        </p>
      </div>

      <AutomationForm
        defaultValues={{
          name: "",
          mediaId,
          triggerMode: "keyword",
          keywords: ["link"],

          message:
            "Hey {{username}}! ❤️\n\nHere's the product link you requested:\n\n{{productLink}}\n\nHappy shopping!",

          productLink: "",

          // NEW: Default follower verification configuration
          followerVerification: {
            ...DEFAULT_FOLLOWER_VERIFICATION,
          },

          // Multiple public reply templates
          publicReply: {
            enabled: false,
            messages: [
              "Sent you a DM! ❤️",
              "@{{username}} Check your DMs! 💕",
              "I've sent you the link! ✨",
            ],
          },

          isActive: false,
        }}
        onSubmit={onSubmit}
        submitLabel="Create automation"
      />
    </div>
  );
}
