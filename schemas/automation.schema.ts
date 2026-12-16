
import { z } from "zod";

import type {
  FollowerVerification,
} from "@/types/automation.types";

// Default follower verification configuration
export const DEFAULT_FOLLOWER_VERIFICATION: FollowerVerification = {
  enabled: false,

  openingMessage:
    "Hey {{username}}! 💗 Thanks for your interest! Tap below to get the product link.",

  buttonTitle: "Get product link",

  followInvitationMessage:
    "Hey bestie! 💕 I'd love to have you as part of my little community!\n\n" +
    "Follow me for more affordable finds, beauty recommendations and amazing deals. ✨\n\n" +
    "You can continue to your product link below.",
};

// Keep normalization consistent with the backend
const normalizeText = (value: string): string => {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\uFE0E\uFE0F\p{Cf}]/gu, "")
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
};

const keywordSchema = z
  .string()
  .trim()
  .min(1, "Keyword cannot be empty")
  .max(100, "Keyword is too long")
  .refine(
    (keyword) => normalizeText(keyword).length > 0,
    {
      message: "Keyword must contain meaningful text",
    }
  );

// Individual public reply template validation
const publicReplyMessageSchema = z
  .string()
  .trim()
  .min(1, "Public reply message cannot be empty")
  .max(1000, "Public reply message is too long");

// Multiple public reply templates
const publicReplySchema = z.object({
  enabled: z.boolean(),

  messages: z
    .array(publicReplyMessageSchema)
    .max(10, "Maximum 10 public reply messages")
    .refine(
      (messages) =>
        new Set(messages).size === messages.length,
      {
        message: "Duplicate public reply messages are not allowed",
      }
    ),
});

// NEW: Follower verification configuration
const followerVerificationSchema = z.object({
  enabled: z.boolean(),

  openingMessage: z
    .string()
    .trim()
    .max(
      640,
      "Opening message cannot exceed 640 characters"
    ),

  buttonTitle: z
    .string()
    .trim()
    .max(
      20,
      "Button title cannot exceed 20 characters"
    ),

  followInvitationMessage: z
    .string()
    .trim()
    .max(
      640,
      "Follow invitation cannot exceed 640 characters"
    ),
});

export const automationSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Enter at least 3 characters")
      .max(100),

    mediaId: z
      .string()
      .regex(/^\d+$/, "Invalid Instagram media ID")
      .max(50),

    triggerMode: z.enum(["keyword", "any"]),

    keywords: z
      .array(keywordSchema)
      .max(20, "Maximum 20 keywords"),

    message: z
      .string()
      .trim()
      .min(1, "DM message is required")
      .max(1000),

    productLink: z
      .string()
      .trim()
      .max(2048, "Product link is too long")
      .refine(
        (value) => {
          if (!value) return true;

          try {
            const url = new URL(value);

            return (
              ["http:", "https:"].includes(url.protocol) &&
              !url.username &&
              !url.password
            );
          } catch {
            return false;
          }
        },
        "Enter a valid HTTP or HTTPS URL"
      ),

    // NEW: Follower verification
    followerVerification: followerVerificationSchema,

    // Multiple public reply templates
    publicReply: publicReplySchema,

    isActive: z.boolean(),
  })
  .superRefine((data, ctx) => {
    // Keywords are required only in keyword mode
    if (
      data.triggerMode === "keyword" &&
      data.keywords.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["keywords"],
        message: "Add at least one keyword",
      });
    }

    // Require at least one public reply template
    // when public replies are enabled
    if (
      data.publicReply.enabled &&
      data.publicReply.messages.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["publicReply", "messages"],
        message: "Add at least one public reply message",
      });
    }

    const productLinkPlaceholderRegex =
      /\{\{\s*productLink\s*\}\}/;

    const templatePlaceholderRegex =
      /\{\{[\s\S]*?\}\}/;

    const hasProductLinkPlaceholder =
      productLinkPlaceholderRegex.test(data.message);

    // Validate product link placeholder
    if (
      hasProductLinkPlaceholder &&
      !data.productLink
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["productLink"],
        message: "Product link is required by your template",
      });
    }

    // NEW: Conditional follower verification validation
    if (data.followerVerification.enabled) {
      const {
        openingMessage,
        buttonTitle,
        followInvitationMessage,
      } = data.followerVerification;

      // Product link is mandatory
      // Avoid duplicate product link validation errors
      if (
        !data.productLink &&
        !hasProductLinkPlaceholder
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["productLink"],
          message:
            "Product link is required when follower verification is enabled",
        });
      }

      // Opening message is mandatory
      if (!openingMessage.trim()) {
        ctx.addIssue({
          code: "custom",
          path: [
            "followerVerification",
            "openingMessage",
          ],
          message: "Opening message is required",
        });
      }

      // Opening message must not expose the product link
      if (
        productLinkPlaceholderRegex.test(
          openingMessage
        )
      ) {
        ctx.addIssue({
          code: "custom",
          path: [
            "followerVerification",
            "openingMessage",
          ],
          message:
            "Opening message must not contain the product link placeholder",
        });
      }

      // Opening button title is mandatory
      if (!buttonTitle.trim()) {
        ctx.addIssue({
          code: "custom",
          path: [
            "followerVerification",
            "buttonTitle",
          ],
          message: "Button title is required",
        });
      }

      // Follow invitation message is mandatory
      if (!followInvitationMessage.trim()) {
        ctx.addIssue({
          code: "custom",
          path: [
            "followerVerification",
            "followInvitationMessage",
          ],
          message: "Follow invitation message is required",
        });
      }

      // Follow invitation does not support placeholders
      if (
        templatePlaceholderRegex.test(
          followInvitationMessage
        )
      ) {
        ctx.addIssue({
          code: "custom",
          path: [
            "followerVerification",
            "followInvitationMessage",
          ],
          message:
            "Follow invitation message must not contain template placeholders",
        });
      }

      // Final DM must contain the product link placeholder
      if (!hasProductLinkPlaceholder) {
        ctx.addIssue({
          code: "custom",
          path: ["message"],
          message:
            "Final DM must contain {{productLink}} when follower verification is enabled",
        });
      }
    }
  });

export type AutomationFormValues = z.infer<
  typeof automationSchema
>;
