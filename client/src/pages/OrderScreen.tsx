import React, { useState } from 'react';
import styled from 'styled-components';
import { toast } from 'react-toastify';
import Menu from '../components/Menu';
import OrderList from '../components/OrderList';
import PaymentModal from '../components/PaymentModal';
import { useOrder } from '../hooks/useOrder';
import { MenuItem } from '../types';
import { orderApi } from '../api/posApi';
import { formatCurrency } from '../config/currency';

const OrderScreenContainer = styled.div`
  display: flex;
  height: 100vh;
  background: #f8f9fa;
`;

const MenuSection = styled.div`
  flex: 2;
  display: flex;
  flex-direction: column;
`;

const OrderSection = styled.div`
  flex: 1;
  min-width: 400px;
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  background: white;
  padding: 16px 24px;
  border-bottom: 1px solid #dee2e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Title = styled.h1`
  margin: 0;
  color: #212529;
  font-size: 24px;
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const Select = styled.select`
  padding: 8px 12px;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  background: white;
  font-size: 14px;
`;

const Input = styled.input`
  padding: 8px 12px;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  font-size: 14px;
  width: 120px;
`;

const StatusBadge = styled.div<{ status: string }>`
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  background: ${props => {
    switch (props.status) {
      case 'active': return '#d4edda';
      case 'busy': return '#fff3cd';
      case 'offline': return '#f8d7da';
      default: return '#e2e3e5';
    }
  }};
  color: ${props => {
    switch (props.status) {
      case 'active': return '#155724';
      case 'busy': return '#856404';
      case 'offline': return '#721c24';
      default: return '#383d41';
    }
  }};
`;

