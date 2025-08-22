import React from 'react';
import styled from 'styled-components';
import { OrderItem } from '../types';
import { formatCurrency } from '../config/currency';

const OrderContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
  border-left: 1px solid #dee2e6;
`;

const OrderHeader = styled.div`
  padding: 16px;
  border-bottom: 1px solid #dee2e6;
  background: #f8f9fa;
`;

const OrderTitle = styled.h2`
  margin: 0;
  font-size: 18px;
  color: #212529;
`;

const OrderInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
  font-size: 14px;
  color: #6c757d;
`;

const OrderItems = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 16px;
`;

const OrderItemCard = styled.div`
  background: #f8f9fa;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid #e9ecef;
`;

const ItemHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
`;

const ItemName = styled.div`
  font-weight: 500;
  color: #212529;
  flex: 1;
`;

const ItemPrice = styled.div`
  font-weight: 600;
  color: #28a745;
  margin-left: 12px;
`;

const QuantityControls = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
`;

const QuantityButton = styled.button`
  width: 28px;
  height: 28px;
  border: 1px solid #dee2e6;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  
  &:hover {
    background: #f8f9fa;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const QuantityDisplay = styled.span`
  min-width: 30px;
  text-align: center;
  font-weight: 500;
`;

const RemoveButton = styled.button`
  background: #dc3545;
  color: white;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  margin-left: auto;
  
  &:hover {
    background: #c82333;
  }
`;

const Modifiers = styled.div`
  margin-top: 8px;
  font-size: 12px;
  color: #6c757d;
`;

const ModifierItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 0;
`;

const SpecialInstructions = styled.div`
  margin-top: 8px;
  font-size: 12px;
  color: #495057;
  font-style: italic;
`;

const OrderSummary = styled.div`
  padding: 16px;
  border-top: 1px solid #dee2e6;
  background: #f8f9fa;
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
`;

const TotalRow = styled(SummaryRow)`
  font-weight: 600;
  font-size: 16px;
  color: #212529;
  border-top: 1px solid #dee2e6;
  padding-top: 8px;
  margin-top: 8px;
  margin-bottom: 0;
`;

const ActionButtons = styled.div`
  padding: 16px;
  border-top: 1px solid #dee2e6;
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button<{ variant?: 'primary' | 'success' | 'danger' }>`
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  
  ${props => {
    switch (props.variant) {
      case 'success':
        return `
          background: #28a745;
          color: white;
          &:hover { background: #218838; }
        `;
      case 'danger':
        return `
          background: #dc3545;
          color: white;
          &:hover { background: #c82333; }
        `;
      default:
        return `
          background: #007bff;
          color: white;
          &:hover { background: #0056b3; }
        `;
    }
  }}
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const EmptyOrder = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #6c757d;
  text-align: center;
  padding: 40px;
`;

interface OrderListProps {
  items: OrderItem[];
  subtotal: number;
  tax: number;
  discount: number;
  totalAmount: number;
  tableNumber?: string;
  orderType: string;
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onProceedToPayment: () => void;
  onSaveOrder: () => void;
  onClearOrder: () => void;
}

const OrderList: React.FC<OrderListProps> = ({
  items,
  subtotal,
  tax,
  discount,
  totalAmount,
  tableNumber,
  orderType,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToPayment,
  onSaveOrder,
  onClearOrder
}) => {
  const hasItems = items.length > 0;

  if (!hasItems) {
    return (
      <OrderContainer>
        <OrderHeader>
          <OrderTitle>Current Order</OrderTitle>
          <OrderInfo>
            <span>Table: {tableNumber || 'N/A'}</span>
            <span>{orderType?.replace('_', ' ')?.toUpperCase()}</span>
          </OrderInfo>
        </OrderHeader>
        
        <EmptyOrder>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛒</div>
          <h3>No items in order</h3>
          <p>Select items from the menu to start building an order</p>
        </EmptyOrder>
      </OrderContainer>
    );
  }

  return (
    <OrderContainer>
      <OrderHeader>
        <OrderTitle>Current Order</OrderTitle>
        <OrderInfo>
          <span>Table: {tableNumber || 'N/A'}</span>
          <span>{orderType?.replace('_', ' ')?.toUpperCase()}</span>
        </OrderInfo>
      </OrderHeader>

      <OrderItems>
        {items.map((item, index) => (
          <OrderItemCard key={index}>
            <ItemHeader>
              <ItemName>{item.name}</ItemName>
              <ItemPrice>{formatCurrency(item.price)}</ItemPrice>
            </ItemHeader>
            
            <QuantityControls>
              <QuantityButton
                onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                disabled={item.quantity <= 1}
              >
                -
              </QuantityButton>
              <QuantityDisplay>{item.quantity}</QuantityDisplay>
              <QuantityButton
                onClick={() => onUpdateQuantity(index, item.quantity + 1)}
              >
                +
              </QuantityButton>
              <RemoveButton onClick={() => onRemoveItem(index)}>
                Remove
              </RemoveButton>
            </QuantityControls>

            {item.modifiers && item.modifiers.length > 0 && (
              <Modifiers>
                {item.modifiers.map((modifier, modIndex) => (
                  <ModifierItem key={modIndex}>
                    <span>+ {modifier.name}</span>
                    {modifier.price > 0 && <span>+{formatCurrency(modifier.price)}</span>}
                  </ModifierItem>
                ))}
              </Modifiers>
            )}

            {item.specialInstructions && (
              <SpecialInstructions>
                Note: {item.specialInstructions}
              </SpecialInstructions>
            )}
          </OrderItemCard>
        ))}
      </OrderItems>

      <OrderSummary>
        <SummaryRow>
          <span>Subtotal:</span>
          <span>{formatCurrency(subtotal)}</span>
        </SummaryRow>
        
        {discount > 0 && (
          <SummaryRow>
            <span>Discount:</span>
            <span>-{formatCurrency(discount)}</span>
          </SummaryRow>
        )}
        
        <SummaryRow>
          <span>Tax:</span>
          <span>{formatCurrency(tax)}</span>
        </SummaryRow>
        
        <TotalRow>
          <span>Total:</span>
          <span>{formatCurrency(totalAmount)}</span>
        </TotalRow>
      </OrderSummary>

      <ActionButtons>
        <ActionButton variant="danger" onClick={onClearOrder}>
          Clear
        </ActionButton>
        <ActionButton onClick={onSaveOrder}>
          Save
        </ActionButton>
        <ActionButton variant="success" onClick={onProceedToPayment}>
          Pay
        </ActionButton>
      </ActionButtons>
    </OrderContainer>
  );
};

export default OrderList;