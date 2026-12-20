import mongoose from "mongoose";
import Food from "../models/Food.js";
import User from "../models/User.js";
import Order from "../models/Order.js";
import errorHandler from "../utils/errorHandler.js";

// ============================================================================
// 1. CREATE NEW ORDER (Customer)
// ============================================================================
export const createOrder = async (req, res, next) => {
  try {
    const {
      items,
      shippingAddress,
      paymentMethod = "COD",
      deliveryFee = 0,
      taxPrice = 0,
      paymentInfo = {},
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return next(
        errorHandler(400, "Order must contain at least one food item"),
      );
    }

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.street ||
      !shippingAddress.city
    ) {
      return next(
        errorHandler(
          400,
          "Full name, phone, street address, and city are required",
        ),
      );
    }

    const foodIds = items.map((item) => item.food);
    if (foodIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
      return next(errorHandler(400, "One or more food IDs are invalid"));
    }

    const dbFoods = await Food.find({ _id: { $in: foodIds } });
    const foodMap = new Map(dbFoods.map((f) => [f._id.toString(), f]));

    let calculatedItemsPrice = 0;
    const orderItems = [];

    for (const item of items) {
      const dbFood = foodMap.get(String(item.food));

      if (!dbFood) {
        return next(errorHandler(404, `Food item not found: ${item.food}`));
      }

      if (dbFood.isAvailable === false) {
        return next(
          errorHandler(400, `"${dbFood.name}" is currently unavailable`),
        );
      }

      const quantity = Math.max(1, parseInt(item.quantity, 10) || 1);
      const itemTotal = dbFood.price * quantity;
      calculatedItemsPrice += itemTotal;

      orderItems.push({
        food: dbFood._id,
        name: dbFood.name,
        image: dbFood.image?.url || dbFood.image || "",
        category: dbFood.category || "",
        price: dbFood.price,
        quantity,
      });
    }

    const parsedDeliveryFee = Math.max(0, Number(deliveryFee) || 0);
    const parsedTaxPrice = Math.max(0, Number(taxPrice) || 0);
    const totalPrice = Number(
      (calculatedItemsPrice + parsedDeliveryFee + parsedTaxPrice).toFixed(2),
    );

    // const isPaidOnline =
    //   (paymentMethod === "Card" || paymentMethod === "Online") &&
    //   Boolean(paymentInfo.transactionId);

    // Normalize paymentMethod before Order.create()
    const paymentMethodMap = {
      "Cash on Delivery": "COD",
      COD: "COD",
      Card: "Card",
      Online: "Online",
    };

    const normalizedPaymentMethod =
      paymentMethodMap[paymentMethod] || paymentMethod;

    const isPaidOnline =
      (normalizedPaymentMethod === "Card" ||
        normalizedPaymentMethod === "Online") &&
      Boolean(paymentInfo.transactionId);

    const newOrder = await Order.create({
      user: req.userId,
      items: orderItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        street: shippingAddress.street.trim(),
        city: shippingAddress.city.trim(),
        postalCode: shippingAddress.postalCode?.trim() || "",
        instructions: shippingAddress.instructions?.trim() || "",
      },

      itemsPrice: Number(calculatedItemsPrice.toFixed(2)),
      deliveryFee: parsedDeliveryFee,
      taxPrice: parsedTaxPrice,
      totalPrice,
      paymentMethod: normalizedPaymentMethod,

      paymentStatus: isPaidOnline ? "paid" : "pending",
      paymentInfo: isPaidOnline
        ? {
            transactionId: paymentInfo.transactionId,
            paidAt: new Date(),
          }
        : { transactionId: "", paidAt: null },
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: newOrder,
    });
  } catch (error) {
    console.error("Error in createOrder:", error.message);
    next(errorHandler(500, error.message || "Failed to create order"));
  }
};

// ============================================================================
// 2. GET LOGGED-IN USER'S ORDERS (Customer)
// ============================================================================
export const getMyOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { user: req.userId };
    if (status) query.orderStatus = status;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const [orders, totalOrders] = await Promise.all([
      Order.find(query)
        .populate("deliveryBoy", "name phone image")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Order.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: orders.length,
      totalOrders,
      totalPages: Math.ceil(totalOrders / limitNum),
      currentPage: pageNum,
      orders,
    });
  } catch (error) {
    console.error("Error in getMyOrders:", error.message);
    next(errorHandler(500, "Failed to fetch your orders"));
  }
};