const ItemModifierModal = styled.div<{ isOpen: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: ${props => props.isOpen ? 'flex' : 'none'};
  justify-content: center;
  align-items: center;
  z-index: 999;
`;

const ModifierContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
`;

const ModifierHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #dee2e6;
`;

const ModifierTitle = styled.h3`
  margin: 0;
  color: #212529;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #6c757d;
  
  &:hover {
    color: #212529;
  }
`;

const ModifierList = styled.div`
  display: grid;
  gap: 12px;
  margin-bottom: 20px;
`;

const ModifierItem = styled.div<{ selected: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border: 2px solid ${props => props.selected ? '#007bff' : '#dee2e6'};
  border-radius: 8px;
  cursor: pointer;
  background: ${props => props.selected ? '#e7f3ff' : 'white'};
  transition: all 0.2s;
  
  &:hover {
    border-color: #007bff;
  }
`;

const QuantitySection = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
`;

const QuantityControls = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const QuantityButton = styled.button`
  width: 36px;
  height: 36px;
  border: 1px solid #dee2e6;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 18px;
  
  &:hover {
    background: #f8f9fa;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const QuantityDisplay = styled.span`
  font-size: 18px;
  font-weight: 600;
  min-width: 40px;
  text-align: center;
`;

const NotesSection = styled.div`
  margin-bottom: 20px;
`;

const NotesInput = styled.textarea`
  width: 100%;
  padding: 12px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  resize: vertical;
  font-family: inherit;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #007bff;
  }
`;

const AddButton = styled.button`
  width: 100%;
  padding: 12px;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  
  &:hover {
    background: #218838;
  }
`;

const OrderScreen: React.FC = () => {
  const {
    orderState,
    addItem,
    removeItem,
    updateItemQuantity,
    clearOrder,
    getOrderForSubmission
  } = useOrder();

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [selectedModifiers, setSelectedModifiers] = useState<Array<{ name: string; price: number }>>([]);
  const [itemQuantity, setItemQuantity] = useState(1);
  const [itemNotes, setItemNotes] = useState('');
  const [isModifierModalOpen, setIsModifierModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [tableNumber, setTableNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState<'dine_in' | 'takeout' | 'delivery' | 'pickup'>('dine_in');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleItemSelect = (item: MenuItem) => {
    setSelectedItem(item);
    setSelectedModifiers([]);
    setItemQuantity(1);
    setItemNotes('');
    
    if (item.modifiers && item.modifiers.length > 0) {
      setIsModifierModalOpen(true);
    } else {
      addItemToOrder(item, 1, []);
    }
  };

  const handleModifierToggle = (modifier: any) => {
    setSelectedModifiers(prev => {
      const isSelected = prev.some(m => m.name === modifier.name);
      if (isSelected) {
        return prev.filter(m => m.name !== modifier.name);
      } else {
        return [...prev, { name: modifier.name, price: modifier.price }];
      }
    });
  };

  const addItemToOrder = (item: MenuItem, quantity: number, modifiers: Array<{ name: string; price: number }>) => {
    addItem(item, quantity, modifiers);
    toast.success(`Added ${item.name} to order`);
  };

  const handleAddItemWithModifiers = () => {
    if (selectedItem) {
      addItemToOrder(selectedItem, itemQuantity, selectedModifiers);
      setIsModifierModalOpen(false);
      setSelectedItem(null);
    }
  };

  const handleSaveOrder = async () => {
    try {
      setIsProcessing(true);
      const orderData = {
        ...getOrderForSubmission(),
        tableNumber: tableNumber || undefined,
        orderType,
        customerInfo: {
          name: customerName || undefined
        }
      };
      
      const response = await orderApi.createOrder(orderData);
      toast.success('Order saved successfully');
      clearOrder();
      setTableNumber('');
      setCustomerName('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save order');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleProceedToPayment = () => {
    if (orderState.items.length === 0) {
      toast.warning('Add items to the order first');
      return;
    }
    setIsPaymentModalOpen(true);
  };

  const handleProcessPayment = async (paymentData: any) => {
    try {
      setIsProcessing(true);
      
      // First create the order with customer information from payment modal
      const orderData = {
        ...getOrderForSubmission(),
        tableNumber: tableNumber || undefined,
        orderType,
        customerName: paymentData.customerName || customerName || undefined,
        customerPhone: paymentData.customerPhone || undefined,
        customerEmail: paymentData.customerEmail || undefined,
        customerAddress: paymentData.customerAddress || undefined
      };
      
      const orderResponse = await orderApi.createOrder(orderData);
      const orderId = orderResponse.order._id;
      
      // Then process the payment
      const paymentResponse = await orderApi.processPayment(orderId, paymentData);
      
      // Set the completed order to show the receipt
      setCompletedOrder(paymentResponse.order);
      
      toast.success('Payment processed successfully!');
      
      // Don't close modal yet - show receipt first
      // clearOrder();
      // setTableNumber('');
      // setCustomerName('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to process payment');
    } finally {
      setIsProcessing(false);
    }
  };

  const getCurrentUser = () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  };

  const user = getCurrentUser();

  return (
    <OrderScreenContainer>
      <MenuSection>
        <Header>
          <Title>Menu</Title>
          <HeaderActions>
            <div>
              <label style={{ marginRight: '8px', fontSize: '14px' }}>Order Type:</label>
              <Select 
                value={orderType} 
                onChange={(e) => setOrderType(e.target.value as any)}
              >
                <option value="dine_in">Dine In</option>
                <option value="takeout">Takeout</option>
                <option value="delivery">Delivery</option>
                <option value="pickup">Pickup</option>
              </Select>
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <div>
                <label style={{ marginRight: '8px', fontSize: '14px' }}>Table #:</label>
                <Input
                  type="text"
                  placeholder="Table #"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                />
              </div>
              <div>
                <label style={{ marginRight: '8px', fontSize: '14px' }}>Customer:</label>
                <Input
                  type="text"
                  placeholder="Customer Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
            </div>
            {user && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px' }}>{user.name}</span>
                <StatusBadge status="active">Online</StatusBadge>
              </div>
            )}
          </HeaderActions>
        </Header>
        <Menu onItemSelect={handleItemSelect} />
      </MenuSection>

      <OrderSection>
        <OrderList
          items={orderState.items}
          subtotal={orderState.subtotal}
          tax={orderState.tax}
          discount={orderState.discount}
          totalAmount={orderState.totalAmount}
          tableNumber={tableNumber}
          orderType={orderType}
          onUpdateQuantity={updateItemQuantity}
          onRemoveItem={removeItem}
          onProceedToPayment={handleProceedToPayment}
          onSaveOrder={handleSaveOrder}
          onClearOrder={clearOrder}
        />
      </OrderSection>

      <ItemModifierModal isOpen={isModifierModalOpen}>
        <ModifierContent>
          <ModifierHeader>
            <ModifierTitle>
              Customize {selectedItem?.name}
            </ModifierTitle>
            <CloseButton onClick={() => setIsModifierModalOpen(false)}>×</CloseButton>
          </ModifierHeader>

          <QuantitySection>
            <span>Quantity:</span>
            <QuantityControls>
              <QuantityButton
                onClick={() => setItemQuantity(Math.max(1, itemQuantity - 1))}
                disabled={itemQuantity <= 1}
              >
                -
              </QuantityButton>
              <QuantityDisplay>{itemQuantity}</QuantityDisplay>
              <QuantityButton onClick={() => setItemQuantity(itemQuantity + 1)}>
                +
              </QuantityButton>
            </QuantityControls>
          </QuantitySection>

          {selectedItem?.modifiers && selectedItem.modifiers.length > 0 && (
            <>
              <h4>Select Modifiers:</h4>
              <ModifierList>
                {selectedItem.modifiers.map((modifier, index) => (
                  <ModifierItem
                    key={index}
                    selected={selectedModifiers.some(m => m.name === modifier.name)}
                    onClick={() => handleModifierToggle(modifier)}
                  >
                    <span>{modifier.name}</span>
                    <span>
                      {modifier.price > 0 ? `+${formatCurrency(modifier.price)}` : 'Free'}
                    </span>
                  </ModifierItem>
                ))}
              </ModifierList>
            </>
          )}

          <NotesSection>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
              Special Instructions:
            </label>
            <NotesInput
              placeholder="Any special requests..."
              value={itemNotes}
              onChange={(e) => setItemNotes(e.target.value)}
              rows={3}
            />
          </NotesSection>

          <AddButton onClick={handleAddItemWithModifiers}>
            Add to Order - {formatCurrency(((selectedItem?.price || 0) + selectedModifiers.reduce((sum, m) => sum + m.price, 0)) * itemQuantity)}
          </AddButton>
        </ModifierContent>
      </ItemModifierModal>

      <PaymentModal
        isOpen={isPaymentModalOpen}
        totalAmount={orderState.totalAmount}
        subtotal={orderState.subtotal}
        tax={orderState.tax}
        discount={orderState.discount}
        onClose={() => {
          setIsPaymentModalOpen(false);
          if (completedOrder) {
            // Clear everything after viewing receipt
            setCompletedOrder(null);
            clearOrder();
            setTableNumber('');
            setCustomerName('');
          }
        }}
        onProcessPayment={handleProcessPayment}
        completedOrder={completedOrder}
        currentUser={user}
      />
    </OrderScreenContainer>
  );
};

export default OrderScreen;