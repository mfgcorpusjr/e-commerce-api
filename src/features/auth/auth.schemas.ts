import { z } from "zod";

export const signUpSchema = z.object({
  email: z
    .email({ error: "Email is required." })
    .max(191, { error: "Email cannot exceed more than 191 characters." }),
  password: z
    .string({ error: "Password is required." })
    .trim()
    .min(1, { error: "Password is required." })
    .max(191, { error: "Password cannot exceed more than 191 characters." }),
  name: z
    .string({ error: "Name is required." })
    .trim()
    .min(1, { error: "Name is required." })
    .max(191, { error: "Name cannot exceed more than 191 characters." }),
});

export const signInSchema = z.object({
  email: z.email({ error: "Email is required." }),
  password: z
    .string({ error: "Password is required." })
    .trim()
    .min(1, { error: "Password is required." }),
});

export const updateSchema = z.object({
  email: z.email({ error: "Email is required." }),
  name: z
    .string({ error: "Name is required." })
    .trim()
    .min(1, { error: "Name is required." }),
});
