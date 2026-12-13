"use client";

import Link from "next/link";
import { useState } from "react";

import {
  Heart,
  MessageCircle,
  ExternalLink,
  Clapperboard,
  Images,
  ImageIcon,
  Zap,
  Settings,
} from "lucide-react";

import type {
  InstagramMedia,
} from "@/types/media.types";

import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface MediaCardProps {
  media: InstagramMedia;
}

export function MediaCard({ media }: MediaCardProps) {
  const [imageError, setImageError] = useState(false);

  const isReel = media.media_product_type === "REELS";

  const isVideo = media.media_type === "VIDEO";

  const isCarousel =
    media.media_type === "CAROUSEL_ALBUM";

  const thumbnail = isVideo
    ? media.thumbnail_url
    : media.media_url;

  const MediaIcon =
    isReel || isVideo
      ? Clapperboard
      : isCarousel
        ? Images
        : ImageIcon;

  const mediaLabel = isReel
    ? "Reel"
    : isVideo
      ? "Video"
      : isCarousel
        ? "Carousel"
        : "Post";

  const automation = media.automation;

  // Support both trigger modes and legacy automations
  const triggerMode =
    automation?.triggerMode ?? "keyword";

  const isAnyComment = triggerMode === "any";

  const automationHref = automation
    ? `/dashboard/automations/${automation._id}`
    : `/dashboard/automations/create?mediaId=${encodeURIComponent(media.id)}`;

  return (
    <Card className="gap-0 overflow-hidden py-0 shadow-sm">
      {/* Media thumbnail */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {thumbnail && !imageError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnail}
            alt={media.caption || "Instagram post"}
            loading="lazy"
            onError={() => setImageError(true)}
            className="size-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <MediaIcon className="size-12 text-muted-foreground" />
          </div>
        )}

        {/* Media type */}
        <Badge className="absolute left-3 top-3 bg-black/70 text-white">
          <MediaIcon className="size-3" />
          {mediaLabel}
        </Badge>

        {/* Automation status */}
        {automation && (
          <Badge
            className={`absolute right-3 top-3 ${
              automation.isActive
                ? "bg-green-600 text-white"
                : "bg-gray-600 text-white"
            }`}
          >
            {automation.isActive
              ? "Active"
              : "Inactive"}
          </Badge>
        )}
      </div>

      <CardContent className="space-y-4 p-4">
        {/* Caption */}
        <p className="line-clamp-2 min-h-10 text-sm font-medium">
          {media.caption || "No caption"}
        </p>

        {/* Engagement */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Heart className="size-4" />

            <span>{media.like_count ?? "—"}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <MessageCircle className="size-4" />

            <span>{media.comments_count ?? "—"}</span>
          </div>

          <a
            href={media.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto hover:text-foreground"
            aria-label="View on Instagram"
          >
            <ExternalLink className="size-4" />
          </a>
        </div>

        {/* Published date */}
        <p className="text-xs text-muted-foreground">
          Published{" "}
          {new Date(media.timestamp).toLocaleDateString(
            "en-IN",
            {
              day: "numeric",
              month: "short",
              year: "numeric",
            }
          )}
        </p>

        {/* Automation trigger */}
        {automation && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              Comment trigger
            </p>

            <div className="flex flex-wrap gap-1.5">
              {isAnyComment ? (
                <Badge
                  variant="outline"
                  className="gap-1 border-violet-500/30 bg-violet-500/10 text-xs text-violet-600 dark:text-violet-400"
                >
                  <MessageCircle className="size-3" />
                  Any comment
                </Badge>
              ) : (
                automation.keywords.map((keyword) => (
                  <Badge
                    key={keyword}
                    variant="secondary"
                    className="text-xs"
                  >
                    {keyword}
                  </Badge>
                ))
              )}
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="mt-auto border-t p-4">
        <Button
          render={<Link href={automationHref} />}
          nativeButton={false}
          variant={automation ? "outline" : "default"}
          className={`w-full ${
            !automation
              ? "bg-violet-600 text-white hover:bg-violet-700"
              : ""
          }`}
        >
          {automation ? (
            <Settings className="size-4" />
          ) : (
            <Zap className="size-4" />
          )}

          {automation
            ? "Manage automation"
            : "Create automation"}
        </Button>
      </CardFooter>
    </Card>
  );
}