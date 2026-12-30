import { z } from "zod";

const imageUrlSchema = z
  .string()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      val.startsWith("/") ||
      val.startsWith("data:image/"),
    "Must be a valid image URL, relative path, or uploaded image."
  )
  .optional()
  .nullable();

export const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase with hyphens only"),
  description: z.string().optional().nullable(),
  imageUrl: imageUrlSchema,
});

export const updateCategorySchema = categorySchema.partial().extend({
  name: z.string().min(2).optional(),
});

export type CategoryInput = z.infer<typeof categorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
