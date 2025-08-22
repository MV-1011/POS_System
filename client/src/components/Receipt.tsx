import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { Order, User } from '../types';
import { PDFService } from '../services/pdfService';
import { authApi } from '../api/posApi';
import { toast } from 'react-toastify';
import { formatCurrency } from '../config/currency';

const ReceiptContainer = styled.div`
  width: 300px;
  background: white;
  padding: 20px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.4;
  border: 1px solid #ddd;
  margin: 20px auto;
`;

const Header = styled.div`
  text-align: center;
  border-bottom: 1px dashed #333;
  padding-bottom: 10px;
  margin-bottom: 15px;
`;

const RestaurantName = styled.div`
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 5px;
`;

const RestaurantInfo = styled.div`
  font-size: 10px;
  color: #666;
`;

const OrderInfo = styled.div`
  margin-bottom: 15px;
  font-size: 11px;
`;

const ItemsSection = styled.div`
  margin-bottom: 15px;
`;

const Item = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
`;

const ItemName = styled.div`
  flex: 1;
`;

const ItemPrice = styled.div`
  min-width: 60px;
  text-align: right;
`;

const Modifier = styled.div`
  margin-left: 15px;
  font-size: 10px;
  color: #666;
  display: flex;
  justify-content: space-between;
`;

const TotalsSection = styled.div`
  border-top: 1px dashed #333;
  padding-top: 10px;
  margin-top: 15px;
`;

const TotalLine = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
`;

const FinalTotal = styled.div`
  display: flex;
  justify-content: space-between;
  font-weight: bold;
  font-size: 14px;
  border-top: 1px solid #333;
  padding-top: 5px;
  margin-top: 10px;
`;

const PaymentInfo = styled.div`
  margin-top: 15px;
  border-top: 1px dashed #333;
  padding-top: 10px;
`;

const Footer = styled.div`
  text-align: center;
  margin-top: 20px;
  border-top: 1px dashed #333;
  padding-top: 15px;
  font-size: 11px;
`;

const ActionButton = styled.button<{ variant?: 'primary' | 'secondary' | 'success' }>`
  width: 100%;
  padding: 10px;
  background: ${props => 
    props.variant === 'secondary' ? '#6c757d' : 
    props.variant === 'success' ? '#28a745' : '#007bff'
  };
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 8px;
  font-size: 14px;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => 
      props.variant === 'secondary' ? '#545b62' : 
      props.variant === 'success' ? '#1e7e34' : '#0056b3'
    };
  }
  
  &:disabled {
    background: #cccccc;
    cursor: not-allowed;
  }
  
  @media print {
    display: none;
  }
`;

const EmailModal = styled.div<{ isOpen: boolean }>`
  display: ${props => props.isOpen ? 'flex' : 'none'};
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const EmailModalContent = styled.div`
  background: white;
  padding: 30px;
  border-radius: 8px;
  width: 400px;
  max-width: 90vw;
`;

const EmailModalTitle = styled.h3`
  margin: 0 0 20px 0;
  color: #333;
`;

const EmailInput = styled.input`
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  margin-bottom: 20px;
  box-sizing: border-box;
`;

const ModalButtonGroup = styled.div`
  display: flex;
  gap: 10px;
`;

const ModalButton = styled.button<{ variant?: 'primary' | 'secondary' }>`
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  background: ${props => props.variant === 'secondary' ? '#6c757d' : '#007bff'};
  color: white;
  
  &:hover {
    background: ${props => props.variant === 'secondary' ? '#545b62' : '#0056b3'};
  }
  
  &:disabled {
    background: #cccccc;
    cursor: not-allowed;
  }
