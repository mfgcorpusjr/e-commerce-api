import { Router } from "express";

import { signUp, signIn, signOut } from "./auth.controllers.js";

const authRoutes = Router();

authRoutes.post("/sign-up", signUp);
authRoutes.post("/sign-in", signIn);
authRoutes.post("/sign-out", signOut);

export default authRoutes;
