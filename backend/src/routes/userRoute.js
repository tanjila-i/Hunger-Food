import express from "express";
import {
  checkAuth,
  getAllUsers,
  getMyProfile,
  getSingleUser,
  login,
  logout,
  register,
  updateMyProfile,
  verifyEmail,
} from "../controllers/userController.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { verifyRole } from "../middlewares/verifyRole.js";
import upload from "../middlewares/multer.js";

const userRoute = express.Router();

// Public auth routes
userRoute.post("/register", register);
userRoute.post("/verify-email", verifyEmail);
userRoute.post("/login", login);

// Authenticated user routes
userRoute.get("/check-auth", verifyToken, checkAuth);
userRoute.post("/logout", logout);
userRoute.get("/profile", verifyToken, getMyProfile);
userRoute.put("/profile", verifyToken, upload.single("image"), updateMyProfile);

// Admin-only routes
userRoute.get("/", verifyToken, verifyRole("admin"), getAllUsers);
userRoute.get("/:id", verifyToken, verifyRole("admin"), getSingleUser);

export default userRoute;