`;

interface ReceiptProps {
  order: Order;
  restaurant?: {
    name: string;
    address: string;
    phone: string;
  };
  onPrint?: () => void;
  currentUser?: User | null;
}

const Receipt: React.FC<ReceiptProps> = ({ 
  order, 
  restaurant = {
    name: "Restaurant Name",
    address: "123 Main St, City, State 12345",
    phone: "(555) 123-4567"
  },
  onPrint,
  currentUser
}) => {
  const receiptRef = useRef<HTMLDivElement>(null);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailAddress, setEmailAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Check if current user is admin/manager
  const canEmailReceipt = currentUser && ['admin', 'manager'].includes(currentUser.role);
  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const handlePrint = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  const handleDownloadPDF = async () => {
    try {
      setIsLoading(true);
      const pdfBlob = await PDFService.generateReceiptPDF(order, restaurant);
      PDFService.downloadPDF(pdfBlob, `receipt-${order.orderNumber}.pdf`);
      toast.success('PDF downloaded successfully!');
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailReceipt = async () => {
    if (!emailAddress.trim()) {
      toast.error('Please enter an email address');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailAddress)) {
      toast.error('Please enter a valid email address');
      return;
    }

    if (!order._id) {
      toast.error('Order ID is required');
      return;
    }

    try {
      setIsLoading(true);
      
      // Generate PDF and convert to base64
      const pdfBlob = await PDFService.generateReceiptPDF(order, restaurant);
      const base64PDF = await PDFService.blobToBase64(pdfBlob);
      
      // Send email
      await authApi.emailReceipt(order._id, emailAddress, base64PDF);
      
      toast.success(`Receipt sent to ${emailAddress}`);
      setIsEmailModalOpen(false);
      setEmailAddress('');
    } catch (error: any) {
      console.error('Error sending email:', error);
      toast.error(error.response?.data?.message || 'Failed to send email');
    } finally {
      setIsLoading(false);
    }
  };

  const openEmailModal = () => {
    setEmailAddress(order.customerPhone || '');
    setIsEmailModalOpen(true);
  };

  return (
    <>
    <ReceiptContainer ref={receiptRef}>
      <Header>
        <RestaurantName>{restaurant.name}</RestaurantName>
        <RestaurantInfo>
          {restaurant.address}<br />
          Phone: {restaurant.phone}
        </RestaurantInfo>
      </Header>

      <OrderInfo>
        <div>Order #: {order.orderNumber}</div>
        <div>Date: {formatDate(order.createdAt!)}</div>
        <div>Table: {order.tableNumber || 'N/A'}</div>
        <div>Type: {order.orderType?.replace('_', ' ')?.toUpperCase()}</div>
        {order.customerName && <div>Customer: {order.customerName}</div>}
        {order.employeeName && <div>Server: {order.employeeName}</div>}
      </OrderInfo>

      <ItemsSection>
        {order.items.map((item, index) => (
          <div key={index}>
            <Item>
              <ItemName>{item.quantity}x {item.name}</ItemName>
              <ItemPrice>{formatCurrency(item.price)}</ItemPrice>
            </Item>
            {item.modifiers && item.modifiers.map((modifier, modIndex) => (
              <Modifier key={modIndex}>
                <span>+ {modifier.name}</span>
                <span>{modifier.price > 0 ? `+${formatCurrency(modifier.price)}` : ''}</span>
              </Modifier>
            ))}
            {item.specialInstructions && (
              <div style={{ marginLeft: '15px', fontSize: '10px', fontStyle: 'italic' }}>
                Note: {item.specialInstructions}
              </div>
            )}
          </div>
        ))}
      </ItemsSection>

      <TotalsSection>
        <TotalLine>
          <span>Subtotal:</span>
          <span>{formatCurrency(order.subtotal)}</span>
        </TotalLine>
        
        {order.discount > 0 && (
          <TotalLine>
            <span>Discount:</span>
            <span>-{formatCurrency(order.discount)}</span>
          </TotalLine>
        )}
        
        <TotalLine>
          <span>Tax:</span>
          <span>{formatCurrency(order.tax)}</span>
        </TotalLine>
        
        <FinalTotal>
          <span>TOTAL:</span>
          <span>{formatCurrency(order.totalAmount)}</span>
        </FinalTotal>
      </TotalsSection>

      {order.payment && (
        <PaymentInfo>
          <div>Payment: {order.payment.method.toUpperCase()}</div>
          {order.payment.tip > 0 && (
            <div>Tip: {formatCurrency(order.payment.tip)}</div>
          )}
          {order.payment.changeGiven && order.payment.changeGiven > 0 && (
            <div>Change: {formatCurrency(order.payment.changeGiven)}</div>
          )}
          {order.paymentProcessedBy && (
            <div>Processed by: {order.paymentProcessedBy}</div>
          )}
        </PaymentInfo>
      )}

      {order.notes && (
        <div style={{ marginTop: '15px', fontSize: '10px' }}>
          <strong>Notes:</strong> {order.notes}
        </div>
      )}

      <Footer>
        <div>Thank you for your business!</div>
        <div>Please come again!</div>
      </Footer>

      <ActionButton onClick={handlePrint}>
        🖨️ Print Receipt
      </ActionButton>

      <ActionButton 
        variant="secondary" 
        onClick={handleDownloadPDF}
        disabled={isLoading}
      >
        📄 Download PDF
      </ActionButton>

      {canEmailReceipt && (
        <ActionButton 
          variant="success" 
          onClick={openEmailModal}
          disabled={isLoading}
        >
          📧 Email Receipt
        </ActionButton>
      )}
    </ReceiptContainer>

    {/* Email Modal */}
    <EmailModal isOpen={isEmailModalOpen}>
      <EmailModalContent>
        <EmailModalTitle>Send Receipt by Email</EmailModalTitle>
        <EmailInput
          type="email"
          placeholder="Enter customer email address"
          value={emailAddress}
          onChange={(e) => setEmailAddress(e.target.value)}
        />
        <ModalButtonGroup>
          <ModalButton
            variant="secondary"
            onClick={() => {
              setIsEmailModalOpen(false);
              setEmailAddress('');
            }}
            disabled={isLoading}
          >
            Cancel
          </ModalButton>
          <ModalButton
            onClick={handleEmailReceipt}
            disabled={isLoading}
          >
            {isLoading ? 'Sending...' : 'Send Email'}
          </ModalButton>
        </ModalButtonGroup>
      </EmailModalContent>
    </EmailModal>
    </>
  );
};

export default Receipt;