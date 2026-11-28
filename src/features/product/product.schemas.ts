import { z } from "zod";

import { Category, Company } from "../../generated/prisma/enums.js";

export const getProductsQuerySchema = z.object({
  page: z.coerce
    .number({ error: "Page must be an integer." })
    .int({ error: "Page must be an integer." })
    .min(1, { error: "Page must be at least 1." })
    .default(1),
  pageSize: z.coerce
    .number({ error: "Page size must be an integer." })
    .int({ error: "Page size must be an integer." })
    .min(1, { error: "Page size must be at least 1." })
    .default(10),
  search: z
    .string({ error: "Search is invalid." })
    .trim()
    .min(1, { error: "Search must be at least 1 character." })
    .optional(),
  minPrice: z.coerce
    .number({ error: "Min price must be a number." })
    .optional(),
  maxPrice: z.coerce
    .number({ error: "Max price must be a number." })
    .optional(),
  category: z
    .enum(Object.values(Category), { error: "Category is invalid." })
    .optional(),
  company: z
    .enum(Object.values(Company), { error: "Company is invalid." })
    .optional(),
  isFeatured: z
    .enum(["true", "false"], { error: "Is featured is invalid." })
    .optional(),
  isFreeShipping: z
    .enum(["true", "false"], { error: "Is free shipping is invalid." })
    .optional(),
});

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
