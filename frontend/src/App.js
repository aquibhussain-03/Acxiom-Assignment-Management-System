import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Landing & Auth
import LandingPage from './pages/LandingPage';
import UnifiedLogin from './pages/auth/UnifiedLogin';
import UserLogin from './pages/auth/UserLogin';
import VendorLogin from './pages/auth/VendorLogin';
import AdminLogin from './pages/auth/AdminLogin';
import UserSignup from './pages/auth/UserSignup';
import VendorSignup from './pages/auth/VendorSignup';
import AdminSignup from './pages/auth/AdminSignup';

// Vendor Pages
import VendorDashboard from './pages/vendor/VendorDashboard';
import AddProduct from './pages/vendor/AddProduct';
import YourProducts from './pages/vendor/YourProducts';
import VendorOrders from './pages/vendor/VendorOrders';
import ProductStatus from './pages/vendor/ProductStatus';

// User Pages
import UserDashboard from './pages/user/UserDashboard';
import BrowseVendors from './pages/user/BrowseVendors';
import VendorProducts from './pages/user/VendorProducts';
import ShoppingCart from './pages/user/ShoppingCart';
import Checkout from './pages/user/Checkout';
import OrderStatus from './pages/user/OrderStatus';
import GuestList from './pages/user/GuestList';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageVendors from './pages/admin/ManageVendors';
import ManageMemberships from './pages/admin/ManageMemberships';
import AddMembership from './pages/admin/AddMembership';
import UpdateMembership from './pages/admin/UpdateMembership';
import ProductApproval from './pages/admin/ProductApproval';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />

            {/* Auth Routes */}
            <Route path="/login" element={<UnifiedLogin />} />
            <Route path="/user/login" element={<UserLogin />} />
            <Route path="/user/signup" element={<UserSignup />} />
            <Route path="/vendor/login" element={<VendorLogin />} />
            <Route path="/vendor/signup" element={<VendorSignup />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/signup" element={<AdminSignup />} />

            {/* Vendor Protected Routes */}
            <Route
              path="/vendor/dashboard"
              element={
                <ProtectedRoute role="vendor">
                  <VendorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vendor/products"
              element={
                <ProtectedRoute role="vendor">
                  <YourProducts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vendor/add-product"
              element={
                <ProtectedRoute role="vendor">
                  <AddProduct />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vendor/orders"
              element={
                <ProtectedRoute role="vendor">
                  <VendorOrders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vendor/product-status"
              element={
                <ProtectedRoute role="vendor">
                  <ProductStatus />
                </ProtectedRoute>
              }
            />

            {/* User Protected Routes */}
            <Route
              path="/user/dashboard"
              element={
                <ProtectedRoute role="user">
                  <UserDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/vendors"
              element={
                <ProtectedRoute role="user">
                  <BrowseVendors />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/vendor-products/:vendorId"
              element={
                <ProtectedRoute role="user">
                  <VendorProducts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/cart"
              element={
                <ProtectedRoute role="user">
                  <ShoppingCart />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/checkout"
              element={
                <ProtectedRoute role="user">
                  <Checkout />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/orders"
              element={
                <ProtectedRoute role="user">
                  <OrderStatus />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/guest-list"
              element={
                <ProtectedRoute role="user">
                  <GuestList />
                </ProtectedRoute>
              }
            />

            {/* Admin Protected Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute role="admin">
                  <ManageUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/vendors"
              element={
                <ProtectedRoute role="admin">
                  <ManageVendors />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/memberships"
              element={
                <ProtectedRoute role="admin">
                  <ManageMemberships />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/add-membership"
              element={
                <ProtectedRoute role="admin">
                  <AddMembership />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/update-membership"
              element={
                <ProtectedRoute role="admin">
                  <UpdateMembership />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/product-approval"
              element={
                <ProtectedRoute role="admin">
                  <ProductApproval />
                </ProtectedRoute>
              }
            />

            {/* 404 Route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;