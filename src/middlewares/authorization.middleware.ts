import type { Response, NextFunction } from "express";

import type { AuthenticatedRequest } from "../features/auth/auth.types.js";
import { prisma } from "../lib/prisma.js";
import { Role } from "../generated/prisma/enums.js";
import { ForbiddenError } from "../utils/error.js";

export const authorize = async (roles: Role[]) => {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    const user = await prisma.user.findUnique({
      where: {
        id: req.user!.id,
      },
    });

    if (!roles.includes(user!.role)) {
      next(
        new ForbiddenError(
          "You don't have permission to access this resource.",
        ),
      );
    }

    next();
  };
};
