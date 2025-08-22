const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const User = require('../models/User');

const getDailySales = async (req, res) => {
    try {
        const { date } = req.query;
        const targetDate = date ? new Date(date) : new Date();
        
        console.log(`Generating daily sales report for: ${targetDate.toISOString()}`);
        
        const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
        const endOfDay = new Date(startOfDay);
        endOfDay.setDate(endOfDay.getDate() + 1);

        console.log(`Date range: ${startOfDay.toISOString()} to ${endOfDay.toISOString()}`);
        console.log(`User restaurantId: ${req.user.restaurantId}`);

        const orders = await Order.find({
            restaurantId: req.user.restaurantId,
            status: 'paid',
            createdAt: { $gte: startOfDay, $lt: endOfDay }
        });

        console.log(`Found ${orders.length} orders`);

        const totalSales = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
        const totalOrders = orders.length;
        const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

        const salesByHour = Array.from({ length: 24 }, (_, hour) => {
            const hourStart = new Date(startOfDay);
            hourStart.setHours(hour);
            const hourEnd = new Date(hourStart);
            hourEnd.setHours(hour + 1);

            const hourOrders = orders.filter(order => 
                order.createdAt >= hourStart && order.createdAt < hourEnd
            );

            return {
                hour,
                orders: hourOrders.length,
                sales: hourOrders.reduce((sum, order) => sum + order.totalAmount, 0)
            };
        });

        res.json({
            success: true,
            data: {
                date: targetDate.toISOString().split('T')[0],
                totalSales,
                totalOrders,
                averageOrderValue,
                salesByHour
            }
        });

    } catch (error) {
        console.error('Daily sales error:', error);
        res.status(500).json({ 
            message: 'Failed to generate daily sales report',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

const getWeeklySales = async (req, res) => {
    try {
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        startOfWeek.setHours(0, 0, 0, 0);

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 7);

        const orders = await Order.find({
            restaurantId: req.user.restaurantId,
            status: 'paid',
            createdAt: { $gte: startOfWeek, $lt: endOfWeek }
        });

        const salesByDay = Array.from({ length: 7 }, (_, dayIndex) => {
            const day = new Date(startOfWeek);
            day.setDate(startOfWeek.getDate() + dayIndex);
            const dayEnd = new Date(day);
            dayEnd.setDate(dayEnd.getDate() + 1);

            const dayOrders = orders.filter(order => 
                order.createdAt >= day && order.createdAt < dayEnd
            );

            return {
                day: day.toISOString().split('T')[0],
                dayName: day.toLocaleDateString('en-US', { weekday: 'long' }),
                orders: dayOrders.length,
                sales: dayOrders.reduce((sum, order) => sum + order.totalAmount, 0)
            };
        });

        const totalSales = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const totalOrders = orders.length;

        res.json({
            success: true,
            data: {
                weekStart: startOfWeek.toISOString().split('T')[0],
                totalSales,
                totalOrders,
                salesByDay
            }
        });

    } catch (error) {
        console.error('Weekly sales error:', error);
        res.status(500).json({ 
            message: 'Failed to generate weekly sales report',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

const getMonthlySales = async (req, res) => {
    try {
        const { month, year } = req.query;
        const currentDate = new Date();
        const targetMonth = month ? parseInt(month) - 1 : currentDate.getMonth();
        const targetYear = year ? parseInt(year) : currentDate.getFullYear();

        const startOfMonth = new Date(targetYear, targetMonth, 1);
        const endOfMonth = new Date(targetYear, targetMonth + 1, 1);

        const orders = await Order.find({
            restaurantId: req.user.restaurantId,
            status: 'paid',
            createdAt: { $gte: startOfMonth, $lt: endOfMonth }
        });

        const totalSales = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const totalOrders = orders.length;

        res.json({
            success: true,
            data: {
                month: targetMonth + 1,
                year: targetYear,
                totalSales,
                totalOrders,
                averageOrderValue: totalOrders > 0 ? totalSales / totalOrders : 0
            }
        });

    } catch (error) {
        console.error('Monthly sales error:', error);
        res.status(500).json({ 
            message: 'Failed to generate monthly sales report',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

const getYearlySales = async (req, res) => {
    try {
        const { year } = req.query;
        const currentDate = new Date();
        const targetYear = year ? parseInt(year) : currentDate.getFullYear();

        const startOfYear = new Date(targetYear, 0, 1);
        const endOfYear = new Date(targetYear + 1, 0, 1);

        const orders = await Order.find({
            restaurantId: req.user.restaurantId,
            status: 'paid',
            createdAt: { $gte: startOfYear, $lt: endOfYear }
        });

        const salesByMonth = Array.from({ length: 12 }, (_, monthIndex) => {
            const monthStart = new Date(targetYear, monthIndex, 1);
            const monthEnd = new Date(targetYear, monthIndex + 1, 1);

            const monthOrders = orders.filter(order => 
                order.createdAt >= monthStart && order.createdAt < monthEnd
            );

            return {
                month: monthIndex + 1,
                monthName: monthStart.toLocaleDateString('en-US', { month: 'long' }),
                orders: monthOrders.length,
                sales: monthOrders.reduce((sum, order) => sum + order.totalAmount, 0)
            };
        });

        const totalSales = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const totalOrders = orders.length;

        res.json({
            success: true,
            data: {
                year: targetYear,
                totalSales,
                totalOrders,
                averageOrderValue: totalOrders > 0 ? totalSales / totalOrders : 0,
                salesByMonth
            }
        });

    } catch (error) {
        console.error('Yearly sales error:', error);
        res.status(500).json({ 
            message: 'Failed to generate yearly sales report',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

const getDetailedReport = async (req, res) => {
    try {
        const { startDate, endDate, reportType = 'summary' } = req.query;
        
        const start = startDate ? new Date(startDate) : new Date(new Date().setDate(new Date().getDate() - 30));
        const end = endDate ? new Date(endDate) : new Date();
        end.setHours(23, 59, 59, 999);

        const orders = await Order.find({
            restaurantId: req.user.restaurantId,
            status: 'paid',
            createdAt: { $gte: start, $lte: end }
        }).populate('items.menuItemId', 'name category price');

        const totalSales = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const totalOrders = orders.length;
        const totalTax = orders.reduce((sum, order) => sum + (order.tax || 0), 0);
        const totalTips = orders.reduce((sum, order) => sum + (order.payment?.tip || 0), 0);

        // Payment method breakdown
        const paymentMethods = {};
        orders.forEach(order => {
            if (order.payment?.method) {
                const method = order.payment.method;
                if (!paymentMethods[method]) {
                    paymentMethods[method] = { count: 0, amount: 0 };
                }
                paymentMethods[method].count++;
                paymentMethods[method].amount += order.totalAmount;
            }
        });

        // Order type breakdown
        const orderTypes = {};
        orders.forEach(order => {
            const type = order.orderType || 'unknown';
            if (!orderTypes[type]) {
                orderTypes[type] = { count: 0, amount: 0 };
            }
            orderTypes[type].count++;
            orderTypes[type].amount += order.totalAmount;
        });

        // Employee performance
        const employeeStats = {};
        orders.forEach(order => {
            const employee = order.employeeName || 'Unknown';
            if (!employeeStats[employee]) {
                employeeStats[employee] = { 
                    orders: 0, 
                    sales: 0, 
                    tips: 0 
                };
            }
            employeeStats[employee].orders++;
            employeeStats[employee].sales += order.totalAmount;
            employeeStats[employee].tips += order.payment?.tip || 0;
        });

        const response = {
            success: true,
            data: {
                dateRange: {
                    start: start.toISOString().split('T')[0],
                    end: end.toISOString().split('T')[0]
                },
                summary: {
                    totalSales,
                    totalOrders,
                    totalTax,
                    totalTips,
                    averageOrderValue: totalOrders > 0 ? totalSales / totalOrders : 0,
                    averageTip: totalOrders > 0 ? totalTips / totalOrders : 0
                },
                paymentMethods,
                orderTypes,
                employeeStats
            }
        };

        if (reportType === 'detailed') {
            response.data.orders = orders.map(order => ({
                orderNumber: order.orderNumber,
                date: order.createdAt,
                customerName: order.customerName,
                tableNumber: order.tableNumber,
                orderType: order.orderType,
                employeeName: order.employeeName,
                items: order.items,
                subtotal: order.subtotal,
                tax: order.tax,
                totalAmount: order.totalAmount,
                paymentMethod: order.payment?.method,
                tip: order.payment?.tip || 0
            }));
        }

        res.json(response);

    } catch (error) {
        console.error('Detailed report error:', error);
        res.status(500).json({ 
            message: 'Failed to generate detailed report',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

const getTopItems = async (req, res) => {
    try {
        const { period = 'week', limit = 10 } = req.query;
        
        let startDate = new Date();
        if (period === 'day') {
            startDate.setHours(0, 0, 0, 0);
        } else if (period === 'week') {
            startDate.setDate(startDate.getDate() - 7);
        } else if (period === 'month') {
            startDate.setMonth(startDate.getMonth() - 1);
        }

        const orders = await Order.find({
            restaurantId: req.user.restaurantId,
            status: 'paid',
            createdAt: { $gte: startDate }
        }).populate('items.menuItemId', 'name category');

        const itemStats = {};
        
        orders.forEach(order => {
            order.items.forEach(item => {
                const itemId = item.menuItemId._id.toString();
                if (!itemStats[itemId]) {
                    itemStats[itemId] = {
                        name: item.menuItemId.name,
                        category: item.menuItemId.category,
                        quantity: 0,
                        revenue: 0
                    };
                }
                itemStats[itemId].quantity += item.quantity;
                itemStats[itemId].revenue += item.price;
            });
        });

        const topItems = Object.values(itemStats)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, limit);

        res.json({ success: true, topItems });

    } catch (error) {
        console.error('Top items error:', error);
        res.status(500).json({ 
            message: 'Failed to generate top items report',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

module.exports = {
    getDailySales,
    getWeeklySales,
    getMonthlySales,
    getYearlySales,
    getDetailedReport,
    getTopItems
};