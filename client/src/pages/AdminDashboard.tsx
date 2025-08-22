import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { toast } from 'react-toastify';
import { reportApi, orderApi } from '../api/posApi';
import { DailySalesReport, Order } from '../types';
import Reports from '../components/Reports';

const DashboardContainer = styled.div`
  padding: 24px;
  background: #f8f9fa;
  min-height: 100vh;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
`;

const TabNavigation = styled.div`
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
  border-bottom: 1px solid #dee2e6;
`;

const Tab = styled.button<{ active: boolean }>`
  padding: 12px 24px;
  border: none;
  background: ${props => props.active ? 'white' : 'transparent'};
  color: ${props => props.active ? '#007bff' : '#6c757d'};
  border-bottom: 2px solid ${props => props.active ? '#007bff' : 'transparent'};
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
  
  &:hover {
    background: #f8f9fa;
    color: #007bff;
  }
`;

const Title = styled.h1`
  margin: 0;
  color: #212529;
  font-size: 28px;
`;

const DateControls = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const Select = styled.select`
  padding: 8px 12px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  background: white;
  font-size: 14px;
`;

const Input = styled.input`
  padding: 8px 12px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 14px;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;

const StatValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: #212529;
  margin-bottom: 8px;
`;

const StatLabel = styled.div`
  font-size: 14px;
  color: #6c757d;
  font-weight: 500;
`;

const StatChange = styled.div<{ positive: boolean }>`
  font-size: 12px;
  color: ${props => props.positive ? '#28a745' : '#dc3545'};
  margin-top: 4px;
`;

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  margin-bottom: 32px;
`;

const ChartCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;

const ChartTitle = styled.h3`
  margin: 0 0 20px 0;
  color: #212529;
  font-size: 18px;
`;

const HourlyChart = styled.div`
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 4px;
  height: 200px;
  align-items: end;
`;

const HourBar = styled.div<{ height: number }>`
  background: #007bff;
  border-radius: 2px 2px 0 0;
  height: ${props => props.height}%;
  min-height: 2px;
  position: relative;
  cursor: pointer;
  
  &:hover {
    background: #0056b3;
  }
`;

const HourLabel = styled.div`
  font-size: 10px;
  text-align: center;
  margin-top: 8px;
  color: #6c757d;
`;

const TopItemsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const TopItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
`;

const ItemName = styled.div`
  font-weight: 500;
  color: #212529;
`;

const ItemStats = styled.div`
  text-align: right;
`;

const ItemQuantity = styled.div`
  font-size: 14px;
  color: #6c757d;
`;

const ItemRevenue = styled.div`
  font-weight: 600;
  color: #28a745;
`;

const RecentOrdersSection = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;

const OrdersTable = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.th`
  text-align: left;
  padding: 12px;
  border-bottom: 2px solid #dee2e6;
  color: #495057;
  font-weight: 600;
`;

const TableRow = styled.tr`
  &:hover {
    background: #f8f9fa;
  }
`;

const TableCell = styled.td`
  padding: 12px;
  border-bottom: 1px solid #e9ecef;
`;

