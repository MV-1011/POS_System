export interface User {
  id: string;
  name: string;
  email?: string;
  role: 'admin' | 'manager' | 'server' | 'chef' | 'cashier';
  permissions: string[];
  restaurantId: string;
  activeStatus?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  phone: string;
  email?: string;
  settings: {
    taxRate: number;
    currency: string;
    hours: Record<string, { open: string; close: string }>;
  };
}

export interface MenuItem {
  _id: string;
  name: string;
  description?: string;
  category: 'appetizer' | 'entree' | 'dessert' | 'beverage' | 'side' | 'special' | 'combo';
  price: number;
  cost?: number;
  image?: string;
  ingredients?: string[];
  allergens?: string[];
  preparationTime?: number;
  modifiers?: Modifier[];
  isAvailable: boolean;
  isPopular?: boolean;
  spicyLevel?: number;
  tags?: string[];
}

export interface Modifier {
  name: string;
  price: number;
  modifierType: 'add' | 'remove' | 'substitute';
  category?: string;
  isAvailable: boolean;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
  modifiers?: { name: string; price: number }[];
  specialInstructions?: string;
  status?: 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';
}

export interface Payment {
  method: 'cash' | 'credit' | 'debit' | 'gift_card' | 'mobile_payment';
  amount: number;
  transactionId?: string;
  cardLastFour?: string;
  changeGiven?: number;
  tip: number;
  processedAt?: Date;
}

export interface Order {
  _id?: string;
  orderNumber?: string;
  userId: string;
  customerId?: string;
  tableNumber?: string;
  orderType: 'dine_in' | 'takeout' | 'delivery' | 'pickup';
  items: OrderItem[];
  status: 'open' | 'kitchen' | 'ready' | 'served' | 'paid' | 'cancelled' | 'refunded';
  subtotal: number;
  tax: number;
  discount: number;
  discountType?: 'percentage' | 'fixed' | 'coupon';
  discountReason?: string;
  totalAmount: number;
  payment?: Payment;
  notes?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  customerAddress?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
  };
  employeeName?: string;
  employeeId?: string;
  paymentProcessedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Customer {
  _id: string;
  name: string;
  email?: string;
  phone: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  loyaltyPoints: number;
  loyaltyTier: 'bronze' | 'silver' | 'gold' | 'platinum';
  totalSpent: number;
  orderCount: number;
  lastVisit?: Date;
}

export interface DailySalesReport {
  date: string;
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  salesByHour: Array<{
    hour: number;
    orders: number;
    sales: number;
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Array<{ msg: string; param: string }>;
}