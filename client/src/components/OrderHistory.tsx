import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { orderApi } from '../api/posApi';
import { toast } from 'react-toastify';
import { formatCurrency } from '../config/currency';

const Container = styled.div`
  padding: 24px;
  background: #f8f9fa;
  min-height: 100vh;
`;

const Header = styled.div`
  background: white;
  padding: 24px;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h1`
  margin: 0 0 16px 0;
  color: #212529;
  font-size: 28px;
`;

const FilterSection = styled.div`
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-weight: 500;
  color: #495057;
  font-size: 14px;
`;

const Select = styled.select`
  padding: 10px 12px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  min-width: 150px;
  
  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
  }
`;

const Input = styled.input`
  padding: 10px 12px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
  }
`;

const Button = styled.button<{ variant?: 'primary' | 'danger' | 'success' | 'secondary' }>`
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  ${props => {
    switch (props.variant) {
      case 'danger':
        return `
          background: #dc3545;
          color: white;
          &:hover { background: #c82333; }
        `;
      case 'success':
        return `
          background: #28a745;
          color: white;
          &:hover { background: #218838; }
        `;
      case 'secondary':
        return `
          background: #6c757d;
          color: white;
          &:hover { background: #5a6268; }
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

const OrdersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
`;

const OrderCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
`;

const OrderHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid #f0f0f0;
`;

const OrderNumber = styled.h3`
  margin: 0;
  color: #212529;
  font-size: 16px;
`;

const OrderStatus = styled.span<{ status: string }>`
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  
  ${props => {
    switch (props.status) {
      case 'paid':
        return `
          background: #d4edda;
          color: #155724;
        `;
      case 'cancelled':
        return `
          background: #f8d7da;
          color: #721c24;
        `;
      case 'open':
        return `
          background: #cce5ff;
          color: #004085;
        `;
      case 'ready':
        return `
          background: #fff3cd;
          color: #856404;
        `;
      default:
        return `
          background: #e2e3e5;
          color: #383d41;
        `;
    }
  }}
`;

const OrderInfo = styled.div`
  margin-bottom: 12px;
`;

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const InfoLabel = styled.span`
  color: #6c757d;
`;

const InfoValue = styled.span`
  color: #212529;
  font-weight: 500;
`;

const OrderItems = styled.div`
  margin: 16px 0;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
`;

const ItemRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 13px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const OrderActions = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #dee2e6;
`;

const SmallButton = styled(Button)`
  padding: 6px 12px;
  font-size: 13px;
`;

const Modal = styled.div<{ isOpen: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: ${props => props.isOpen ? 'flex' : 'none'};
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  margin-bottom: 20px;
`;

const ModalTitle = styled.h2`
  margin: 0 0 8px 0;
  color: #212529;
`;

const ModalBody = styled.div`
  margin-bottom: 20px;
`;

const ModalFooter = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 10px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 14px;
  resize: vertical;
  min-height: 80px;
  
  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
  }
`;

const TabContainer = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
`;

const Tab = styled.button<{ active: boolean }>`
  padding: 10px 20px;
  border: none;
  background: ${props => props.active ? '#007bff' : '#f8f9fa'};
  color: ${props => props.active ? 'white' : '#495057'};
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.active ? '#0056b3' : '#e9ecef'};
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  font-size: 16px;
  color: #6c757d;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px;
  color: #6c757d;
`;

interface OrderHistoryProps {
  currentUser?: any;
}

const OrderHistory: React.FC<OrderHistoryProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'active' | 'deleted'>('active');
  const [orders, setOrders] = useState<any[]>([]);
  const [deletedOrders, setDeletedOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [orderToDelete, setOrderToDelete] = useState<any>(null);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadOrders();
  }, [activeTab, statusFilter, dateFilter]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      
      if (activeTab === 'active') {
        const params: any = {};
        if (statusFilter !== 'all') params.status = statusFilter;
        if (dateFilter) params.date = dateFilter;
        
        const response = await orderApi.getOrders(params);
        setOrders(response.data.orders || []);
      } else {
        const response = await orderApi.getDeletedOrders();
        setDeletedOrders(response.data.deletedOrders || []);
      }
    } catch (error: any) {
      console.error('Error loading orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (order: any) => {
    setOrderToDelete(order);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!orderToDelete) return;
    
    try {
      await orderApi.deleteOrder(orderToDelete._id, { deleteReason });
      toast.success('Order deleted successfully');
      setDeleteModalOpen(false);
      setDeleteReason('');
      setOrderToDelete(null);
      loadOrders();
    } catch (error: any) {
      console.error('Error deleting order:', error);
      toast.error(error.response?.data?.message || 'Failed to delete order');
    }
  };

  const handleRestore = async (orderId: string) => {
    try {
      await orderApi.restoreOrder(orderId);
      toast.success('Order restored successfully');
      loadOrders();
    } catch (error: any) {
      console.error('Error restoring order:', error);
      toast.error(error.response?.data?.message || 'Failed to restore order');
    }
  };

  const filteredOrders = (activeTab === 'active' ? orders : deletedOrders).filter(order => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        order.orderNumber?.toLowerCase().includes(query) ||
        order.customerName?.toLowerCase().includes(query) ||
        order.customerPhone?.includes(query) ||
        order.tableNumber?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Container>
      <Header>
        <Title>Order History</Title>
        
        <TabContainer>
          <Tab 
            active={activeTab === 'active'} 
            onClick={() => setActiveTab('active')}
          >
            Active Orders
          </Tab>
          <Tab 
            active={activeTab === 'deleted'} 
            onClick={() => setActiveTab('deleted')}
          >
            Deleted Orders
          </Tab>
        </TabContainer>

        <FilterSection>
          <FilterGroup>
            <Label>Search</Label>
            <Input
              type="text"
              placeholder="Order #, customer, table..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </FilterGroup>

          {activeTab === 'active' && (
            <FilterGroup>
              <Label>Status</Label>
              <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Status</option>
                <option value="open">Open</option>
                <option value="kitchen">In Kitchen</option>
                <option value="ready">Ready</option>
                <option value="served">Served</option>
                <option value="paid">Paid</option>
                <option value="cancelled">Cancelled</option>
              </Select>
            </FilterGroup>
          )}

          <FilterGroup>
            <Label>Date</Label>
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </FilterGroup>

          <FilterGroup style={{ alignSelf: 'flex-end' }}>
            <Button onClick={loadOrders}>
              Refresh
            </Button>
          </FilterGroup>
        </FilterSection>
      </Header>

      {loading ? (
        <LoadingSpinner>Loading orders...</LoadingSpinner>
      ) : filteredOrders.length === 0 ? (
        <EmptyState>
          <h3>No orders found</h3>
          <p>Try adjusting your filters or search criteria</p>
        </EmptyState>
      ) : (
        <OrdersGrid>
          {filteredOrders.map((order) => (
            <OrderCard key={order._id}>
              <OrderHeader>
                <div>
                  <OrderNumber>{order.orderNumber}</OrderNumber>
                  <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
                    {formatDate(order.createdAt || order.originalCreatedAt)}
                  </div>
                </div>
                <OrderStatus status={order.status}>
                  {order.status}
                </OrderStatus>
              </OrderHeader>

              <OrderInfo>
                {order.customerName && (
                  <InfoRow>
                    <InfoLabel>Customer:</InfoLabel>
                    <InfoValue>{order.customerName}</InfoValue>
                  </InfoRow>
                )}
                {order.tableNumber && (
                  <InfoRow>
                    <InfoLabel>Table:</InfoLabel>
                    <InfoValue>{order.tableNumber}</InfoValue>
                  </InfoRow>
                )}
                <InfoRow>
                  <InfoLabel>Type:</InfoLabel>
                  <InfoValue>{order.orderType?.replace('_', ' ')}</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>Total:</InfoLabel>
                  <InfoValue style={{ fontSize: '16px', color: '#28a745' }}>
                    {formatCurrency(order.totalAmount || 0)}
                  </InfoValue>
                </InfoRow>
                {order.employeeName && (
                  <InfoRow>
                    <InfoLabel>Server:</InfoLabel>
                    <InfoValue>{order.employeeName}</InfoValue>
                  </InfoRow>
                )}
              </OrderInfo>

              {order.items && order.items.length > 0 && (
                <OrderItems>
                  {order.items.slice(0, 3).map((item: any, index: number) => (
                    <ItemRow key={index}>
                      <span>{item.quantity}x {item.name}</span>
                      <span>{formatCurrency(item.price || 0)}</span>
                    </ItemRow>
                  ))}
                  {order.items.length > 3 && (
                    <ItemRow style={{ fontStyle: 'italic', color: '#6c757d' }}>
                      <span>...and {order.items.length - 3} more items</span>
                      <span></span>
                    </ItemRow>
                  )}
                </OrderItems>
              )}

              {activeTab === 'deleted' && (
                <OrderInfo>
                  <InfoRow>
                    <InfoLabel>Deleted by:</InfoLabel>
                    <InfoValue>{order.deletedByName}</InfoValue>
                  </InfoRow>
                  <InfoRow>
                    <InfoLabel>Deleted on:</InfoLabel>
                    <InfoValue>{formatDate(order.deletedAt)}</InfoValue>
                  </InfoRow>
                  {order.deleteReason && (
                    <InfoRow>
                      <InfoLabel>Reason:</InfoLabel>
                      <InfoValue>{order.deleteReason}</InfoValue>
                    </InfoRow>
                  )}
                </OrderInfo>
              )}

              <OrderActions>
                <SmallButton onClick={() => setSelectedOrder(order)}>
                  View Details
                </SmallButton>
                {activeTab === 'active' && order.status !== 'paid' && (
                  <SmallButton 
                    variant="danger" 
                    onClick={() => handleDeleteClick(order)}
                  >
                    Delete
                  </SmallButton>
                )}
                {activeTab === 'deleted' && (
                  <SmallButton 
                    variant="success" 
                    onClick={() => handleRestore(order._id)}
                  >
                    Restore
                  </SmallButton>
                )}
              </OrderActions>
            </OrderCard>
          ))}
        </OrdersGrid>
      )}

      {/* Delete Confirmation Modal */}
      <Modal isOpen={deleteModalOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>Delete Order</ModalTitle>
            <p style={{ color: '#6c757d', margin: 0 }}>
              Are you sure you want to delete order {orderToDelete?.orderNumber}?
            </p>
          </ModalHeader>
          
          <ModalBody>
            <Label>Reason for deletion (optional)</Label>
            <TextArea
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="Enter reason for deleting this order..."
            />
            <p style={{ color: '#dc3545', fontSize: '14px', marginTop: '12px' }}>
              Note: Deleted orders can be restored later from the Deleted Orders tab.
            </p>
          </ModalBody>
          
          <ModalFooter>
            <Button 
              variant="secondary" 
              onClick={() => {
                setDeleteModalOpen(false);
                setDeleteReason('');
                setOrderToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete Order
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Order Details Modal */}
      <Modal isOpen={!!selectedOrder}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>Order Details</ModalTitle>
            <p style={{ color: '#6c757d', margin: 0 }}>
              {selectedOrder?.orderNumber}
            </p>
          </ModalHeader>
          
          <ModalBody>
            {selectedOrder && (
              <>
                <OrderInfo>
                  <InfoRow>
                    <InfoLabel>Status:</InfoLabel>
                    <InfoValue>{selectedOrder.status}</InfoValue>
                  </InfoRow>
                  <InfoRow>
                    <InfoLabel>Date:</InfoLabel>
                    <InfoValue>{formatDate(selectedOrder.createdAt || selectedOrder.originalCreatedAt)}</InfoValue>
                  </InfoRow>
                  <InfoRow>
                    <InfoLabel>Type:</InfoLabel>
                    <InfoValue>{selectedOrder.orderType?.replace('_', ' ')}</InfoValue>
                  </InfoRow>
                  {selectedOrder.tableNumber && (
                    <InfoRow>
                      <InfoLabel>Table:</InfoLabel>
                      <InfoValue>{selectedOrder.tableNumber}</InfoValue>
                    </InfoRow>
                  )}
                  {selectedOrder.customerName && (
                    <InfoRow>
                      <InfoLabel>Customer:</InfoLabel>
                      <InfoValue>{selectedOrder.customerName}</InfoValue>
                    </InfoRow>
                  )}
                  {selectedOrder.customerPhone && (
                    <InfoRow>
                      <InfoLabel>Phone:</InfoLabel>
                      <InfoValue>{selectedOrder.customerPhone}</InfoValue>
                    </InfoRow>
                  )}
                </OrderInfo>

                <h4 style={{ margin: '20px 0 12px 0' }}>Items</h4>
                <OrderItems>
                  {selectedOrder.items?.map((item: any, index: number) => (
                    <div key={index} style={{ marginBottom: '12px' }}>
                      <ItemRow>
                        <span>{item.quantity}x {item.name}</span>
                        <span>{formatCurrency(item.price || 0)}</span>
                      </ItemRow>
                      {item.modifiers && item.modifiers.length > 0 && (
                        <div style={{ marginLeft: '20px', fontSize: '12px', color: '#6c757d' }}>
                          {item.modifiers.map((mod: any, i: number) => (
                            <div key={i}>+ {mod.name} {mod.price > 0 && `(${formatCurrency(mod.price)})`}</div>
                          ))}
                        </div>
                      )}
                      {item.specialInstructions && (
                        <div style={{ marginLeft: '20px', fontSize: '12px', fontStyle: 'italic', color: '#6c757d' }}>
                          Note: {item.specialInstructions}
                        </div>
                      )}
                    </div>
                  ))}
                </OrderItems>

                <h4 style={{ margin: '20px 0 12px 0' }}>Summary</h4>
                <OrderInfo>
                  <InfoRow>
                    <InfoLabel>Subtotal:</InfoLabel>
                    <InfoValue>{formatCurrency(selectedOrder.subtotal || 0)}</InfoValue>
                  </InfoRow>
                  {selectedOrder.discount > 0 && (
                    <InfoRow>
                      <InfoLabel>Discount:</InfoLabel>
                      <InfoValue>-{formatCurrency(selectedOrder.discount || 0)}</InfoValue>
                    </InfoRow>
                  )}
                  <InfoRow>
                    <InfoLabel>Tax:</InfoLabel>
                    <InfoValue>{formatCurrency(selectedOrder.tax || 0)}</InfoValue>
                  </InfoRow>
                  <InfoRow style={{ fontWeight: 'bold', fontSize: '16px' }}>
                    <InfoLabel>Total:</InfoLabel>
                    <InfoValue>{formatCurrency(selectedOrder.totalAmount || 0)}</InfoValue>
                  </InfoRow>
                </OrderInfo>

                {selectedOrder.payment && (
                  <>
                    <h4 style={{ margin: '20px 0 12px 0' }}>Payment</h4>
                    <OrderInfo>
                      <InfoRow>
                        <InfoLabel>Method:</InfoLabel>
                        <InfoValue>{selectedOrder.payment.method}</InfoValue>
                      </InfoRow>
                      <InfoRow>
                        <InfoLabel>Amount:</InfoLabel>
                        <InfoValue>{formatCurrency(selectedOrder.payment.amount || 0)}</InfoValue>
                      </InfoRow>
                      {selectedOrder.payment.tip > 0 && (
                        <InfoRow>
                          <InfoLabel>Tip:</InfoLabel>
                          <InfoValue>{formatCurrency(selectedOrder.payment.tip || 0)}</InfoValue>
                        </InfoRow>
                      )}
                    </OrderInfo>
                  </>
                )}
              </>
            )}
          </ModalBody>
          
          <ModalFooter>
            <Button onClick={() => setSelectedOrder(null)}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default OrderHistory;