const StatusBadge = styled.span<{ status: string }>`
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  background: ${props => {
    switch (props.status) {
      case 'paid': return '#d4edda';
      case 'ready': return '#fff3cd';
      case 'kitchen': return '#cce7ff';
      case 'cancelled': return '#f8d7da';
      default: return '#e2e3e5';
    }
  }};
  color: ${props => {
    switch (props.status) {
      case 'paid': return '#155724';
      case 'ready': return '#856404';
      case 'kitchen': return '#004085';
      case 'cancelled': return '#721c24';
      default: return '#383d41';
    }
  }};
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  color: #6c757d;
`;

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'reports'>('dashboard');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [salesData, setSalesData] = useState<DailySalesReport | null>(null);
  const [topItems, setTopItems] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      loadDashboardData();
    }
  }, [selectedDate, selectedPeriod, activeTab]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const [salesResponse, topItemsResponse, ordersResponse] = await Promise.all([
        reportApi.getDailySales(selectedDate),
        reportApi.getTopItems('day', 10),
        orderApi.getOrders({ 
          date: selectedDate, 
          limit: 10,
          status: 'paid'
        })
      ]);

      setSalesData(salesResponse.data || null);
      setTopItems(topItemsResponse.topItems || []);
      setRecentOrders(ordersResponse.orders || []);

    } catch (error: any) {
      toast.error('Failed to load dashboard data');
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatTime = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMaxHourlySales = () => {
    if (!salesData?.salesByHour) return 1;
    return Math.max(...salesData.salesByHour.map(h => h.sales));
  };

  if (loading) {
    return (
      <DashboardContainer>
        <Header>
          <Title>Dashboard</Title>
        </Header>
        <LoadingSpinner>Loading dashboard data...</LoadingSpinner>
      </DashboardContainer>
    );
  }

  // Get current user for reports component
  const getCurrentUser = () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  };

  const currentUser = getCurrentUser();

  return (
    <DashboardContainer>
      <Header>
        <Title>Admin Panel</Title>
        <DateControls>
          <Select 
            value={selectedPeriod} 
            onChange={(e) => setSelectedPeriod(e.target.value)}
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </Select>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </DateControls>
      </Header>

      <TabNavigation>
        <Tab 
          active={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')}
        >
          📊 Dashboard Overview
        </Tab>
        <Tab 
          active={activeTab === 'reports'} 
          onClick={() => setActiveTab('reports')}
        >
          📋 Detailed Reports
        </Tab>
      </TabNavigation>

      {activeTab === 'dashboard' && (
        <>
          <StatsGrid>
        <StatCard>
          <StatValue>{formatCurrency(salesData?.totalSales || 0)}</StatValue>
          <StatLabel>Total Sales</StatLabel>
          <StatChange positive={true}>+12% from yesterday</StatChange>
        </StatCard>
        
        <StatCard>
          <StatValue>{salesData?.totalOrders || 0}</StatValue>
          <StatLabel>Total Orders</StatLabel>
          <StatChange positive={true}>+8% from yesterday</StatChange>
        </StatCard>
        
        <StatCard>
          <StatValue>{formatCurrency(salesData?.averageOrderValue || 0)}</StatValue>
          <StatLabel>Average Order Value</StatLabel>
          <StatChange positive={false}>-2% from yesterday</StatChange>
        </StatCard>
        
        <StatCard>
          <StatValue>4.8</StatValue>
          <StatLabel>Customer Rating</StatLabel>
          <StatChange positive={true}>+0.2 from yesterday</StatChange>
        </StatCard>
      </StatsGrid>

      <ChartsGrid>
        <ChartCard>
          <ChartTitle>Hourly Sales</ChartTitle>
          <HourlyChart>
            {salesData?.salesByHour?.slice(8, 20).map((hourData, index) => {
              const height = (hourData.sales / getMaxHourlySales()) * 100;
              return (
                <div key={hourData.hour}>
                  <HourBar 
                    height={height}
                    title={`${hourData.hour}:00 - ${formatCurrency(hourData.sales)}`}
                  />
                  <HourLabel>{hourData.hour}:00</HourLabel>
                </div>
              );
            })}
          </HourlyChart>
        </ChartCard>

        <ChartCard>
          <ChartTitle>Top Items Today</ChartTitle>
          <TopItemsList>
            {topItems.slice(0, 8).map((item, index) => (
              <TopItem key={index}>
                <ItemName>{item.name}</ItemName>
                <ItemStats>
                  <ItemQuantity>{item.quantity} sold</ItemQuantity>
                  <ItemRevenue>{formatCurrency(item.revenue)}</ItemRevenue>
                </ItemStats>
              </TopItem>
            ))}
          </TopItemsList>
        </ChartCard>
      </ChartsGrid>

      <RecentOrdersSection>
        <ChartTitle>Recent Orders</ChartTitle>
        <OrdersTable>
          <thead>
            <tr>
              <TableHeader>Order #</TableHeader>
              <TableHeader>Time</TableHeader>
              <TableHeader>Customer</TableHeader>
              <TableHeader>Table</TableHeader>
              <TableHeader>Items</TableHeader>
              <TableHeader>Total</TableHeader>
              <TableHeader>Employee</TableHeader>
              <TableHeader>Status</TableHeader>
            </tr>
          </thead>
          <tbody>
            {recentOrders.map((order) => (
              <TableRow key={order._id}>
                <TableCell>{order.orderNumber}</TableCell>
                <TableCell>{formatTime(order.createdAt!)}</TableCell>
                <TableCell>{order.customerName || 'Guest'}</TableCell>
                <TableCell>{order.tableNumber || 'N/A'}</TableCell>
                <TableCell>{order.items.length} items</TableCell>
                <TableCell>{formatCurrency(order.totalAmount)}</TableCell>
                <TableCell>{order.employeeName || 'N/A'}</TableCell>
                <TableCell>
                  <StatusBadge status={order.status}>
                    {order.status.toUpperCase()}
                  </StatusBadge>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </OrdersTable>
        
        {recentOrders.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
            No orders found for today
          </div>
        )}
      </RecentOrdersSection>
      </>
      )}

      {activeTab === 'reports' && (
        <Reports currentUser={currentUser} />
      )}
    </DashboardContainer>
  );
};

export default AdminDashboard;