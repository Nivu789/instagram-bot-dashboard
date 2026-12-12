import "server-only";

import { Ratelimit } from "@upstash/ratelimit";

import { redis } from "@/lib/redis";

export const loginRateLimiter = new Ratelimit({
  redis,

  limiter: Ratelimit.slidingWindow(
    5,
    "15 m"
  ),

  analytics: false,

  prefix: "instagram-automation:login",
});