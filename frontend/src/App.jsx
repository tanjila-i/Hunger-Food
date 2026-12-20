import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";

import PublicSidebar from "./components/PublicSidebar";
import PrivateSidebar from "./components/PrivateSidebar";
import Footer from "./components/Footer";

// Public Pages
import Home from "./pages/public/Home";
import OursAllTypsFood from "./pages/public/OursAllTypsFood";
import Fastfood from "./pages/public/Fastfood";
import SoupPage from "./pages/public/SoupPage";
import CoffeePage from "./pages/public/CoffeePage";
import SoftDrink from "./pages/public/SoftDrink";
import Register from "./pages/public/Register";
import Login from "./pages/public/Login";
import VerifyEmail from "./pages/public/VerifyEmail";

// Private Pages
import Overviews from "./pages/private/AdminDashboard/Overviews";
import AllPostFood from "./pages/private/AdminDashboard/AllPostFood";
import PostFood from "./pages/private/AdminDashboard/PostFood";
import AllUser from "./pages/private/AdminDashboard/AllUser";
import AllOrders from "./pages/private/AdminDashboard/AllOrders";
import Profile from "./pages/public/Profile";
import FoodInfo from "./pages/public/FoodInfo";
import Checkout from "./pages/public/Checkout";
import MyOrders from "./pages/public/MyOrders";
import OrderDetails from "./pages/public/OrderDetails";
import DeliveryDashboard from "./pages/private/DelivaryManDashboard/DeliveryDashboard";
import ActiveDeliveries from "./pages/private/DelivaryManDashboard/ActiveDeliveries";
import CompletedOrders from "./pages/private/DelivaryManDashboard/CompletedOrders";

const App = () => {
  const MainLayout = () => {
    return (
      <div className="flex min-h-screen flex-col bg-snow-white md:flex-row">
        <PublicSidebar />
        <div className="flex flex-1 flex-col overflow-x-hidden">
          <main className="flex-1">
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>
    );
  };

  const DashboardLayout = () => {
    return (
      <div className="flex min-h-screen flex-col bg-snow-white md:flex-row">
        <PrivateSidebar />
        <main className="flex-1 overflow-x-hidden p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    );
  };

  return (
    <BrowserRouter>
      <Toaster position="top-center" />
      <Routes>
        {/* Public Routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/all-food" element={<OursAllTypsFood />} />
          <Route path="/fast-food" element={<Fastfood />} />
          <Route path="/soup" element={<SoupPage />} />
          <Route path="/coffee" element={<CoffeePage />} />
          <Route path="/soft-drink" element={<SoftDrink />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/food-info/:id" element={<FoodInfo />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
        </Route>

        {/* Private Dashboard Routes */}
        <Route element={<DashboardLayout />}>
          {/* Redirect /admin to /admin/overview */}
          <Route
            path="/admin"
            element={<Navigate to="/admin/overview" replace />}
          />
          <Route path="/admin/overview" element={<Overviews />} />
          <Route path="/admin/post-food" element={<PostFood />} />
          <Route path="/admin/all-posts" element={<AllPostFood />} />
          <Route path="/admin/all-users" element={<AllUser />} />
          <Route path="/admin/all-orders" element={<AllOrders />} />

          {/* Delivery Route */}
          <Route path="/delivery" element={<DeliveryDashboard />} />
          <Route path="/delivery/active" element={<ActiveDeliveries />} />
          <Route path="/delivery/history" element={<CompletedOrders />} />
        </Route>

        {/* Auth Routes */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