// ============================================================================
// 3. GET SINGLE ORDER BY ID (Customer Owner, Assigned Delivery, or Admin)
// ============================================================================
export const getSingleOrder = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(errorHandler(400, "Invalid order ID"));
    }

    const order = await Order.findById(id)
      .populate("user", "name email phone image")
      .populate("deliveryBoy", "name email phone image")
      .populate("items.food", "name image category price isAvailable");

    if (!order) {
      return next(errorHandler(404, "Order not found"));
    }

    const requester = await User.findById(req.userId).select("role");
    const isAdmin = requester?.role === "admin";
    const isOwner = order.user?._id.toString() === req.userId.toString();
    const isAssignedDelivery =
      order.deliveryBoy?._id.toString() === req.userId.toString();

    if (!isAdmin && !isOwner && !isAssignedDelivery) {
      return next(
        errorHandler(403, "You are not authorized to view this order"),
      );
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Error in getSingleOrder:", error.message);
    next(errorHandler(500, "Failed to fetch order details"));
  }
};

// ============================================================================
// 4. GET ALL ORDERS (Admin — supports search, status, paymentStatus, pagination)
// ============================================================================
export const getAllOrders = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      paymentStatus,
      paymentMethod,
      search,
    } = req.query;

    const query = {};
    if (status) query.orderStatus = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (paymentMethod) query.paymentMethod = paymentMethod;

    if (search) {
      const trimmed = search.trim();
      query.$or = [
        { orderNumber: { $regex: trimmed, $options: "i" } },
        { "shippingAddress.fullName": { $regex: trimmed, $options: "i" } },
        { "shippingAddress.phone": { $regex: trimmed, $options: "i" } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const [orders, totalOrders] = await Promise.all([
      Order.find(query)
        .populate("user", "name email phone")
        .populate("deliveryBoy", "name phone")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Order.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: orders.length,
      totalOrders,
      totalPages: Math.ceil(totalOrders / limitNum),
      currentPage: pageNum,
      orders,
    });
  } catch (error) {
    console.error("Error in getAllOrders:", error.message);
    next(errorHandler(500, "Failed to fetch orders"));
  }
};

// ============================================================================
// 5. ASSIGN DELIVERY PARTNER TO ORDER (Admin)
// ============================================================================
export const assignDeliveryBoy = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { deliveryBoyId } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(deliveryBoyId)
    ) {
      return next(errorHandler(400, "Invalid order ID or delivery partner ID"));
    }

    const [order, deliveryPartner] = await Promise.all([
      Order.findById(id),
      User.findById(deliveryBoyId),
    ]);

    if (!order) {
      return next(errorHandler(404, "Order not found"));
    }

    if (!deliveryPartner || deliveryPartner.role !== "delivery") {
      return next(
        errorHandler(400, "Selected user is not a valid delivery partner"),
      );
    }

    if (deliveryPartner.status !== "active") {
      return next(
        errorHandler(400, "Selected delivery partner is not currently active"),
      );
    }

    if (
      order.orderStatus === "delivered" ||
      order.orderStatus === "cancelled"
    ) {
      return next(
        errorHandler(
          400,
          `Cannot assign delivery partner to a ${order.orderStatus} order`,
        ),
      );
    }

    order.deliveryBoy = deliveryPartner._id;
    if (order.orderStatus === "pending" || order.orderStatus === "confirmed") {
      order.orderStatus = "out_for_delivery";
    }

    await order.save();
    await order.populate("deliveryBoy", "name email phone image");

    res.status(200).json({
      success: true,
      message: `Order assigned to ${deliveryPartner.name}`,
      order,
    });
  } catch (error) {
    console.error("Error in assignDeliveryBoy:", error.message);
    next(errorHandler(500, "Failed to assign delivery partner"));
  }
};

