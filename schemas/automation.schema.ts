import { z } from "zod";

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

// NEW: Individual public reply template validation
const publicReplyMessageSchema = z
  .string()
  .trim()
  .min(1, "Public reply message cannot be empty")
  .max(1000, "Public reply message is too long");

// NEW: Multiple public reply templates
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

    // UPDATED: Multiple public reply templates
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

    // UPDATED: Require at least one public reply template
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

    // Validate product link placeholder
    if (
      /\{\{\s*productLink\s*\}\}/.test(data.message) &&
      !data.productLink
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["productLink"],
        message: "Product link is required by your template",
      });
    }
  });

export type AutomationFormValues = z.infer<
  typeof automationSchema
>;