import jwt from "jsonwebtoken";
import errorHandler from "../utils/errorHandler.js";
export const verifyToken = (req, res, next) => {
  try {
    const token =
      req.cookies?.token ||
      (req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : null);

    if (!token) {
      return next(errorHandler(401, "Unauthorized:No token provided"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(errorHandler(401, "Unauthorized: Token expired"));
    }
    return next(errorHandler(401, "Unauthorized: Invalid token"));
  }
};
