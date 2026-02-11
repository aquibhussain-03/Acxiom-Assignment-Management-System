import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  // User
  registerUser: (data) => api.post('/auth/user/register', data),
  loginUser: (data) => api.post('/auth/user/login', data),

  // Vendor
  registerVendor: (data) => api.post('/auth/vendor/register', data),
  loginVendor: (data) => api.post('/auth/vendor/login', data),

  // Admin
  registerAdmin: (data) => api.post('/auth/admin/register', data),
  loginAdmin: (data) => api.post('/auth/admin/login', data),

  // Get current user
  getMe: () => api.get('/auth/me'),
};

// Vendor API
export const vendorAPI = {
  // Products
  addProduct: (data) => api.post('/vendor/products', data),
  getProducts: () => api.get('/vendor/products'),
  updateProduct: (id, data) => api.put(`/vendor/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/vendor/products/${id}`),

  // Orders
  getOrders: () => api.get('/vendor/orders'),
  updateOrderStatus: (id, data) => api.put(`/vendor/orders/${id}/status`, data),

  // Stats
  getStats: () => api.get('/vendor/stats'),
};

// User API
export const userAPI = {
  // Vendors
  getVendorsByCategory: (category) => api.get('/user/vendors', { params: { category } }),
  getVendorProducts: (vendorId) => api.get(`/user/vendors/${vendorId}/products`),

  // Cart
  getCart: () => api.get('/user/cart'),
  addToCart: (data) => api.post('/user/cart', data),
  updateCartItem: (itemId, data) => api.put('/user/cart', data),
  removeFromCart: (productId) => api.delete(`/user/cart/${productId}`),

  // Orders
  checkout: (data) => api.post('/user/checkout', data),
  getUserOrders: () => api.get('/user/orders'),
  getOrderById: (id) => api.get(`/user/orders/${id}`),

  // Guest List
  addGuest: (data) => api.post('/user/guests', data),
  getUserGuests: () => api.get('/user/guests'),
  deleteGuest: (id) => api.delete(`/user/guests/${id}`),
};

// Admin API
export const adminAPI = {
  // Users
  getAllUsers: () => api.get('/admin/users'),
  addUser: (data) => api.post('/admin/users', data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),

  // Vendors
  getAllVendors: () => api.get('/admin/vendors'),
  addVendor: (data) => api.post('/admin/vendors', data),
  updateVendor: (id, data) => api.put(`/admin/vendors/${id}`, data),
  deleteVendor: (id) => api.delete(`/admin/vendors/${id}`),

  // Memberships
  getMemberships: () => api.get('/admin/memberships'),
  addVendorMembership: (data) => api.post('/admin/memberships', data),
  updateVendorMembership: (id, data) => api.put(`/admin/memberships/${id}`, data),

  // Products
  getAllProducts: () => api.get('/admin/products'),
  getPendingProducts: () => api.get('/admin/products/pending'),
  approveProduct: (id) => api.put(`/admin/products/${id}/approve`),
  rejectProduct: (id, data) => api.put(`/admin/products/${id}/reject`, data),

  // Stats
  getStats: () => api.get('/admin/stats'),
};

export default api;