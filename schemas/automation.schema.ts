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

    publicReply: z.object({
      enabled: z.boolean(),
      message: z.string().trim().max(1000),
    }),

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

    // Validate public reply
    if (
      data.publicReply.enabled &&
      !data.publicReply.message
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["publicReply", "message"],
        message: "Public reply message is required",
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