import type { Request } from "express";

import { verifyToken } from "../../lib/jwt.js";

export const isOwner = (req: Request, entity: { userId: string }) => {
  const { token } = req.cookies;

  if (!token) {
    return false;
  }

  try {
    const { id } = verifyToken(token);
    return entity.userId === id;
  } catch (error) {
    return false;
  }
};
