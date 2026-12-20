import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import connectDB from "./src/configs/bd.js";
import userRoute from "./src/routes/userRoute.js";
import foodRoute from "./src/routes/foodRoute.js";
import orderRouter from "./src/routes/orderRoutes.js";

const app = express();
const port = process.env.PORT || 5001;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "https://hunger-food-1.onrender.com",
    credentials: true,
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use("/api/auth", userRoute);
app.use("/api/foods", foodRoute);
app.use("/api/orders", orderRouter);

// Error handler (must be registered BEFORE app.listen)
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  res.status(statusCode).json({
    success: false,
    message,
    statusCode,
  });
});

app.listen(port, async () => {
  console.log(`Server is running at http://localhost:${port}`);
  await connectDB();
});
