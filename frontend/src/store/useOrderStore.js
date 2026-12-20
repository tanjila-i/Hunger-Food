import { create } from "zustand";
import axios from "axios";

// Adjust baseURL to match your backend mount path (e.g., /api/orders)
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "https://hunger-food-au2j.onrender.com"}/api/orders`,
  withCredentials: true,
});

// Helper to keep orders list and selectedOrder in sync after updates
const syncUpdatedOrder = (state, updatedOrder, message = null) => ({
  orders: state.orders.map((order) =>
    order._id === updatedOrder._id ? updatedOrder : order,
  ),
  selectedOrder:
    state.selectedOrder?._id === updatedOrder._id
      ? updatedOrder
      : state.selectedOrder,
  isSubmitting: false,
  ...(message ? { message } : {}),
});

export const useOrderStore = create((set) => ({
  orders: [],
  selectedOrder: null,
  pagination: {
    count: 0,
    totalOrders: 0,
    totalPages: 1,
    currentPage: 1,
  },
  isLoading: false,
  isSubmitting: false, // Separate flag for mutations so lists don't flicker
  error: null,
  message: null,

  // Clear alerts/errors manually
  clearMessages: () => set({ error: null, message: null }),

  // Clear selected order (useful when closing a modal or leaving details page)
  clearSelectedOrder: () => set({ selectedOrder: null }),

  // 1. CREATE NEW ORDER (Customer)
  createOrder: async (orderPayload) => {
    set({ isSubmitting: true, error: null, message: null });
    try {
      const response = await api.post("/", orderPayload);
      const newOrder = response.data.order;

      set((state) => ({
        orders: [newOrder, ...state.orders],
        selectedOrder: newOrder,
        pagination: {
          ...state.pagination,
          count: state.pagination.count + 1,
          totalOrders: state.pagination.totalOrders + 1,
        },
        isSubmitting: false,
        message: response.data.message,
      }));

      return response.data;
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to place order";
      set({ error: errorMsg, isSubmitting: false });
      throw new Error(errorMsg);
    }
  },

  // 2. GET LOGGED-IN USER'S ORDERS (Customer — supports status, page, limit)
  getMyOrders: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get("/my-orders", { params });

      set({
        orders: response.data.orders,
        pagination: {
          count: response.data.count,
          totalOrders: response.data.totalOrders,
          totalPages: response.data.totalPages,
          currentPage: response.data.currentPage,
        },
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to fetch your orders";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },

  // 3. GET SINGLE ORDER BY ID (Customer Owner, Assigned Delivery, or Admin)
  getSingleOrder: async (id) => {
    set({ isLoading: true, error: null, selectedOrder: null });
    try {
      const response = await api.get(`/${id}`);

      set({
        selectedOrder: response.data.order,
        isLoading: false,
      });

      return response.data.order;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to fetch order details";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },

  // 4. GET ALL ORDERS (Admin — supports page, limit, status, paymentStatus, paymentMethod, search)
  getAllOrders: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get("/", { params });

      set({
        orders: response.data.orders,
        pagination: {
          count: response.data.count,
          totalOrders: response.data.totalOrders,
          totalPages: response.data.totalPages,
          currentPage: response.data.currentPage,
        },
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to fetch all orders";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },

  // 5. ASSIGN DELIVERY PARTNER TO ORDER (Admin)
  assignDeliveryBoy: async (id, deliveryBoyId) => {
    set({ isSubmitting: true, error: null, message: null });
    try {
      const response = await api.patch(`/${id}/assign-delivery`, {
        deliveryBoyId,
      });

      set((state) =>
        syncUpdatedOrder(state, response.data.order, response.data.message),
      );

      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to assign delivery partner";
      set({ error: errorMsg, isSubmitting: false });
      throw new Error(errorMsg);
    }
  },

  // 6. UPDATE ORDER & PAYMENT STATUS (Admin or Assigned Delivery Partner)
  updateOrderStatus: async (id, statusData) => {
    // statusData expects { orderStatus, paymentStatus }
    set({ isSubmitting: true, error: null, message: null });
    try {
      const response = await api.patch(`/${id}/status`, statusData);

      set((state) =>
        syncUpdatedOrder(state, response.data.order, response.data.message),
      );

      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to update order status";
      set({ error: errorMsg, isSubmitting: false });
      throw new Error(errorMsg);
    }
  },

  // 7. GET ASSIGNED ORDERS (Delivery Partner — supports status, page, limit)
  getDeliveryOrders: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get("/delivery/assigned", { params });

      set({
        orders: response.data.orders,
        pagination: {
          count: response.data.count,
          totalOrders: response.data.totalOrders,
          totalPages: response.data.totalPages,
          currentPage: response.data.currentPage,
        },
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to fetch assigned deliveries";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },

  // 8. CANCEL ORDER (Customer Owner or Admin)
  cancelOrder: async (id, cancellationReason = "") => {
    set({ isSubmitting: true, error: null, message: null });
    try {
      const response = await api.patch(`/${id}/cancel`, {
        cancellationReason,
      });

      set((state) =>
        syncUpdatedOrder(state, response.data.order, response.data.message),
      );

      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to cancel order";
      set({ error: errorMsg, isSubmitting: false });
      throw new Error(errorMsg);
    }
  },

  // 9. DELETE ORDER (Admin)
  deleteOrder: async (id) => {
    set({ isSubmitting: true, error: null, message: null });
    try {
      const response = await api.delete(`/${id}`);

      set((state) => ({
        orders: state.orders.filter((order) => order._id !== id),
        selectedOrder:
          state.selectedOrder?._id === id ? null : state.selectedOrder,
        pagination: {
          ...state.pagination,
          count: Math.max(0, state.pagination.count - 1),
          totalOrders: Math.max(0, state.pagination.totalOrders - 1),
        },
        isSubmitting: false,
        message: response.data.message,
      }));

      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to delete order";
      set({ error: errorMsg, isSubmitting: false });
      throw new Error(errorMsg);
    }
  },
}));
