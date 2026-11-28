import { Router } from "express";

import {
  getProducts,
  createProduct,
  getProduct,
  updateProduct,
  deleteProduct,
  updateProductImage,
  createProductReview,
  deleteProductReview,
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
productRoutes.post("/:id/reviews", authenticate, createProductReview);
productRoutes.delete("/:id/reviews", authenticate, deleteProductReview);

export default productRoutes;
