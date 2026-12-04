import { z } from "zod";
import { CAMPUSES, MAIN_CATEGORIES, SUBCATEGORIES } from "../../shared/catalog.js";

const mainCategoryIds = MAIN_CATEGORIES.map((category) => category.id) as [
  (typeof MAIN_CATEGORIES)[number]["id"],
  ...(typeof MAIN_CATEGORIES)[number]["id"][],
];

export const createRequestSchema = z
  .object({
    campus: z.enum(CAMPUSES),
    mainCategory: z.enum(mainCategoryIds),
    subCategory: z.string().trim().min(2).max(100),
    anonymous: z.boolean(),
    reporterName: z.string().trim().max(100).optional().default(""),
    reporterEmail: z
      .union([z.string().trim().email().max(254), z.literal("")])
      .optional()
      .default(""),
    location: z.string().trim().max(160).optional().default(""),
    description: z.string().trim().min(20).max(4000),
    priority: z.boolean().default(false),
    website: z.string().max(0).optional().default(""),
  })
  .superRefine((value, context) => {
    if (!SUBCATEGORIES[value.mainCategory].includes(value.subCategory)) {
      context.addIssue({
        code: "custom",
        path: ["subCategory"],
        message: "Choose a valid subcategory.",
      });
    }
    if (!value.anonymous && !value.reporterEmail) {
      context.addIssue({
        code: "custom",
        path: ["reporterEmail"],
        message: "Email is required unless the report is anonymous.",
      });
    }
  });

export const trackingCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^C311-[A-F0-9]{16}$/, "Enter a valid tracking code.");

export const adminLoginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(200),
});

export const requestStatusSchema = z.enum([
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
]);

export const updateRequestSchema = z.object({
  status: requestStatusSchema,
  adminNote: z.string().trim().max(1000).optional().default(""),
});
