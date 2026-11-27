import jwt from "jsonwebtoken";

import type { JWTPayload } from "../features/auth/auth.types.js";

export const signToken = (payload: JWTPayload) => {
  return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: "1d" });
};
