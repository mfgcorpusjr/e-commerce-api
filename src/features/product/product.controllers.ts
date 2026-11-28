import type { Request, Response } from "express";

import { createProductSchema } from "./product.schemas.js";
import { prisma } from "../../lib/prisma.js";

export const getProducts = async (req: Request, res: Response) => {
  // total reviews
  // average reviews
};

export const createProduct = async (req: Request, res: Response) => {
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

export const updateProduct = async (req: Request, res: Response) => {};

export const deleteProduct = async (req: Request, res: Response) => {};

export const updateProductImage = async (req: Request, res: Response) => {};
