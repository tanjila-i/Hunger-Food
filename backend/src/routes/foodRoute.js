import express from "express";
import upload from "../middlewares/multer.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import {
  createFood,
  getAllFoods,
  getSingleFood,
  updateFood,
  toggleFoodAvailability,
  deleteFood,
} from "../controllers/foodController.js";
import { verifyRole } from "../middlewares/verifyRole.js";

const foodRoute = express.Router();

// Public routes
foodRoute.get("/", getAllFoods);
foodRoute.get("/:id", getSingleFood);

// Admin routes
foodRoute.post(
  "/",
  verifyToken,
  verifyRole("admin"),
  upload.single("image"),
  createFood,
);
foodRoute.put(
  "/:id",
  verifyToken,
  verifyRole("admin"),
  upload.single("image"),
  updateFood,
);
foodRoute.patch(
  "/:id/availability",
  verifyToken,
  verifyRole("admin"),
  toggleFoodAvailability,
);
foodRoute.delete("/:id", verifyToken, verifyRole("admin"), deleteFood);

export default foodRoute;
