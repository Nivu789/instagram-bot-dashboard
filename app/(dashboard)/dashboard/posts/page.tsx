"use client";

import { useState, useMemo } from "react";

import {
  Search,
  RefreshCw,
  Camera,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { useMedia } from "@/hooks/use-media";

import { MediaCard } from "@/components/posts/media-card";
import { MediaCardSkeleton } from "@/components/posts/media-card-skeleton";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { cn } from "@/lib/utils";

type AutomationFilter =
  | "all"
  | "active"
  | "inactive"
  | "unconfigured";

type MediaFilter =
  | "all"
  | "reels"
  | "images"
  | "videos"
  | "carousels";

export default function PostsPage() {
  const [search, setSearch] = useState("");

  const [automationFilter, setAutomationFilter] =
    useState<AutomationFilter>("all");

  const [mediaFilter, setMediaFilter] =
    useState<MediaFilter>("all");

  const {
    data,
    isPending,
    isError,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useMedia();

  // Combine all fetched pages
  const posts = useMemo(() => {
    const items =
      data?.pages.flatMap((page) => page.data) ?? [];

    return Array.from(
      new Map(
        items.map((item) => [item.id, item])
      ).values()
    );
  }, [data]);

  // Apply local search and filters
  const filteredPosts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return posts.filter((post) => {
      const automation = post.automation;

      const triggerMode =
        automation?.triggerMode ?? "keyword";

      const triggerLabel = automation
        ? triggerMode === "any"
          ? "any comment"
          : "specific keywords"
        : "";

      const matchesSearch =
        !keyword ||
        post.caption?.toLowerCase().includes(keyword) ||
        automation?.name.toLowerCase().includes(keyword) ||
        triggerLabel.includes(keyword) ||
        (triggerMode === "keyword" &&
          automation?.keywords.some((item) =>
            item.toLowerCase().includes(keyword)
          ));

      if (!matchesSearch) return false;

      if (
        automationFilter === "active" &&
        !automation?.isActive
      ) {
        return false;
      }

      if (
        automationFilter === "inactive" &&
        (!automation || automation.isActive)
      ) {
        return false;
      }

      if (
        automationFilter === "unconfigured" &&
        automation
      ) {
        return false;
      }

      if (
        mediaFilter === "reels" &&
        post.media_product_type !== "REELS"
      ) {
        return false;
      }

      if (
        mediaFilter === "images" &&
        post.media_type !== "IMAGE"
      ) {
        return false;
      }

      if (
        mediaFilter === "videos" &&
        (post.media_type !== "VIDEO" ||
          post.media_product_type === "REELS")
      ) {
        return false;
      }

      if (
        mediaFilter === "carousels" &&
        post.media_type !== "CAROUSEL_ALBUM"
      ) {
        return false;
      }

      return true;
    });
  }, [posts, search, automationFilter, mediaFilter]);

  const isRefreshing =
    isFetching && !isFetchingNextPage;

  const resetFilters = () => {
    setSearch("");
    setAutomationFilter("all");
    setMediaFilter("all");
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Instagram posts
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage automations for your posts and reels.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          <RefreshCw
            className={cn(
              "size-4",
              isRefreshing && "animate-spin"
            )}
          />

          Refresh
        </Button>
      </div>

      {/* Search and filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search loaded posts..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className="pl-9"
          />
        </div>

        <Select
          value={automationFilter}
          onValueChange={(value) =>
            setAutomationFilter(
              value as AutomationFilter
            )
          }
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Automation status" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">
              All automations
            </SelectItem>

            <SelectItem value="active">
              Active
            </SelectItem>

            <SelectItem value="inactive">
              Inactive
            </SelectItem>

            <SelectItem value="unconfigured">
              Not configured
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={mediaFilter}
          onValueChange={(value) =>
            setMediaFilter(value as MediaFilter)
          }
        >
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Media type" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">
              All media
            </SelectItem>

            <SelectItem value="reels">
              Reels
            </SelectItem>

            <SelectItem value="images">
              Images
            </SelectItem>

            <SelectItem value="videos">
              Videos
            </SelectItem>

            <SelectItem value="carousels">
              Carousels
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Loading state */}
      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 8 }).map(
            (_, index) => (
              <MediaCardSkeleton key={index} />
            )
          )}
        </div>
      ) : isError && !data ? (
        /* Initial error state */
        <div className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-xl border">
          <AlertCircle className="size-10 text-destructive" />

          <h2 className="font-semibold">
            Unable to load Instagram posts
          </h2>

          <p className="text-sm text-muted-foreground">
            Please try again.
          </p>

          <Button onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Showing {filteredPosts.length} of{" "}
            {posts.length} loaded posts
          </p>

          {isError && !isFetchNextPageError && (
            <p className="text-sm text-destructive">
              Refresh failed. Showing cached posts.
            </p>
          )}

          {filteredPosts.length === 0 ? (
            /* Empty state */
            <div className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-xl border">
              <Camera className="size-12 text-muted-foreground" />

              <h2 className="font-semibold">
                No matching posts
              </h2>

              <p className="text-sm text-muted-foreground">
                Try changing your filters or loading more posts.
              </p>

              <Button
                variant="outline"
                onClick={resetFilters}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            /* Media grid */
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {filteredPosts.map((post) => (
                <MediaCard
                  key={post.id}
                  media={post}
                />
              ))}
            </div>
          )}

          {/* Cursor pagination */}
          {hasNextPage && (
            <div className="flex flex-col items-center gap-3 py-4">
              {isFetchNextPageError && (
                <p className="text-sm text-destructive">
                  Failed to load more posts.
                </p>
              )}

              <Button
                variant="outline"
                onClick={() => fetchNextPage()}
                disabled={isFetching}
              >
                {isFetchingNextPage && (
                  <Loader2 className="size-4 animate-spin" />
                )}

                {isFetchingNextPage
                  ? "Loading..."
                  : isFetchNextPageError
                    ? "Retry loading posts"
                    : "Load more posts"}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}