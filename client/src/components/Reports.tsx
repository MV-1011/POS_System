import React, { useState, useEffect, useRef, Fragment } from 'react';
import styled from 'styled-components';
import { reportApi, orderApi } from '../api/posApi';
import { toast } from 'react-toastify';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { formatCurrency } from '../config/currency';

const ReportsContainer = styled.div`
  padding: 24px;
  background: #f8f9fa;
  min-height: 100vh;
`;

const ReportsHeader = styled.div`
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
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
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

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 16px;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' | 'success' }>`
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  ${props => props.variant === 'secondary' ? `
    background: #6c757d;
    color: white;
    &:hover { background: #5a6268; }
  ` : props.variant === 'success' ? `
    background: #28a745;
    color: white;
    &:hover { background: #218838; }
  ` : `
    background: #007bff;
    color: white;
    &:hover { background: #0056b3; }
  `}
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ReportCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const ReportTitle = styled.h2`
  margin: 0 0 20px 0;
  color: #212529;
  font-size: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

const MetricCard = styled.div`
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid #007bff;
`;

const MetricLabel = styled.div`
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
  text-transform: uppercase;
  margin-bottom: 4px;
`;

const MetricValue = styled.div`
  font-size: 24px;
  font-weight: 700;
  color: #212529;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 16px;
`;

const TableHeader = styled.th`
  padding: 12px;
  text-align: left;
  background: #f8f9fa;
  border-bottom: 2px solid #dee2e6;
  font-weight: 600;
  color: #495057;
`;

const TableCell = styled.td`
  padding: 12px;
  border-bottom: 1px solid #dee2e6;
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  font-size: 16px;
  color: #6c757d;
`;

const NoDataMessage = styled.div`
  text-align: center;
  padding: 40px;
  color: #6c757d;
  font-style: italic;
`;

const ActionButton = styled.button<{ variant?: 'danger' | 'primary' }>`
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  ${props => props.variant === 'danger' ? `
    background: #dc3545;
    color: white;
    &:hover { background: #c82333; }
  ` : `
    background: #007bff;
    color: white;
    &:hover { background: #0056b3; }
  `}
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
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
`;

const ModalHeader = styled.div`
  margin-bottom: 20px;
  
  h3 {
    margin: 0 0 8px 0;
    color: #212529;
  }
  
  p {
    margin: 0;
    color: #6c757d;
    font-size: 14px;
  }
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

const ExpandableRow = styled.tr<{ clickable?: boolean }>`
  ${props => props.clickable && `
    cursor: pointer;
    transition: background-color 0.2s;
    
    &:hover {
      background-color: #f8f9fa;
    }
  `}
`;

const ExpandedOrderDetails = styled.tr`
  background: #f8f9fa;
`;

const ExpandedContent = styled.td`
  padding: 16px;
  border-bottom: 1px solid #dee2e6;
`;

const OrderDetailCard = styled.div`
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const OrderDetailHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e9ecef;
`;

const OrderDetailGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
`;

const DetailSection = styled.div`
  h5 {
    margin: 0 0 8px 0;
    color: #6c757d;
    font-size: 12px;
    text-transform: uppercase;
    font-weight: 600;
  }
  
  p {
    margin: 0;
    color: #212529;
    font-size: 14px;
  }
`;

const OrderItemsSection = styled.div`
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e9ecef;
`;

const ExpandIcon = styled.span`
  display: inline-block;
  margin-right: 8px;
  transition: transform 0.2s;
  
  &.expanded {
    transform: rotate(90deg);
  }