// ============================================================================
// 6. UPDATE ORDER & PAYMENT STATUS (Admin or Assigned Delivery Partner)
// ============================================================================
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(errorHandler(400, "Invalid order ID"));
    }

    const order = await Order.findById(id);
    if (!order) {
      return next(errorHandler(404, "Order not found"));
    }

    const requester = await User.findById(req.userId).select("role");
    const isAdmin = requester?.role === "admin";
    const isAssignedDelivery =
      order.deliveryBoy &&
      order.deliveryBoy.toString() === req.userId.toString();

    if (!isAdmin && !isAssignedDelivery) {
      return next(
        errorHandler(403, "You are not authorized to update this order"),
      );
    }

    // Delivery partners can only update status to out_for_delivery or delivered
    const allowedDeliveryStatuses = ["out_for_delivery", "delivered"];
    if (
      !isAdmin &&
      orderStatus &&
      !allowedDeliveryStatuses.includes(orderStatus)
    ) {
      return next(
        errorHandler(
          403,
          "Delivery partners can only mark orders as out for delivery or delivered",
        ),
      );
    }

    if (orderStatus) {
      if (order.orderStatus === "delivered" && !isAdmin) {
        return next(errorHandler(400, "Delivered orders cannot be modified"));
      }

      order.orderStatus = orderStatus;

      if (orderStatus === "delivered") {
        order.deliveredAt = new Date();
        // Automatically mark COD orders as paid upon delivery
        if (
          order.paymentMethod === "COD" &&
          order.paymentStatus === "pending"
        ) {
          order.paymentStatus = "paid";
          order.paymentInfo.paidAt = new Date();
        }
      }
    }

    if (paymentStatus && isAdmin) {
      order.paymentStatus = paymentStatus;
      if (paymentStatus === "paid" && !order.paymentInfo.paidAt) {
        order.paymentInfo.paidAt = new Date();
      }
    }

    await order.save();
    await order.populate([
      { path: "user", select: "name email phone" },
      { path: "deliveryBoy", select: "name email phone image" },
    ]);

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    console.error("Error in updateOrderStatus:", error.message);
    next(errorHandler(500, error.message || "Failed to update order status"));
  }
};

// ============================================================================
// 7. GET ASSIGNED ORDERS (Delivery Partner)
// ============================================================================
export const getDeliveryOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { deliveryBoy: req.userId };
    if (status) query.orderStatus = status;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const [orders, totalOrders] = await Promise.all([
      Order.find(query)
        .populate("user", "name phone image")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Order.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: orders.length,
      totalOrders,
      totalPages: Math.ceil(totalOrders / limitNum),
      currentPage: pageNum,
      orders,
    });
  } catch (error) {
    console.error("Error in getDeliveryOrders:", error.message);
    next(errorHandler(500, "Failed to fetch assigned deliveries"));
  }
};

// ============================================================================
// 8. CANCEL ORDER (Customer Owner while pending/confirmed, or Admin)
// ============================================================================
export const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { cancellationReason = "" } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(errorHandler(400, "Invalid order ID"));
    }

    const order = await Order.findById(id);
    if (!order) {
      return next(errorHandler(404, "Order not found"));
    }

    const requester = await User.findById(req.userId).select("role");
    const isAdmin = requester?.role === "admin";
    const isOwner = order.user.toString() === req.userId.toString();

    if (!isAdmin && !isOwner) {
      return next(
        errorHandler(403, "You are not authorized to cancel this order"),
      );
    }

    if (
      order.orderStatus === "delivered" ||
      order.orderStatus === "cancelled"
    ) {
      return next(
        errorHandler(
          400,
          `Cannot cancel an order that is already ${order.orderStatus}`,
        ),
      );
    }

    // Customers can only cancel before the order goes out for delivery
    if (!isAdmin && !["pending", "confirmed"].includes(order.orderStatus)) {
      return next(
        errorHandler(
          400,
          "Order is already being prepared or out for delivery and cannot be cancelled",
        ),
      );
    }

    order.orderStatus = "cancelled";
    if (cancellationReason) {
      order.cancellationReason = cancellationReason.trim();
    }

    if (order.paymentStatus === "paid") {
      order.paymentStatus = "refunded";
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.error("Error in cancelOrder:", error.message);
    next(errorHandler(500, "Failed to cancel order"));
  }
};

// ============================================================================
// 9. DELETE ORDER (Admin)
// ============================================================================
export const deleteOrder = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(errorHandler(400, "Invalid order ID"));
    }

    const deletedOrder = await Order.findByIdAndDelete(id);
    if (!deletedOrder) {
      return next(errorHandler(404, "Order not found"));
    }

    res.status(200).json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteOrder:", error.message);
    next(errorHandler(500, "Failed to delete order"));
  }
};
