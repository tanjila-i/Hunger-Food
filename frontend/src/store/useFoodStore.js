import { create } from "zustand";
import axios from "axios";

// Adjust baseURL to match your backend mount path (e.g., /api/foods)
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "https://hunger-food-au2j.onrender.com"}/api/foods`,
  withCredentials: true,
});

export const useFoodStore = create((set, get) => ({
  foods: [],
  selectedFood: null,
  pagination: {
    count: 0,
    totalFoods: 0,
    totalPages: 1,
    currentPage: 1,
  },
  isLoading: false,
  isSubmitting: false, // Separate flag for create/update/delete so lists don't flicker
  error: null,
  message: null,

  // Clear alerts/errors manually if needed
  clearMessages: () => set({ error: null, message: null }),

  // 1. GET ALL FOODS (Public — supports category, isAvailable, search, sort, page, limit)
  getAllFoods: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get("/", { params });
      set({
        foods: response.data.foods,
        pagination: {
          count: response.data.count,
          totalFoods: response.data.totalFoods,
          totalPages: response.data.totalPages,
          currentPage: response.data.currentPage,
        },
        isLoading: false,
      });
      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to fetch food items";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },

  // 2. GET SINGLE FOOD BY ID (Public)
  getSingleFood: async (id) => {
    set({ isLoading: true, error: null, selectedFood: null });
    try {
      const response = await api.get(`/${id}`);
      set({
        selectedFood: response.data.food,
        isLoading: false,
      });
      return response.data.food;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to fetch food details";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },

  // 3. CREATE FOOD (Admin — expects FormData with 'image' file)

  createFood: async (foodFormData) => {
    set({ isSubmitting: true, error: null, message: null });
    try {
      const response = await api.post("/", foodFormData);
      const newFood = response.data.food;

      set((state) => ({
        foods: [newFood, ...state.foods],
        pagination: {
          ...state.pagination,
          count: state.pagination.count + 1,
          totalFoods: state.pagination.totalFoods + 1,
        },
        isSubmitting: false,
        message: response.data.message,
      }));
      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to create food item";
      set({ error: errorMsg, isSubmitting: false });
      throw new Error(errorMsg);
    }
  },

  // 4. UPDATE FOOD (Admin — accepts FormData or plain JSON object)
  updateFood: async (id, foodData) => {
    set({ isSubmitting: true, error: null, message: null });
    try {
      const response = await api.put(`/${id}`, foodData);
      const updatedFood = response.data.food;

      set((state) => ({
        foods: state.foods.map((item) =>
          item._id === id ? updatedFood : item,
        ),
        selectedFood:
          state.selectedFood?._id === id ? updatedFood : state.selectedFood,
        isSubmitting: false,
        message: response.data.message,
      }));
      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to update food item";
      set({ error: errorMsg, isSubmitting: false });
      throw new Error(errorMsg);
    }
  },

  // 5. TOGGLE FOOD AVAILABILITY (Admin — quick stock switch)
  toggleFoodAvailability: async (id) => {
    set({ isSubmitting: true, error: null, message: null });
    try {
      const response = await api.patch(`/${id}/availability`);
      const updatedFood = response.data.food;

      set((state) => ({
        foods: state.foods.map((item) =>
          item._id === id ? updatedFood : item,
        ),
        selectedFood:
          state.selectedFood?._id === id ? updatedFood : state.selectedFood,
        isSubmitting: false,
        message: response.data.message,
      }));
      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to update availability";
      set({ error: errorMsg, isSubmitting: false });
      throw new Error(errorMsg);
    }
  },

  // 6. DELETE FOOD (Admin)
  deleteFood: async (id) => {
    set({ isSubmitting: true, error: null, message: null });
    try {
      const response = await api.delete(`/${id}`);

      set((state) => ({
        foods: state.foods.filter((item) => item._id !== id),
        selectedFood:
          state.selectedFood?._id === id ? null : state.selectedFood,
        pagination: {
          ...state.pagination,
          count: Math.max(0, state.pagination.count - 1),
          totalFoods: Math.max(0, state.pagination.totalFoods - 1),
        },
        isSubmitting: false,
        message: response.data.message,
      }));
      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to delete food item";
      set({ error: errorMsg, isSubmitting: false });
      throw new Error(errorMsg);
    }
  },
}));
