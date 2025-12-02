import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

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
  (error) => Promise.reject(error)
);

// Auth Service
export const authService = {
  login: async (email, password) => {
    const response = await api.post('/api/auth/login', { email, password });
    return response.data;
  },
  register: async (userData) => {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
  },
  getProfile: async () => {
    const response = await api.get('/api/auth/me');
    return response.data;
  },
};

// Customer Service
export const customerService = {
  getVendors: async (pincode) => {
    const params = pincode ? { pincode } : {};
    const response = await api.get('/api/customer/vendors', { params });
    return response.data;
  },
  getProducts: async (vendorId) => {
    const response = await api.get('/api/customer/products', { params: { vendorId } });
    return response.data;
  },
  createSubscription: async (data) => {
    const response = await api.post('/api/customer/subscriptions', data);
    return response.data;
  },
  getSubscriptions: async () => {
    const response = await api.get('/api/customer/subscriptions');
    return response.data;
  },
  updateSubscription: async (id, data) => {
    const response = await api.patch(`/api/customer/subscriptions/${id}`, data);
    return response.data;
  },
  createOrder: async (data) => {
    const response = await api.post('/api/customer/orders', data);
    return response.data;
  },
  getOrders: async () => {
    const response = await api.get('/api/customer/orders');
    return response.data;
  },
  getAnalytics: async () => {
    const response = await api.get('/api/customer/analytics/summary');
    return response.data;
  },
  addAddress: async (data) => {
    const response = await api.post('/api/customer/addresses', data);
    return response.data;
  },
};

// Vendor Service
export const vendorService = {
  getDashboard: async () => {
    const response = await api.get('/api/vendor/dashboard');
    return response.data;
  },
  createProduct: async (data) => {
    const response = await api.post('/api/vendor/products', data);
    return response.data;
  },
  getProducts: async () => {
    const response = await api.get('/api/vendor/products');
    return response.data;
  },
  updateProduct: async (id, data) => {
    const response = await api.patch(`/api/vendor/products/${id}`, data);
    return response.data;
  },
  deleteProduct: async (id) => {
    const response = await api.delete(`/api/vendor/products/${id}`);
    return response.data;
  },
  getOrders: async (status) => {
    const params = status ? { status } : {};
    const response = await api.get('/api/vendor/orders', { params });
    return response.data;
  },
  updateOrder: async (id, data) => {
    const response = await api.patch(`/api/vendor/orders/${id}`, data);
    return response.data;
  },
  getAnalytics: async () => {
    const response = await api.get('/api/vendor/analytics');
    return response.data;
  },
};

// Admin Service
export const adminService = {
  getDashboard: async () => {
    const response = await api.get('/api/admin/dashboard');
    return response.data;
  },
  getVendors: async (status) => {
    const params = status ? { status } : {};
    const response = await api.get('/api/admin/vendors', { params });
    return response.data;
  },
  updateVendorStatus: async (id, status) => {
    const response = await api.patch(`/api/admin/vendors/${id}`, { status });
    return response.data;
  },
  getCustomers: async () => {
    const response = await api.get('/api/admin/customers');
    return response.data;
  },
  getOrders: async (status) => {
    const params = status ? { status } : {};
    const response = await api.get('/api/admin/orders', { params });
    return response.data;
  },
  createOffer: async (data) => {
    const response = await api.post('/api/admin/offers', data);
    return response.data;
  },
  getOffers: async () => {
    const response = await api.get('/api/admin/offers');
    return response.data;
  },
  updateOffer: async (id, data) => {
    const response = await api.patch(`/api/admin/offers/${id}`, data);
    return response.data;
  },
  deleteOffer: async (id) => {
    const response = await api.delete(`/api/admin/offers/${id}`);
    return response.data;
  },
  getDeliveryAgents: async (status) => {
    const params = status ? { status } : {};
    const response = await api.get('/api/admin/delivery-agents', { params });
    return response.data;
  },
  updateAgentStatus: async (id, status) => {
    const response = await api.patch(`/api/admin/delivery-agents/${id}`, { status });
    return response.data;
  },
};

// Delivery Service
export const deliveryService = {
  getProfile: async () => {
    const response = await api.get('/api/delivery/profile');
    return response.data;
  },
  createProfile: async (data) => {
    const response = await api.post('/api/delivery/profile', data);
    return response.data;
  },
  getAssignedOrders: async () => {
    const response = await api.get('/api/delivery/orders/assigned');
    return response.data;
  },
  updateOrderStatus: async (id, data) => {
    const response = await api.patch(`/api/delivery/orders/${id}/status`, data);
    return response.data;
  },
  getEarnings: async () => {
    const response = await api.get('/api/delivery/earnings');
    return response.data;
  },
  getHistory: async () => {
    const response = await api.get('/api/delivery/history');
    return response.data;
  },
};

export default api;