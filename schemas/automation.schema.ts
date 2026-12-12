import { z } from "zod";

export const automationSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Enter at least 3 characters")
      .max(100),

    mediaId: z
      .string()
      .regex(/^\d+$/, "Invalid Instagram media ID"),

    keywords: z
      .array(z.string().trim().min(1).max(100))
      .min(1, "Add at least one keyword")
      .max(20, "Maximum 20 keywords"),

    message: z
      .string()
      .trim()
      .min(1, "DM message is required")
      .max(1000),

    productLink: z.string().trim().refine(
      (value) => {
        if (!value) return true;

        try {
          const url = new URL(value);

          return ["http:", "https:"].includes(
            url.protocol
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

    if (
      data.message.includes("{{productLink}}") &&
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