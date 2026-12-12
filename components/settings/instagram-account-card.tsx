"use client";

import {
  Camera,
  ExternalLink,
  Copy,
} from "lucide-react";

import { toast } from "sonner";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";

import type {
  InstagramConnection,
} from "@/types/settings.types";

export function InstagramAccountCard({
  instagram,
}: {
  instagram: InstagramConnection;
}) {
  const { profile, connected, accountId } = instagram;

  const copyAccountId = async () => {
    try {
      await navigator.clipboard.writeText(accountId);

      toast.success("Account ID copied");
    } catch {
      toast.error("Failed to copy account ID");
    }
  };

  const stats = [
    {
      label: "Followers",
      value: profile?.followers_count,
    },
    {
      label: "Following",
      value: profile?.follows_count,
    },
    {
      label: "Posts",
      value: profile?.media_count,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Instagram account</CardTitle>

        <CardDescription>
          Your configured Instagram professional account.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar className="size-16">
            <AvatarImage
              src={profile?.profile_picture_url}
              alt={profile?.username ?? "Instagram"}
            />

            <AvatarFallback className="bg-pink-100 text-pink-600">
              <Camera className="size-7" />
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-semibold">
              {profile?.name ||
                profile?.username ||
                "Instagram account"}
            </p>

            <p className="text-sm text-muted-foreground">
              {profile?.username
                ? `@${profile.username}`
                : "Profile unavailable"}
            </p>
          </div>

          <Badge
            variant={
              connected ? "outline" : "destructive"
            }
            className={
              connected
                ? "border-green-200 bg-green-50 text-green-700"
                : ""
            }
          >
            {connected
              ? "Connected"
              : "Connection unavailable"}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg bg-muted p-3 text-center"
            >
              <p className="text-lg font-semibold sm:text-xl">
                {stat.value?.toLocaleString() ?? "—"}
              </p>

              <p className="text-xs text-muted-foreground">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Instagram account ID
          </p>

          <div className="flex items-center justify-between gap-2 rounded-lg border p-3">
            <code className="break-all text-sm">
              {accountId}
            </code>

            <Button
              variant="ghost"
              size="icon"
              onClick={copyAccountId}
              aria-label="Copy Instagram account ID"
            >
              <Copy className="size-4" />
            </Button>
          </div>
        </div>

        {profile?.username && (
          <a
            href={`https://www.instagram.com/${encodeURIComponent(
              profile.username
            )}/`}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "outline", className: "w-full" })}
          >
            <Camera className="size-4" />

            View Instagram profile

            <ExternalLink className="size-4" />
          </a>
        )}
      </CardContent>
    </Card>
  );
}