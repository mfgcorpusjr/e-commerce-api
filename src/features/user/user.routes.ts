import { Router } from "express";

import { getUsers } from "./user.controllers.js";
import { authenticate } from "../auth/auth.middlewares.js";
import { authorize } from "../../middlewares/authorization.middleware.js";

const userRoutes = Router();

userRoutes.use(authenticate);
userRoutes.use(authorize(["ADMIN"]));

userRoutes.get("/", getUsers);

export default userRoutes;
