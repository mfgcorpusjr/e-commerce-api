import type { Request, Response } from "express";

import {
  getProductsQuerySchema,
  upsertProductSchema,
  createProductReviewSchema,
} from "./product.schemas.js";
import type { AuthenticatedRequest } from "../auth/auth.types.js";
import { isOwner } from "../../utils/entity.js";
import { prisma } from "../../lib/prisma.js";
import type {
  ProductWhereInput,
  ProductWhereUniqueInput,
  ReviewWhereInput,
} from "../../generated/prisma/models.js";
import { BadRequestError, NotFoundError } from "../../utils/error.js";

export const getProducts = async (req: Request, res: Response) => {
  const {
    page,
    pageSize,
    search,
    minPrice,
    maxPrice,
    category,
    company,
    isFeatured,
    isFreeShipping,
  } = getProductsQuerySchema.parse(req.query);

  const where: ProductWhereInput = {
    ...(search && {
      name: { contains: search, mode: "insensitive" },
    }),
    ...((minPrice || maxPrice) && {
      price: {
        ...(minPrice && { gte: minPrice }),
        ...(maxPrice && { lte: maxPrice }),
      },
    }),
    ...(category && { category }),
    ...(company && { company }),
    ...(isFeatured && { isFeatured: JSON.parse(isFeatured) }),
    ...(isFreeShipping && { isFreeShipping: JSON.parse(isFreeShipping) }),
  };

  const [products, totalItems] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        stock: true,
        reviews: true,
      },
    }),
    prisma.product.count({
      where,
    }),
  ]);

  res.json({
    success: true,
    data: products.map(({ stock, reviews, ...rest }) => {
      return {
        ...rest,
        stock: stock?.quantity,
        totalReviews: reviews.length,
        averageReview:
          reviews.reduce((acc, item) => acc + item.rating, 0) / reviews.length,
      };
    }),
    metadata: {
      totalItems,
      totalPages: Math.ceil(totalItems / pageSize),
      page,
      pageSize,
    },
  });
};

export const createProduct = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const { stock, ...rest } = upsertProductSchema.parse(req.body);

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
      stock: true,
    },
  });

  res.status(201).json({
    success: true,
    data: { ...product, stock: product.stock?.quantity },
  });
};

export const getProduct = async (req: Request, res: Response) => {
  const { id } = req.params;

  const product = await prisma.product.findUnique({
    where: {
      id: id as string,
    },
    include: {
      stock: true,
      reviews: true,
    },
  });

  if (!product) {
    throw new NotFoundError("No product found.");
  }

  res.json({
    success: true,
    data: {
      ...product,
      stock: product.stock?.quantity,
      totalReviews: product.reviews.length,
      averageReview:
        product.reviews.reduce((acc, item) => acc + item.rating, 0) /
        product.reviews.length,
      reviews: product.reviews.map((review) => ({
        ...review,
        isOwner: isOwner(req, review),
      })),
    },
  });
};

export const updateProduct = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const { id } = req.params;

  const where: ProductWhereUniqueInput = {
    id: id as string,
  };

  const existingProduct = await prisma.product.findUnique({
    where,
  });

  if (!existingProduct) {
    throw new NotFoundError("No product found.");
  }

  const { stock, ...rest } = upsertProductSchema.parse(req.body);

  const product = await prisma.product.update({
    data: {
      ...rest,
      ...(stock && {
        stock: {
          update: {
            quantity: stock,
          },
        },
      }),
    },
    where,
    include: {
      stock: true,
    },
  });

  res.json({
    success: true,
    data: { ...product, stock: product.stock?.quantity },
  });
};

export const deleteProduct = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const { id } = req.params;

  const where: ProductWhereUniqueInput = {
    id: id as string,
  };

  const existingProduct = await prisma.product.findUnique({
    where,
  });

  if (!existingProduct) {
    throw new NotFoundError("No product found.");
  }

  await prisma.product.delete({
    where,
  });

  res.json({
    success: true,
    message: "Product deleted.",
  });
};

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
