import jwt from "jsonwebtoken";

import type { JWTPayload } from "../features/auth/auth.types.js";

export const signToken = (payload: JWTPayload) => {
  return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: "1d" });
};

export const verifyToken = (token: string): JWTPayload => {
  return jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
};
