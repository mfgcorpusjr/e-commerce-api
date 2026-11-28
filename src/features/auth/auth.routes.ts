import { Router } from "express";

import {
  signUp,
  signIn,
  signOut,
  me,
  update,
  updatePassword,
} from "./auth.controllers.js";
import { authenticate } from "./auth.middlewares.js";

const authRoutes = Router();

authRoutes.post("/sign-up", signUp);
authRoutes.post("/sign-in", signIn);
authRoutes.post("/sign-out", authenticate, signOut);
authRoutes.get("/me", authenticate, me);
authRoutes.patch("/update", authenticate, update);
authRoutes.patch("/update-password", authenticate, updatePassword);

export default authRoutes;
