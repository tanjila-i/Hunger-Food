import { create } from "zustand";
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "https://hunger-food-au2j.onrender.com/api/auth";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Required so the HTTP-only cookie is saved
});

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  message: null,

  clearError: () => set({ error: null }),

  register: async ({ name, email, password, role }) => {
    set({ isLoading: true, error: null, message: null });
    try {
      const response = await api.post("/register", {
        name,
        email,
        password,
        role,
      });

      set({
        user: response.data.user,
        token: response.data.token,
        isAuthenticated: true,
        isLoading: false,
        message: response.data.message,
      });

      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        "Failed to register. Please try again.";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },

  login: async ({ email, password }) => {
    set({ isLoading: true, error: null, message: null });
    try {
      const response = await api.post("/login", {
        email,
        password,
      });

      set({
        user: response.data.user,
        token: response.data.token,
        isAuthenticated: true,
        isLoading: false,
        message: response.data.message,
      });

      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to login. Please try again.";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },

  verifyEmail: async (code) => {
    set({ isLoading: true, error: null, message: null });
    try {
      const response = await api.post("/verify-email", { code });

      set({
        user: response.data.user,
        isAuthenticated: true,
        isLoading: false,
        message: response.data.message,
      });

      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        "Invalid or expired verification code.";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },
  // CHECK AUTH
  checkAuth: async () => {
    set({ isCheckingAuth: true, error: null });
    try {
      const response = await axios.get(`${API_URL}/check-auth`);
      set({
        user: response.data.user,
        isAuthenticated: true,
        isCheckingAuth: false,
      });
    } catch (error) {
      set({
        user: null,
        isAuthenticated: false,
        isCheckingAuth: false,
        // Don't set a global UI error for 401/403 on initial page load
        error: null,
      });
    }
  },

  // LOGOUT
  logout: async () => {
    set({ isLoading: true, error: null });
    try {
      await axios.post(`${API_URL}/logout`);
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to logout",
        isLoading: false,
      });
      throw error;
    }
  },

  getMyProfile: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get("/profile");
      set({
        user: response.data.user,
        isLoading: false,
      });
      return response.data.user;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to fetch profile";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },
  updateMyProfile: async (profileData) => {
    set({ isLoading: true, error: null, message: null });
    try {
      // Build FormData so Multer can parse both text fields and the image file
      const formData = new FormData();
      if (profileData.name !== undefined)
        formData.append("name", profileData.name);
      if (profileData.phone !== undefined)
        formData.append("phone", profileData.phone);
      if (profileData.address !== undefined)
        formData.append("address", profileData.address);
      if (profileData.image) formData.append("image", profileData.image); // Must match upload.single("image")

      const response = await api.put("/profile", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      set({
        user: response.data.user,
        isLoading: false,
        message: response.data.message,
      });
      return response.data;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to update profile";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },

  getAllUsers: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get("/", { params });
      set({
        users: response.data.users,
        pagination: {
          totalUsers: response.data.totalUsers,
          totalPages: response.data.totalPages,
          currentPage: response.data.currentPage,
        },
        isLoading: false,
      });
      return response.data;
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to fetch users";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },
  getSingleUser: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/${id}`);
      set({
        selectedUser: response.data.user,
        isLoading: false,
      });
      return response.data.user;
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to fetch user";
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },
}));
