"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Zap,
  MessageCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
  useAutomations,
  useToggleAutomation,
  useDeleteAutomation,
} from "@/hooks/use-automations";

import type {
  Automation,
} from "@/types/automation.types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

export default function AutomationsPage() {
  const [search, setSearch] = useState("");

  const [selectedAutomation, setSelectedAutomation] =
    useState<Automation | null>(null);

  const {
    data,
    isPending,
    isError,
    refetch,
  } = useAutomations();

  const toggleMutation = useToggleAutomation();
  const deleteMutation = useDeleteAutomation();

  const filteredAutomations = (data ?? []).filter(
    (automation) => {
      const keyword = search.trim().toLowerCase();

      const triggerMode =
        automation.triggerMode ?? "keyword";

      const triggerLabel =
        triggerMode === "any"
          ? "any comment"
          : "specific keywords";

      return (
        automation.name.toLowerCase().includes(keyword) ||
        triggerLabel.includes(keyword) ||
        (triggerMode === "keyword" &&
          automation.keywords.some((item) =>
            item.toLowerCase().includes(keyword)
          ))
      );
    }
  );

  const handleToggle = async (
    id: string,
    isActive: boolean
  ) => {
    try {
      await toggleMutation.mutateAsync({
        id,
        isActive,
      });

      toast.success(
        isActive
          ? "Automation activated"
          : "Automation deactivated"
      );
    } catch {
      toast.error("Failed to update automation");
    }
  };

  const handleDelete = async () => {
    if (!selectedAutomation) return;

    try {
      await deleteMutation.mutateAsync(
        selectedAutomation._id
      );

      toast.success("Automation deleted");

      setSelectedAutomation(null);
    } catch {
      toast.error("Failed to delete automation");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Automations
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your Instagram comment-to-DM rules.
          </p>
        </div>

        <Button
          className="bg-violet-600 text-white hover:bg-violet-700"
          render={<Link href="/dashboard/posts" />}
          nativeButton={false}
        >
          <Plus className="size-4" />
          New automation
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          placeholder="Search automations..."
          className="pl-9"
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />
      </div>

      {isPending ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-48 rounded-xl"
            />
          ))}
        </div>
      ) : isError && !data ? (
        <div className="space-y-4 rounded-xl border p-8 text-center">
          <p>Failed to load automations.</p>

          <Button onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : filteredAutomations.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border">
          <Zap className="size-10 text-muted-foreground" />

          <p className="text-muted-foreground">
            No matching automations found.
          </p>

          <Button
            render={<Link href="/dashboard/posts" />}
            nativeButton={false}
          >
            Browse Instagram posts
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {filteredAutomations.map((automation) => {
            const triggerMode =
              automation.triggerMode ?? "keyword";

            const isAnyComment =
              triggerMode === "any";

            return (
              <Card
                key={automation._id}
                className="shadow-sm"
              >
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                      <Zap className="size-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-semibold">
                        {automation.name}
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        {isAnyComment
                          ? "Any comment automation"
                          : "Keyword-based automation"}
                      </p>
                    </div>

                    <Switch
                      aria-label={`Activate ${automation.name}`}
                      checked={automation.isActive}
                      disabled={toggleMutation.isPending}
                      onCheckedChange={(value) =>
                        handleToggle(
                          automation._id,
                          value
                        )
                      }
                    />
                  </div>

                  <Badge
                    variant="secondary"
                    className={
                      automation.isActive
                        ? "bg-green-100 text-green-700"
                        : ""
                    }
                  >
                    {automation.isActive
                      ? "Active"
                      : "Inactive"}
                  </Badge>

                  {/* Comment trigger */}
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Comment trigger
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {isAnyComment ? (
                        <Badge
                          variant="outline"
                          className="gap-1 border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400"
                        >
                          <MessageCircle className="size-3" />
                          Any comment
                        </Badge>
                      ) : (
                        automation.keywords.map(
                          (keyword) => (
                            <Badge
                              key={keyword}
                              variant="outline"
                            >
                              {keyword}
                            </Badge>
                          )
                        )
                      )}
                    </div>
                  </div>

                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {automation.message}
                  </p>

                  <div className="flex items-center justify-between gap-2 border-t pt-4">
                    <p className="text-xs text-muted-foreground">
                      Public reply:{" "}
                      {automation.publicReply?.enabled
                        ? "Enabled"
                        : "Disabled"}
                    </p>

                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit automation"
                        render={
                          <Link
                            href={`/dashboard/automations/${automation._id}`}
                          />
                        }
                        nativeButton={false}
                      >
                        <Pencil className="size-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete automation"
                        className="text-destructive"
                        onClick={() =>
                          setSelectedAutomation(
                            automation
                          )
                        }
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <AlertDialog
        open={Boolean(selectedAutomation)}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setSelectedAutomation(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete automation?
            </AlertDialogTitle>

            <AlertDialogDescription>
              This will permanently delete{" "}
              {selectedAutomation?.name}. Future comments
              will no longer trigger this rule.
              Previously sent messages will not be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleteMutation.isPending}
            >
              Cancel
            </AlertDialogCancel>

            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
            >
              {deleteMutation.isPending
                ? "Deleting..."
                : "Delete automation"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}