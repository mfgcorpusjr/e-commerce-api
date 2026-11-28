import { z } from "zod";

import { Category, Company } from "../../generated/prisma/enums.js";

export const createProductSchema = z.object({
  name: z
    .string({ error: "Name is required." })
    .trim()
    .min(1, { error: "Name is required." }),
  description: z
    .string({ error: "Description is required." })
    .trim()
    .min(1, { error: "Description is required." }),
  price: z
    .number({ error: "Price is required." })
    .min(1, { error: "Price must be at least 1." }),
  category: z.enum(Object.values(Category), { error: "Category is required." }),
  company: z.enum(Object.values(Company), { error: "Company is required." }),
  isFeatured: z.boolean({ error: "Is featured is required." }),
  isFreeShipping: z.boolean({ error: "Is free shipping is required." }),
  stock: z
    .number({ error: "Stock must be an integer." })
    .int({ error: "Stock must be an integer." })
    .positive({ error: "Stock must be at least 0." })
    .optional(),
});

export const createProductReviewSchema = z.object({
  text: z
    .string({ error: "Text is required." })
    .trim()
    .min(1, { error: "Text is required." })
    .max(191, { error: "Text cannot exceed more than 191 characters." }),
  rating: z
    .number({ error: "Rating is required." })
    .int({ error: "Rating must be an integer." })
    .min(1, { error: "Rating must be at least 1." })
    .max(5, { error: "Rating cannot exceed more than 5." }),
});
