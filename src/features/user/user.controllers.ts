import type { Response } from "express";

import { getUsersQuerySchema } from "./user.schemas.js";
import type { AuthenticatedRequest } from "../auth/auth.types.js";
import { prisma } from "../../lib/prisma.js";
import type { UserWhereInput } from "../../generated/prisma/models.js";
import { NotFoundError } from "../../utils/error.js";

export const getUsers = async (req: AuthenticatedRequest, res: Response) => {
  const { page, pageSize, search } = getUsersQuerySchema.parse(req.query);

  const where: UserWhereInput = {
    ...(search && {
      OR: [
        { email: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
      ],
    }),
  };

  const [users, totalItems] = await prisma.$transaction([
    prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.user.count({
      where,
    }),
  ]);

  res.json({
    success: true,
    data: users,
    metadata: {
      totalItems,
      totalPages: Math.ceil(totalItems / pageSize),
      page,
      pageSize,
    },
  });
};

export const getUser = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
    where: {
      id: id as string,
    },
  });

  if (!user) {
    throw new NotFoundError("No user found.");
  }

  res.json({
    success: true,
    data: user,
  });
};
