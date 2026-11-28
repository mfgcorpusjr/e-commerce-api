import { Router } from "express";

import {
  getProducts,
  createProduct,
  getProduct,
  updateProduct,
  deleteProduct,
  updateProductImage,
} from "./product.controllers.js";
import { authenticate } from "../auth/auth.middlewares.js";
import { authorize } from "../../middlewares/authorization.middleware.js";

const productRoutes = Router();

productRoutes.get("/", getProducts);
productRoutes.post("/", authenticate, authorize(["ADMIN"]), createProduct);
productRoutes.get("/:id", getProduct);
productRoutes.patch("/:id", authenticate, authorize(["ADMIN"]), updateProduct);
productRoutes.delete("/:id", authenticate, authorize(["ADMIN"]), deleteProduct);
productRoutes.patch(
  "/:id/update-product-image",
  authenticate,
  authorize(["ADMIN"]),
  updateProductImage,
);

export default productRoutes;
