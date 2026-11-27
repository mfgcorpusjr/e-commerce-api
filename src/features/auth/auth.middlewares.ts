import type { Response, NextFunction } from "express";

import type { AuthenticatedRequest } from "./auth.types.js";
import { verifyToken } from "../../lib/jwt.js";
import { UnauthorizedError } from "../../utils/error.js";

export const authenticate = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const { token } = req.cookies;

  if (!token) {
    next(new UnauthorizedError("Access token is required."));
  }

  try {
    const { id } = verifyToken(token);

    req.user = {
      id,
    };

    next();
  } catch (error) {
    next(new UnauthorizedError("Invalid or expired access token."));
  }
};
