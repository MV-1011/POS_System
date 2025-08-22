import React, { useState } from 'react';
import styled from 'styled-components';
import Receipt from './Receipt';
import { Order, User } from '../types';
import { formatCurrency } from '../config/currency';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  width: 95%;
  max-width: 900px;
  max-height: 95vh;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #dee2e6;
`;

const ModalTitle = styled.h2`
  margin: 0;
  color: #212529;
  font-size: 20px;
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

const OrderSummary = styled.div`
  background: #f8f9fa;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 16px;
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
  font-size: 14px;
`;

const TotalRow = styled(SummaryRow)`
  font-weight: 600;
  font-size: 16px;
  border-top: 1px solid #dee2e6;
  padding-top: 6px;
  margin-top: 6px;
  margin-bottom: 0;
`;

const PaymentMethods = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-bottom: 12px;
`;

const PaymentMethod = styled.button<{ selected: boolean }>`
  padding: 10px;
  border: 2px solid ${props => props.selected ? '#007bff' : '#dee2e6'};
  background: ${props => props.selected ? '#e7f3ff' : 'white'};
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  transition: all 0.2s;
  
  &:hover {
    border-color: #007bff;
    background: #e7f3ff;
  }
`;

const PaymentIcon = styled.div`
  font-size: 20px;
`;

const PaymentLabel = styled.div`
  font-weight: 500;
  color: #212529;
  font-size: 12px;
`;

const PaymentForm = styled.div`
  margin-bottom: 16px;
`;

const FormGroup = styled.div`
  margin-bottom: 12px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 4px;
  font-weight: 500;
  color: #212529;
  font-size: 13px;
`;

const Input = styled.input`
  width: 100%;
  padding: 8px;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
  }
`;

const TipSection = styled.div`
  margin-bottom: 16px;
`;

const TipButtons = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin-bottom: 8px;
`;

const TipButton = styled.button<{ selected: boolean }>`
  padding: 8px;
  border: 1px solid ${props => props.selected ? '#28a745' : '#dee2e6'};
  background: ${props => props.selected ? '#28a745' : 'white'};
  color: ${props => props.selected ? 'white' : '#212529'};
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  font-size: 13px;
  
  &:hover {
    border-color: #28a745;
    background: ${props => props.selected ? '#218838' : '#f8f9fa'};
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' }>`
  flex: 1;
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  
  ${props => props.variant === 'primary' ? `
    background: #28a745;
    color: white;
    &:hover { background: #218838; }
    &:disabled { background: #6c757d; }
  ` : `
    background: #6c757d;
    color: white;
    &:hover { background: #5a6268; }
  `}
  
  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

const ChangeDisplay = styled.div`
  background: #d4edda;
  border: 1px solid #c3e6cb;
  border-radius: 4px;
  padding: 8px;
  margin-top: 8px;
  text-align: center;
  font-weight: 600;
  font-size: 14px;
  color: #155724;
`;

const CustomerSection = styled.div`
  background: #f8f9fa;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 16px;
`;

const SectionTitle = styled.h3`
  margin: 0 0 12px 0;
  color: #212529;
  font-size: 14px;
  font-weight: 600;
`;

const OptionalLabel = styled.span`
  color: #6c757d;
  font-size: 12px;
  font-weight: normal;
  margin-left: 8px;
`;

const GridRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
`;

const ModalBody = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
`;

const LeftColumn = styled.div`
  display: flex;
  flex-direction: column;
`;

const RightColumn = styled.div`
  display: flex;
  flex-direction: column;
`;

