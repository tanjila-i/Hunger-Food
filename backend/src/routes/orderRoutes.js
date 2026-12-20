import express from "express";
import {
  createOrder,
  getMyOrders,
  getSingleOrder,
  getAllOrders,
  assignDeliveryBoy,
  updateOrderStatus,
  getDeliveryOrders,
  cancelOrder,
  deleteOrder,
} from "../controllers/orderController.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { verifyRole } from "../middlewares/verifyRole.js";

const orderRouter = express.Router();

// All order routes require authentication
orderRouter.use(verifyToken);

// ============================================================================
// STATIC ROUTES (Must be defined BEFORE dynamic /:id routes)
// ============================================================================

// Customer: Place a new order
orderRouter.post("/", verifyRole("user"), createOrder);

// Customer: Get logged-in customer's own orders
orderRouter.get("/my-orders", verifyRole("user"), getMyOrders);

// Delivery Partner: Get orders assigned to the logged-in delivery partner
orderRouter.get("/delivery/assigned", verifyRole("delivery"), getDeliveryOrders);

// Admin: Get all orders (supports search, status, paymentStatus, pagination)
orderRouter.get("/", verifyRole("admin"), getAllOrders);

// ============================================================================
// DYNAMIC /:id ROUTES
// ============================================================================

// Customer (Owner), Assigned Delivery Partner, or Admin: View single order
orderRouter.get(
  "/:id",
  verifyRole("user", "delivery", "admin"),
  getSingleOrder
);

// Admin: Assign a delivery partner to an order
orderRouter.patch(
  "/:id/assign-delivery",
  verifyRole("admin"),
  assignDeliveryBoy
);

// Admin or Assigned Delivery Partner: Update order / payment status
orderRouter.patch(
  "/:id/status",
  verifyRole("admin", "delivery"),
  updateOrderStatus
);

// Customer (Owner) or Admin: Cancel an order
orderRouter.patch(
  "/:id/cancel",
  verifyRole("user", "admin"),
  cancelOrder
);

// Admin: Permanently delete an order
orderRouter.delete("/:id", verifyRole("admin"), deleteOrder);

export default orderRouter;
