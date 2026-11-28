import type { Request, Response } from "express";

import {
  createProductSchema,
  createProductReviewSchema,
} from "./product.schemas.js";
import type { AuthenticatedRequest } from "../auth/auth.types.js";
import { prisma } from "../../lib/prisma.js";
import { BadRequestError, NotFoundError } from "../../utils/error.js";
import type { ReviewWhereInput } from "../../generated/prisma/models.js";

export const getProducts = async (req: Request, res: Response) => {
  // total reviews
  // average reviews
};

export const createProduct = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const { stock, ...rest } = createProductSchema.parse(req.body);

  const product = await prisma.product.create({
    data: {
      ...rest,
      ...(stock && {
        stock: {
          create: {
            quantity: stock,
          },
        },
      }),
    },
    include: {
      stock: {
        select: {
          quantity: true,
        },
      },
    },
  });

  res.status(201).json({
    success: true,
    data: { ...product, stock: product.stock?.quantity },
  });
};

export const getProduct = async (req: Request, res: Response) => {};

export const updateProduct = async (
  req: AuthenticatedRequest,
  res: Response,
) => {};

export const deleteProduct = async (
  req: AuthenticatedRequest,
  res: Response,
) => {};

export const updateProductImage = async (
  req: AuthenticatedRequest,
  res: Response,
) => {};

export const createProductReview = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const { id } = req.params;

  const product = await prisma.product.findUnique({
    where: {
      id: id as string,
    },
  });

  if (!product) {
    throw new NotFoundError("No product found.");
  }

  const existingReview = await prisma.review.findFirst({
    where: {
      productId: id as string,
      userId: req.user!.id,
    },
  });

  if (existingReview) {
    throw new BadRequestError("Review already exists.");
  }

  const data = createProductReviewSchema.parse(req.body);

  const review = await prisma.review.create({
    data: {
      ...data,
      productId: id as string,
      userId: req.user!.id,
    },
  });

  res.status(201).json({
    success: true,
    data: review,
  });
};

export const deleteProductReview = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const { id } = req.params;

  const where: ReviewWhereInput = {
    productId: id as string,
    userId: req.user!.id,
  };

  const review = await prisma.review.findFirst({
    where,
  });

  if (!review) {
    throw new NotFoundError("No review found.");
  }

  await prisma.review.deleteMany({
    where,
  });

  res.json({
    success: true,
    message: "Review deleted.",
  });
};
