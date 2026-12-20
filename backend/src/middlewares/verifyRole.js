import User from "../models/User.js";
import errorHandler from "../utils/errorHandler.js";

export const verifyRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      if (!req.userId) {
        return next(errorHandler(401, "Unauthorized: No user ID provided"));
      }

      const user = await User.findById(req.userId).select("role status");

      if (!user) {
        return next(errorHandler(404, "User not found"));
      }

      if (user.status && user.status !== "active") {
        return next(errorHandler(403, "Forbidden: Account is not active"));
      }

      if (!allowedRoles.includes(user.role)) {
        return next(errorHandler(403, "Forbidden: Access denied"));
      }

      req.userRole = user.role;
      next();
    } catch (error) {
      next(errorHandler(500, "Failed to verify user role"));
    }
  };
};
