import type {
  AutomationSummary,
} from "./automation.types";

export interface InstagramMedia {
  id: string;

  caption?: string;

  media_type:
    | "IMAGE"
    | "VIDEO"
    | "CAROUSEL_ALBUM";

  media_product_type?: string;

  media_url?: string;

  thumbnail_url?: string;

  permalink: string;

  timestamp: string;

  comments_count?: number;

  like_count?: number;

  automation: AutomationSummary | null;
}