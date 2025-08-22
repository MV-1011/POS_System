import { useState, useCallback } from 'react';
import { OrderItem, MenuItem } from '../types';

export interface OrderState {
  items: OrderItem[];
  subtotal: number;
  tax: number;
  discount: number;
  totalAmount: number;
  tableNumber?: string;
  orderType: 'dine_in' | 'takeout' | 'delivery' | 'pickup';
  notes?: string;
  customerInfo?: {
    name?: string;
    phone?: string;
    email?: string;
  };
}

const TAX_RATE = 0.08; // 8% tax rate

export const useOrder = () => {
  const [orderState, setOrderState] = useState<OrderState>({
    items: [],
    subtotal: 0,
    tax: 0,
    discount: 0,
    totalAmount: 0,
    orderType: 'dine_in'
  });

  const calculateTotals = useCallback((items: OrderItem[], discount: number = 0) => {
    const subtotal = items.reduce((sum, item) => sum + item.price, 0);
    const discountAmount = discount;
    const taxableAmount = subtotal - discountAmount;
    const tax = taxableAmount * TAX_RATE;
    const totalAmount = taxableAmount + tax;

    return {
      subtotal,
      tax,
      discount: discountAmount,
      totalAmount
    };
  }, []);

  const addItem = useCallback((menuItem: MenuItem, quantity: number = 1, modifiers: Array<{ name: string; price: number }> = []) => {
    const modifierTotal = modifiers.reduce((sum, mod) => sum + mod.price, 0);
    const itemPrice = (menuItem.price + modifierTotal) * quantity;

    const orderItem: OrderItem = {
      menuItemId: menuItem._id,
      name: menuItem.name,
      quantity,
      price: itemPrice,
      modifiers
    };

    setOrderState(prev => {
      const newItems = [...prev.items, orderItem];
      const totals = calculateTotals(newItems, prev.discount);
      
      return {
        ...prev,
        items: newItems,
        ...totals
      };
    });
  }, [calculateTotals]);

  const removeItem = useCallback((index: number) => {
    setOrderState(prev => {
      const newItems = prev.items.filter((_, i) => i !== index);
      const totals = calculateTotals(newItems, prev.discount);
      
      return {
        ...prev,
        items: newItems,
        ...totals
      };
    });
  }, [calculateTotals]);

  const updateItemQuantity = useCallback((index: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(index);
      return;
    }

    setOrderState(prev => {
      const newItems = [...prev.items];
      const item = newItems[index];
      const unitPrice = item.price / item.quantity;
      newItems[index] = {
        ...item,
        quantity,
        price: unitPrice * quantity
      };
      
      const totals = calculateTotals(newItems, prev.discount);
      
      return {
        ...prev,
        items: newItems,
        ...totals
      };
    });
  }, [calculateTotals, removeItem]);

  const updateItemModifiers = useCallback((index: number, modifiers: Array<{ name: string; price: number }>) => {
    setOrderState(prev => {
      const newItems = [...prev.items];
      const item = newItems[index];
      const basePrice = item.price / item.quantity;
      const modifierTotal = modifiers.reduce((sum, mod) => sum + mod.price, 0);
      
      newItems[index] = {
        ...item,
        modifiers,
        price: (basePrice + modifierTotal) * item.quantity
      };
      
      const totals = calculateTotals(newItems, prev.discount);
      
      return {
        ...prev,
        items: newItems,
        ...totals
      };
    });
  }, [calculateTotals]);

  const addItemNotes = useCallback((index: number, notes: string) => {
    setOrderState(prev => {
      const newItems = [...prev.items];
      newItems[index] = {
        ...newItems[index],
        specialInstructions: notes
      };
      
      return {
        ...prev,
        items: newItems
      };
    });
  }, []);

  const applyDiscount = useCallback((discount: number) => {
    setOrderState(prev => {
      const totals = calculateTotals(prev.items, discount);
      
      return {
        ...prev,
        ...totals
      };
    });
  }, [calculateTotals]);

  const updateOrderInfo = useCallback((updates: Partial<OrderState>) => {
    setOrderState(prev => ({
      ...prev,
      ...updates
    }));
  }, []);

  const clearOrder = useCallback(() => {
    setOrderState({
      items: [],
      subtotal: 0,
      tax: 0,
      discount: 0,
      totalAmount: 0,
      orderType: 'dine_in'
    });
  }, []);

  const getOrderForSubmission = useCallback(() => {
    return {
      items: orderState.items.map(item => ({
        menuItemId: item.menuItemId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        modifiers: item.modifiers || [],
        specialInstructions: item.specialInstructions
      })),
      orderType: orderState.orderType,
      tableNumber: orderState.tableNumber,
      notes: orderState.notes,
      discount: orderState.discount,
      customerInfo: orderState.customerInfo
    };
  }, [orderState]);

  return {
    orderState,
    addItem,
    removeItem,
    updateItemQuantity,
    updateItemModifiers,
    addItemNotes,
    applyDiscount,
    updateOrderInfo,
    clearOrder,
    getOrderForSubmission
  };
};