`;

interface ReportsProps {
  currentUser?: any;
}

const Reports: React.FC<ReportsProps> = ({ currentUser }) => {
  const printRef = useRef<HTMLDivElement>(null);
  
  // State for filters
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom'>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  
  // State for data
  const [reportData, setReportData] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<any>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [expandedOrderDetails, setExpandedOrderDetails] = useState<{[key: string]: any}>({});

  // Load initial report
  useEffect(() => {
    loadReport();
  }, [reportType, selectedDate, selectedMonth, selectedYear]);

  const loadReport = async () => {
    try {
      setLoading(true);
      setError(null);
      setExpandedRows(new Set());
      setExpandedOrderDetails({});
      
      let data;
      
      switch (reportType) {
        case 'daily':
          data = await reportApi.getDailySales(selectedDate);
          // Always load orders for daily report (for expandable details)
          try {
            const ordersResponse = await orderApi.getOrders({ date: selectedDate });
            const ordersData = ordersResponse.data || ordersResponse;
            setOrders(ordersData.orders || []);
          } catch (orderError) {
            console.error('Error loading orders:', orderError);
            setOrders([]);
          }
          break;
        case 'weekly':
          data = await reportApi.getWeeklySales();
          // Load last 7 days of orders for expandable details
          try {
            const endDate = new Date();
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - 7);
            
            const ordersResponse = await orderApi.getOrders();
            const ordersData = ordersResponse.data || ordersResponse;
            const filteredOrders = ordersData.orders?.filter((order: any) => {
              const orderDate = new Date(order.createdAt);
              return orderDate >= startDate && orderDate <= endDate;
            }) || [];
            setOrders(filteredOrders);
          } catch (orderError) {
            console.error('Error loading orders:', orderError);
            setOrders([]);
          }
          break;
        case 'monthly':
          data = await reportApi.getMonthlySales(selectedMonth, selectedYear);
          break;
        case 'yearly':
          data = await reportApi.getYearlySales(selectedYear);
          break;
        case 'custom':
          if (customStartDate && customEndDate) {
            data = await reportApi.getDetailedReport(customStartDate, customEndDate, 'summary');
          } else {
            setError('Please select start and end dates for custom report');
            toast.error('Please select start and end dates for custom report');
            return;
          }
          break;
        default:
          data = await reportApi.getDailySales();
      }
      
      // Validate data structure
      const reportData = data.data || data;
      if (!reportData) {
        throw new Error('No data received from server');
      }
      
      setReportData(reportData);
      console.log('Report data loaded:', reportData); // Debug log
      
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to load report';
      console.error('Report loading error:', err);
      setError(errorMessage);
      toast.error(errorMessage);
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
      // Reload the report and orders
      loadReport();
    } catch (error: any) {
      console.error('Error deleting order:', error);
      console.error('Error response:', error.response?.data);
      toast.error(error.response?.data?.message || 'Failed to delete order');
    }
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const toggleRowExpansion = async (key: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
      // Load orders for this specific hour/day if not already loaded
      if (!expandedOrderDetails[key] && reportType === 'daily') {
        const hour = parseInt(key.split('-')[1]);
        const dayOrders = orders.filter(order => {
          const orderHour = new Date(order.createdAt).getHours();
          return orderHour === hour;
        });
        setExpandedOrderDetails(prev => ({ ...prev, [key]: dayOrders }));
      }
    }
    setExpandedRows(newExpanded);
  };

  const handlePrint = () => {
    if (!reportData) {
      toast.error('No report data available. Please generate a report first.');
      return;
    }
    
    // Give a small delay to ensure styles are applied
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const generatePDF = () => {
    try {
      // Validate that we have report data
      if (!reportData) {
        toast.error('No report data available. Please generate a report first.');
        return;
      }

      console.log('Report data:', reportData); // Debug log

      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.width;
      let yPosition = 20;
      
      // Header
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Sales Report', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;
      
      // Report period
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      let periodText = '';
      
      switch (reportType) {
        case 'daily':
          periodText = `Daily Report - ${new Date(selectedDate).toLocaleDateString()}`;
          break;
        case 'weekly':
          periodText = `Weekly Report - Week of ${reportData?.weekStart || 'Current Week'}`;
          break;
        case 'monthly':
          periodText = `Monthly Report - ${new Date(selectedYear, selectedMonth - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`;
          break;
        case 'yearly':
          periodText = `Yearly Report - ${selectedYear}`;
          break;
        case 'custom':
          periodText = `Custom Report - ${customStartDate} to ${customEndDate}`;
          break;
      }
      
      pdf.text(periodText, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 10;
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 20;
      
      // Summary metrics using simple text instead of autoTable
      const summary = reportData.summary || reportData;
      
      const totalSales = parseFloat(summary?.totalSales || '0') || 0;
      const totalOrders = parseInt(summary?.totalOrders || '0') || 0;
      const averageOrderValue = parseFloat(summary?.averageOrderValue || '0') || 0;
      const totalTax = parseFloat(summary?.totalTax || '0') || 0;
      const totalTips = parseFloat(summary?.totalTips || '0') || 0;
      
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Summary', 20, yPosition);
      yPosition += 15;
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      
      // Summary as simple text
      pdf.text(`Total Sales: ${formatCurrency(totalSales)}`, 20, yPosition);
      yPosition += 8;
      pdf.text(`Total Orders: ${totalOrders}`, 20, yPosition);
      yPosition += 8;
      pdf.text(`Average Order Value: ${formatCurrency(averageOrderValue)}`, 20, yPosition);
      yPosition += 8;
      
      if (totalTax > 0) {
        pdf.text(`Total Tax: ${formatCurrency(totalTax)}`, 20, yPosition);
        yPosition += 8;
      }
      if (totalTips > 0) {
        pdf.text(`Total Tips: ${formatCurrency(totalTips)}`, 20, yPosition);
        yPosition += 8;
      }
      
      yPosition += 15;
      
      // Try to use autoTable for detailed data if available
      try {
        if (typeof (pdf as any).autoTable === 'function') {
          // Summary table using autoTable
          yPosition = 80; // Reset position for table
          
          const summaryData = [
            ['Total Sales', `${formatCurrency(totalSales)}`],
            ['Total Orders', totalOrders.toString()],
            ['Average Order Value', `${formatCurrency(averageOrderValue)}`],
          ];
          
          if (totalTax > 0) {
            summaryData.push(['Total Tax', `${formatCurrency(totalTax)}`]);
          }
          if (totalTips > 0) {
            summaryData.push(['Total Tips', `${formatCurrency(totalTips)}`]);
          }
          
          (pdf as any).autoTable({
            startY: yPosition,
            head: [['Metric', 'Value']],
            body: summaryData,
            theme: 'striped',
            styles: { fontSize: 10 },
            columnStyles: { 0: { fontStyle: 'bold' } }
          });
          
          yPosition = (pdf as any).lastAutoTable?.finalY + 20 || yPosition + 50;
          
          // Detailed breakdown based on report type
          if (reportType === 'daily' && reportData?.salesByHour && reportData.salesByHour.length > 0) {
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Hourly Breakdown', 20, yPosition);
            yPosition += 10;
            
            const hourlyData = reportData.salesByHour
              .filter((hour: any) => hour.orders > 0)
              .map((hour: any) => [
                `${hour.hour}:00 - ${hour.hour + 1}:00`,
                hour.orders.toString(),
                `${formatCurrency(hour.sales)}`
              ]);
            
            if (hourlyData.length > 0) {
              (pdf as any).autoTable({
                startY: yPosition,
                head: [['Time Period', 'Orders', 'Sales']],
                body: hourlyData,
                theme: 'striped',
                styles: { fontSize: 9 }
              });
            }
          }
          
          if (reportType === 'weekly' && reportData?.salesByDay && reportData.salesByDay.length > 0) {
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Daily Breakdown', 20, yPosition);
            yPosition += 10;
            
            const dailyData = reportData.salesByDay.map((day: any) => [
              day.dayName,
              new Date(day.day).toLocaleDateString(),
              day.orders.toString(),
              `${formatCurrency(day.sales)}`
            ]);
            
            (pdf as any).autoTable({
              startY: yPosition,
              head: [['Day', 'Date', 'Orders', 'Sales']],
              body: dailyData,
              theme: 'striped',
              styles: { fontSize: 9 }
            });
          }
          
          if (reportType === 'yearly' && reportData?.salesByMonth && reportData.salesByMonth.length > 0) {
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Monthly Breakdown', 20, yPosition);
            yPosition += 10;
            
            const monthlyData = reportData.salesByMonth
              .filter((month: any) => month.orders > 0)
              .map((month: any) => [
                month.monthName,
                month.orders.toString(),
                `${formatCurrency(month.sales)}`
              ]);
            
            if (monthlyData.length > 0) {
              (pdf as any).autoTable({
                startY: yPosition,
                head: [['Month', 'Orders', 'Sales']],
                body: monthlyData,
                theme: 'striped',
                styles: { fontSize: 9 }
              });
            }
          }
        }
      } catch (tableError) {
        console.warn('AutoTable failed, using text format:', tableError);
        // Fallback to text-only format
      }
      
      // Footer
      const pageCount = (pdf as any).internal.getNumberOfPages();
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.text(`Page ${i} of ${pageCount}`, pageWidth - 30, pdf.internal.pageSize.height - 10);
        pdf.text('Restaurant POS System', 20, pdf.internal.pageSize.height - 10);
      }
      
      // Generate filename
      const filename = `sales-report-${reportType}-${new Date().toISOString().split('T')[0]}.pdf`;
      
      // Download PDF
      pdf.save(filename);
      toast.success('PDF report generated successfully!');
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error(`Failed to generate PDF report: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const renderMetrics = () => {
    if (!reportData) return null;
    
    const summary = reportData.summary || reportData;
    
    // Ensure we have valid numeric values with proper fallbacks
    const totalSales = parseFloat(summary?.totalSales || '0') || 0;
    const totalOrders = parseInt(summary?.totalOrders || '0') || 0;
    const averageOrderValue = parseFloat(summary?.averageOrderValue || '0') || 0;
    const totalTips = parseFloat(summary?.totalTips || '0') || 0;
    
    return (
      <MetricsGrid>
        <MetricCard>
          <MetricLabel>Total Sales</MetricLabel>
          <MetricValue>{formatCurrency(totalSales)}</MetricValue>
        </MetricCard>
        <MetricCard>
          <MetricLabel>Total Orders</MetricLabel>
          <MetricValue>{totalOrders}</MetricValue>
        </MetricCard>
        <MetricCard>
          <MetricLabel>Average Order Value</MetricLabel>
          <MetricValue>{formatCurrency(averageOrderValue)}</MetricValue>
        </MetricCard>
        {totalTips > 0 && (
          <MetricCard>
            <MetricLabel>Total Tips</MetricLabel>
            <MetricValue>{formatCurrency(totalTips)}</MetricValue>
          </MetricCard>
        )}
      </MetricsGrid>
    );
  };

  const renderBreakdownTable = () => {
    if (!reportData) return null;

    let tableData: any[] = [];
    let headers: string[] = [];

    switch (reportType) {
      case 'daily':
        if (reportData.salesByHour && Array.isArray(reportData.salesByHour)) {
          headers = ['', 'Time Period', 'Orders', 'Sales', 'Actions'];
          tableData = reportData.salesByHour
            .filter((hour: any) => hour && hour.orders > 0)
            .map((hour: any, index: number) => ({
              key: `hour-${hour.hour}`,
              period: `${hour.hour}:00 - ${hour.hour + 1}:00`,
              orders: hour.orders || 0,
              sales: parseFloat(hour.sales || '0') || 0,
              hour: hour.hour
            }));
        }
        break;
      case 'weekly':
        if (reportData.salesByDay && Array.isArray(reportData.salesByDay)) {
          headers = ['Day', 'Date', 'Orders', 'Sales'];
          tableData = reportData.salesByDay.map((day: any) => ({
            day: day.dayName || 'Unknown',
            date: day.day ? new Date(day.day).toLocaleDateString() : 'Unknown',
            orders: day.orders || 0,
            sales: parseFloat(day.sales || '0') || 0
          }));
        }
        break;
      case 'yearly':
        if (reportData.salesByMonth && Array.isArray(reportData.salesByMonth)) {
          headers = ['Month', 'Orders', 'Sales'];
          tableData = reportData.salesByMonth
            .filter((month: any) => month && month.orders > 0)
            .map((month: any) => ({
              month: month.monthName || 'Unknown',
              orders: month.orders || 0,
              sales: parseFloat(month.sales || '0') || 0
            }));
        }
        break;
    }

    if (tableData.length === 0) {
      return <NoDataMessage>No data available for the selected period</NoDataMessage>;
    }

    return (
      <>
        <Table>
          <thead>
            <tr>
              {headers.map((header, index) => (
                <TableHeader key={index}>{header}</TableHeader>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, index) => {
              const rowKey = row.key || `row-${index}`;
              const isExpanded = expandedRows.has(rowKey);
              const rowOrders = expandedOrderDetails[rowKey] || [];
              
              return (
                <React.Fragment key={rowKey}>
                  <ExpandableRow 
                    clickable={reportType === 'daily' && row.orders > 0}
                    onClick={() => reportType === 'daily' && row.orders > 0 && toggleRowExpansion(rowKey)}
                  >
                    {reportType === 'daily' && (
                      <TableCell>
                        {row.orders > 0 && (
                          <ExpandIcon className={isExpanded ? 'expanded' : ''}>
                            ▶
                          </ExpandIcon>
                        )}
                      </TableCell>
                    )}
                    <TableCell>{row.period || row.day || row.month}</TableCell>
                    {row.date && <TableCell>{row.date}</TableCell>}
                    <TableCell>{row.orders}</TableCell>
                    <TableCell>{formatCurrency(row.sales)}</TableCell>
                    {reportType === 'daily' && (
                      <TableCell>
                        {row.orders > 0 && (
                          <span style={{ 
                            fontSize: '12px', 
                            color: '#007bff',
                            fontWeight: '500',
                            cursor: 'pointer'
                          }}>
                            {isExpanded ? 'Click to hide' : '👁️ View orders'}
                          </span>
                        )}
                      </TableCell>
                    )}
                  </ExpandableRow>
                  
                  {isExpanded && reportType === 'daily' && (
                    <ExpandedOrderDetails>
                      <ExpandedContent colSpan={headers.length}>
                        <OrderDetailCard>
                          <h4 style={{ margin: '0 0 16px 0' }}>Orders for {row.period}</h4>
                          {rowOrders.length === 0 ? (
                            <p>Loading orders...</p>
                          ) : (
                            rowOrders.map((order: any) => (
                              <div key={order._id} style={{ 
                                marginBottom: '16px', 
                                padding: '12px', 
                                background: '#f8f9fa', 
                                borderRadius: '8px',
                                border: '1px solid #dee2e6'
                              }}>
                                <OrderDetailHeader>
                                  <div>
                                    <strong>{order.orderNumber}</strong>
                                    <span style={{ marginLeft: '12px', color: '#6c757d' }}>
                                      {formatTime(order.createdAt)}
                                    </span>
                                  </div>
                                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <span style={{
                                      padding: '4px 8px',
                                      borderRadius: '4px',
                                      fontSize: '12px',
                                      background: order.status === 'paid' ? '#d4edda' : '#cce5ff',
                                      color: order.status === 'paid' ? '#155724' : '#004085'
                                    }}>
                                      {order.status?.toUpperCase()}
                                    </span>
                                    <ActionButton 
                                      variant="danger"
                                      onClick={() => handleDeleteClick(order)}
                                      style={{ 
                                        padding: '6px 16px',
                                        fontWeight: '600'
                                      }}
                                      title='Delete this order'
                                    >
                                      🗑️ Delete Order
                                    </ActionButton>
                                  </div>
                                </OrderDetailHeader>
                                
                                <OrderDetailGrid>
                                  <DetailSection>
                                    <h5>Customer</h5>
                                    <p>{order.customerName || 'Walk-in'}</p>
                                  </DetailSection>
                                  <DetailSection>
                                    <h5>Table</h5>
                                    <p>{order.tableNumber || 'N/A'}</p>
                                  </DetailSection>
                                  <DetailSection>
                                    <h5>Server</h5>
                                    <p>{order.employeeName || 'N/A'}</p>
                                  </DetailSection>
                                  <DetailSection>
                                    <h5>Total</h5>
                                    <p style={{ fontSize: '16px', fontWeight: '600', color: '#28a745' }}>
                                      {formatCurrency(order.totalAmount || 0)}
                                    </p>
                                  </DetailSection>
                                </OrderDetailGrid>
                                
                                <OrderItemsSection>
                                  <h5 style={{ margin: '0 0 8px 0', color: '#495057' }}>Items</h5>
                                  {order.items?.map((item: any, idx: number) => (
                                    <div key={idx} style={{ 
                                      display: 'flex', 
                                      justifyContent: 'space-between',
                                      padding: '4px 0',
                                      borderBottom: idx < order.items.length - 1 ? '1px solid #e9ecef' : 'none'
                                    }}>
                                      <span>{item.quantity}x {item.name}</span>
                                      <span>{formatCurrency(item.price || 0)}</span>
                                    </div>
                                  ))}
                                </OrderItemsSection>
                              </div>
                            ))
                          )}
                        </OrderDetailCard>
                      </ExpandedContent>
                    </ExpandedOrderDetails>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </Table>
      </>
    );
  };

  return (
    <ReportsContainer>
      <div ref={printRef} id="print-content">
        <ReportsHeader>
          <Title>Sales Reports</Title>
          
          <FilterSection>
            <FilterGroup>
              <Label>Report Type</Label>
              <Select 
                value={reportType} 
                onChange={(e) => setReportType(e.target.value as any)}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="custom">Custom Range</option>
              </Select>
            </FilterGroup>

            {reportType === 'daily' && (
              <FilterGroup>
                <Label>Select Date</Label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </FilterGroup>
            )}

            {reportType === 'monthly' && (
              <>
                <FilterGroup>
                  <Label>Month</Label>
                  <Select 
                    value={selectedMonth} 
                    onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {new Date(2024, i).toLocaleDateString('en-US', { month: 'long' })}
                      </option>
                    ))}
                  </Select>
                </FilterGroup>
                <FilterGroup>
                  <Label>Year</Label>
                  <Select 
                    value={selectedYear} 
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  >
                    {Array.from({ length: 10 }, (_, i) => {
                      const year = new Date().getFullYear() - i;
                      return (
                        <option key={year} value={year}>{year}</option>
                      );
                    })}
                  </Select>
                </FilterGroup>
              </>
            )}

            {reportType === 'yearly' && (
              <FilterGroup>
                <Label>Year</Label>
                <Select 
                  value={selectedYear} 
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                >
                  {Array.from({ length: 10 }, (_, i) => {
                    const year = new Date().getFullYear() - i;
                    return (
                      <option key={year} value={year}>{year}</option>
                    );
                  })}
                </Select>
              </FilterGroup>
            )}

            {reportType === 'custom' && (
              <>
                <FilterGroup>
                  <Label>Start Date</Label>
                  <Input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                  />
                </FilterGroup>
                <FilterGroup>
                  <Label>End Date</Label>
                  <Input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                  />
                </FilterGroup>
              </>
            )}
          </FilterSection>

          <ButtonGroup>
            <Button onClick={loadReport} disabled={loading}>
              {loading ? 'Loading...' : 'Generate Report'}
            </Button>
            <Button variant="secondary" onClick={handlePrint} disabled={!reportData}>
              🖨️ Print Report
            </Button>
            <Button variant="success" onClick={generatePDF} disabled={!reportData}>
              📄 Download PDF
            </Button>
          </ButtonGroup>
        </ReportsHeader>

        {loading && <LoadingSpinner>Loading report data...</LoadingSpinner>}
        
        {error && (
          <ReportCard>
            <div style={{ color: '#dc3545', textAlign: 'center', padding: '20px' }}>
              {error}
            </div>
          </ReportCard>
        )}

        {reportData && !loading && (
          <ReportCard>
            <ReportTitle>
              {reportType.charAt(0).toUpperCase() + reportType.slice(1)} Sales Report
              <div style={{ fontSize: '14px', fontWeight: 'normal', color: '#6c757d' }}>
                Generated on {new Date().toLocaleDateString()}
              </div>
            </ReportTitle>

            {renderMetrics()}
            {renderBreakdownTable()}
          </ReportCard>
        )}

        {/* Delete Confirmation Modal */}
        <Modal isOpen={deleteModalOpen}>
          <ModalContent>
            <ModalHeader>
              <h3>Delete Order</h3>
              <p>Are you sure you want to delete order {orderToDelete?.orderNumber}?</p>
            </ModalHeader>
            
            <ModalBody>
              <Label>Reason for deletion (optional)</Label>
              <TextArea
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="Enter reason for deleting this order..."
              />
              <p style={{ color: '#dc3545', fontSize: '13px', marginTop: '12px' }}>
                Note: This order will be moved to deleted orders and can be restored later if needed.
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
              <Button 
                variant="success"
                style={{ background: '#dc3545', borderColor: '#dc3545' }}
                onClick={confirmDelete}
              >
                Delete Order
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-content, #print-content * {
            visibility: visible;
          }
          #print-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
          }
          
          /* Hide buttons and controls when printing */
          #print-content button,
          #print-content select,
          #print-content input {
            display: none !important;
          }
          
          /* Style the report content for printing */
          #print-content h1 {
            color: black !important;
            margin-bottom: 20px;
          }
          
          /* Ensure charts and tables print properly */
          #print-content .recharts-wrapper {
            width: 100% !important;
            height: 300px !important;
          }
          
          /* Style metric cards for printing */
          #print-content > div {
            box-shadow: none !important;
            border: 1px solid #ccc;
            margin-bottom: 20px;
            page-break-inside: avoid;
          }
        }
      `}</style>
    </ReportsContainer>
  );
};

export default Reports;