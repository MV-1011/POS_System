import axios from 'axios';
import { Order, MenuItem, User, Customer, ApiResponse, DailySalesReport } from '../types';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  pinLogin: async (pin: string, restaurantId: string) => {
    const response = await api.post('/auth/pin-login', { pin, restaurantId });
    return response.data;
  },

  register: async (userData: {
    name: string;
    email: string;
    password: string;
    pin: string;
    role: string;
    restaurantId: string;
    permissions?: string[];
  }) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  clockIn: async () => {
    const response = await api.post('/auth/clock-in');
    return response.data;
  },

  clockOut: async () => {
    const response = await api.post('/auth/clock-out');
    return response.data;
  },

  // Email receipt
  emailReceipt: async (orderId: string, recipientEmail: string, pdfData: string) => {
    const response = await api.post('/receipts/email', {
      orderId,
      recipientEmail,
      pdfData
    });
    return response.data;
  },

  // Test email service
  testEmailService: async () => {
    const response = await api.get('/receipts/test-email');
    return response.data;
  }
};

export const menuApi = {
  getMenuItems: async (params?: {
    category?: string;
    isAvailable?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/menu', { params });
    return response.data;
  },

  getMenuItemById: async (id: string) => {
    const response = await api.get(`/menu/${id}`);
    return response.data;
  },

  createMenuItem: async (itemData: Partial<MenuItem>) => {
    const response = await api.post('/menu', itemData);
    return response.data;
  },

  updateMenuItem: async (id: string, itemData: Partial<MenuItem>) => {
    const response = await api.put(`/menu/${id}`, itemData);
    return response.data;
  },

  deleteMenuItem: async (id: string) => {
    const response = await api.delete(`/menu/${id}`);
    return response.data;
  },

  toggleAvailability: async (id: string) => {
    const response = await api.patch(`/menu/${id}/toggle-availability`);
    return response.data;
  },

  getCategories: async () => {
    const response = await api.get('/menu/categories');
    return response.data;
  },

  getPopularItems: async () => {
    const response = await api.get('/menu/popular');
    return response.data;
  }
};

export const orderApi = {
  createOrder: async (orderData: Partial<Order>) => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },

  getOrders: async (params?: {
    status?: string;
    date?: string;
    orderType?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/orders', { params });
    return response.data;
  },

  getOrderById: async (id: string) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  updateOrderStatus: async (id: string, status: string, cancelReason?: string) => {
    const response = await api.put(`/orders/${id}/status`, { status, cancelReason });
    return response.data;
  },

  processPayment: async (id: string, paymentData: {
    paymentMethod: string;
    amount: number;
    tip?: number;
    transactionId?: string;
    cardLastFour?: string;
    changeGiven?: number;
  }) => {
    const response = await api.post(`/orders/${id}/payment`, paymentData);
    return response.data;
  },

  deleteOrder: async (id: string, data?: { deleteReason?: string }) => {
    const response = await api.delete(`/orders/${id}`, { data });
    return response.data;
  },

  getDeletedOrders: async (params?: {
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/orders/deleted/list', { params });
    return response.data;
  },

  restoreOrder: async (id: string) => {
    const response = await api.post(`/orders/deleted/${id}/restore`);
    return response.data;
  }
};

export const reportApi = {
  getDailySales: async (date?: string): Promise<ApiResponse<DailySalesReport>> => {
    const response = await api.get('/reports/daily-sales', { params: { date } });
    return response.data;
  },

  getWeeklySales: async () => {
    const response = await api.get('/reports/weekly-sales');
    return response.data;
  },

  getMonthlySales: async (month?: number, year?: number) => {
    const response = await api.get('/reports/monthly-sales', { params: { month, year } });
    return response.data;
  },

  getYearlySales: async (year?: number) => {
    const response = await api.get('/reports/yearly-sales', { params: { year } });
    return response.data;
  },

  getDetailedReport: async (startDate?: string, endDate?: string, reportType?: string) => {
    const response = await api.get('/reports/detailed-report', { 
      params: { startDate, endDate, reportType } 
    });
    return response.data;
  },

  getTopItems: async (period?: string, limit?: number) => {
    const response = await api.get('/reports/top-items', { params: { period, limit } });
    return response.data;
  }
};

export const customerApi = {
  getCustomers: async () => {
    const response = await api.get('/customers');
    return response.data;
  }
};

export const restaurantApi = {
  getRestaurant: async (id: string) => {
    const response = await api.get(`/restaurants/${id}`);
    return response.data;
  }
};

export default api;