interface PaymentModalProps {
  isOpen: boolean;
  totalAmount: number;
  subtotal: number;
  tax: number;
  discount: number;
  onClose: () => void;
  onProcessPayment: (paymentData: {
    paymentMethod: string;
    amount: number;
    tip: number;
    changeGiven?: number;
    cardLastFour?: string;
    transactionId?: string;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
    customerAddress?: {
      street?: string;
      city?: string;
      state?: string;
      zip?: string;
    };
  }) => void;
  completedOrder?: Order | null;
  currentUser?: User | null;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  totalAmount,
  subtotal,
  tax,
  discount,
  onClose,
  onProcessPayment,
  completedOrder,
  currentUser
}) => {
  const [selectedMethod, setSelectedMethod] = useState<string>('cash');
  const [amountReceived, setAmountReceived] = useState<string>(totalAmount.toFixed(2));
  const [tip, setTip] = useState<number>(0);
  const [cardLastFour, setCardLastFour] = useState<string>('');
  const [transactionId, setTransactionId] = useState<string>('');
  const [customTip, setCustomTip] = useState<string>('');
  
  // Customer information state
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState({
    street: '',
    city: '',
    state: '',
    zip: ''
  });

  const changeGiven = selectedMethod === 'cash' ? Math.max(0, parseFloat(amountReceived || '0') - totalAmount - tip) : 0;
  const finalTotal = totalAmount + tip;

  const paymentMethods = [
    { id: 'cash', label: 'Cash', icon: '💵' },
    { id: 'credit', label: 'Credit Card', icon: '💳' },
    { id: 'debit', label: 'Debit Card', icon: '💳' },
    { id: 'mobile_payment', label: 'Mobile Pay', icon: '📱' }
  ];

  const tipPercentages = [15, 18, 20, 25];

  const handleTipSelect = (percentage: number) => {
    const tipAmount = (totalAmount * percentage) / 100;
    setTip(tipAmount);
    setCustomTip('');
  };

  const handleCustomTip = (value: string) => {
    setCustomTip(value);
    const tipAmount = parseFloat(value) || 0;
    setTip(tipAmount);
  };

  const handleSubmit = () => {
    const paymentData = {
      paymentMethod: selectedMethod,
      amount: finalTotal,
      tip,
      changeGiven: selectedMethod === 'cash' ? changeGiven : undefined,
      cardLastFour: ['credit', 'debit'].includes(selectedMethod) ? cardLastFour : undefined,
      transactionId: ['credit', 'debit', 'mobile_payment'].includes(selectedMethod) ? transactionId : undefined,
      customerName: customerName || undefined,
      customerPhone: customerPhone || undefined,
      customerEmail: customerEmail || undefined,
      customerAddress: (customerAddress.street || customerAddress.city || customerAddress.state || customerAddress.zip) 
        ? customerAddress 
        : undefined
    };

    onProcessPayment(paymentData);
  };

  const isValid = () => {
    if (selectedMethod === 'cash') {
      return parseFloat(amountReceived || '0') >= finalTotal;
    }
    if (['credit', 'debit'].includes(selectedMethod)) {
      return cardLastFour.length === 4 && transactionId.length > 0;
    }
    if (selectedMethod === 'mobile_payment') {
      return transactionId.length > 0;
    }
    return false;
  };

  if (!isOpen) return null;

  // Show receipt after payment is completed
  if (completedOrder) {
    return (
      <ModalOverlay onClick={onClose}>
        <ModalContent onClick={(e) => e.stopPropagation()}>
          <ModalHeader>
            <ModalTitle>Payment Successful</ModalTitle>
            <CloseButton onClick={onClose}>×</CloseButton>
          </ModalHeader>
          <Receipt 
            order={completedOrder} 
            currentUser={currentUser}
            restaurant={{
              name: "Restaurant POS",
              address: "123 Main St, City, State 12345",
              phone: "(555) 123-4567"
            }}
          />
        </ModalContent>
      </ModalOverlay>
    );
  }

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Process Payment</ModalTitle>
          <CloseButton onClick={onClose}>×</CloseButton>
        </ModalHeader>

        <ModalBody>
          <LeftColumn>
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
                <span>Order Total:</span>
                <span>{formatCurrency(totalAmount)}</span>
              </TotalRow>
            </OrderSummary>

            <CustomerSection>
              <SectionTitle>
                Customer Info
                <OptionalLabel>(Optional)</OptionalLabel>
              </SectionTitle>
              <GridRow>
                <FormGroup>
                  <Label>Name</Label>
                  <Input
                    type="text"
                    placeholder="Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Phone</Label>
                  <Input
                    type="tel"
                    placeholder="Phone"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </FormGroup>
              </GridRow>
              <FormGroup>
                <Label>Email</Label>
                <Input
                  type="email"
                  placeholder="Email address"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </FormGroup>
              <FormGroup>
                <Label>Address</Label>
                <Input
                  type="text"
                  placeholder="Street address"
                  value={customerAddress.street}
                  onChange={(e) => setCustomerAddress({...customerAddress, street: e.target.value})}
                />
              </FormGroup>
              <GridRow>
                <FormGroup>
                  <Input
                    type="text"
                    placeholder="City"
                    value={customerAddress.city}
                    onChange={(e) => setCustomerAddress({...customerAddress, city: e.target.value})}
                  />
                </FormGroup>
                <GridRow>
                  <Input
                    type="text"
                    placeholder="ST"
                    value={customerAddress.state}
                    onChange={(e) => setCustomerAddress({...customerAddress, state: e.target.value})}
                    maxLength={2}
                    style={{width: '60px'}}
                  />
                  <Input
                    type="text"
                    placeholder="ZIP"
                    value={customerAddress.zip}
                    onChange={(e) => setCustomerAddress({...customerAddress, zip: e.target.value})}
                    maxLength={10}
                  />
                </GridRow>
              </GridRow>
            </CustomerSection>
          </LeftColumn>

          <RightColumn>
            <TipSection>
              <Label>Add Tip</Label>
              <TipButtons>
                {tipPercentages.map(percentage => (
                  <TipButton
                    key={percentage}
                    selected={Math.abs(tip - (totalAmount * percentage) / 100) < 0.01}
                    onClick={() => handleTipSelect(percentage)}
                  >
                    {percentage}%
                  </TipButton>
                ))}
              </TipButtons>
              <Input
                type="number"
                placeholder="Custom tip amount"
                value={customTip}
                onChange={(e) => handleCustomTip(e.target.value)}
                step="0.01"
                min="0"
              />
              {tip > 0 && (
                <div style={{ marginTop: '8px', fontWeight: '500', fontSize: '14px' }}>
                  Total with tip: {formatCurrency(finalTotal)}
                </div>
              )}
            </TipSection>

            <PaymentMethods>
              {paymentMethods.map(method => (
                <PaymentMethod
                  key={method.id}
                  selected={selectedMethod === method.id}
                  onClick={() => setSelectedMethod(method.id)}
                >
                  <PaymentIcon>{method.icon}</PaymentIcon>
                  <PaymentLabel>{method.label}</PaymentLabel>
                </PaymentMethod>
              ))}
            </PaymentMethods>

            <PaymentForm>
              {selectedMethod === 'cash' && (
                <FormGroup>
                  <Label>Amount Received</Label>
                  <Input
                    type="number"
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(e.target.value)}
                    step="0.01"
                    min={finalTotal.toString()}
                  />
                  {changeGiven > 0 && (
                    <ChangeDisplay>
                      Change: {formatCurrency(changeGiven)}
                    </ChangeDisplay>
                  )}
                </FormGroup>
              )}

              {['credit', 'debit'].includes(selectedMethod) && (
                <>
                  <FormGroup>
                    <Label>Last 4 digits</Label>
                    <Input
                      type="text"
                      maxLength={4}
                      value={cardLastFour}
                      onChange={(e) => setCardLastFour(e.target.value.replace(/\D/g, ''))}
                      placeholder="1234"
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label>Transaction ID</Label>
                    <Input
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="Transaction ID"
                    />
                  </FormGroup>
                </>
              )}

              {selectedMethod === 'mobile_payment' && (
                <FormGroup>
                  <Label>Transaction ID</Label>
                  <Input
                    type="text"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="Transaction ID"
                  />
                </FormGroup>
              )}
            </PaymentForm>
          </RightColumn>
        </ModalBody>

        <ActionButtons>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!isValid()} onClick={handleSubmit}>
            Process Payment
          </Button>
        </ActionButtons>
      </ModalContent>
    </ModalOverlay>
  );
};

export default PaymentModal;