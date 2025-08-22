const Order = require('../models/Order');
const DeletedOrder = require('../models/DeletedOrder');
const MenuItem = require('../models/MenuItem');
const Customer = require('../models/Customer');
const { validationResult } = require('express-validator');

const createOrder = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const {
            items,
            tableNumber,
            orderType,
            customerInfo,
            customerName,
            customerPhone,
            customerEmail,
            customerAddress,
            notes,
            discount,
            discountType,
            discountReason
        } = req.body;

        let subtotal = 0;
        const orderItems = [];

        for (const item of items) {
            const menuItem = await MenuItem.findById(item.menuItemId);
            if (!menuItem) {
                return res.status(404).json({ message: `Menu item ${item.menuItemId} not found` });
            }

            let itemPrice = menuItem.price * item.quantity;
            let modifierTotal = 0;

            if (item.modifiers && item.modifiers.length > 0) {
                modifierTotal = item.modifiers.reduce((total, mod) => total + (mod.price || 0), 0) * item.quantity;
            }

            const totalItemPrice = itemPrice + modifierTotal;
            subtotal += totalItemPrice;

            orderItems.push({
                menuItemId: item.menuItemId,
                name: menuItem.name,
                quantity: item.quantity,
                price: totalItemPrice,
                modifiers: item.modifiers || [],
                specialInstructions: item.specialInstructions || ''
            });
        }

        const discountAmount = discount || 0;
        const taxRate = 0.08;
        const tax = (subtotal - discountAmount) * taxRate;
        const totalAmount = subtotal - discountAmount + tax;

        let customerId = null;
        // Handle customer info from either the old format (customerInfo) or new format (direct fields)
        const custPhone = customerPhone || customerInfo?.phone;
        const custName = customerName || customerInfo?.name;
        const custEmail = customerEmail || customerInfo?.email;
        
        if (custPhone) {
            let customer = await Customer.findOne({ 
                phone: custPhone, 
                restaurantId: req.user.restaurantId 
            });

            if (!customer) {
                customer = new Customer({
                    restaurantId: req.user.restaurantId,
                    name: custName || 'Guest',
                    phone: custPhone,
                    email: custEmail,
                    address: customerAddress
                });
                await customer.save();
            } else {
                // Update existing customer with new info if provided
                if (custName) customer.name = custName;
                if (custEmail) customer.email = custEmail;
                if (customerAddress) customer.address = customerAddress;
                await customer.save();
            }
            customerId = customer._id;
        }

        // Generate order number
        const orderCount = await Order.countDocuments({ restaurantId: req.user.restaurantId });
        const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${(orderCount + 1).toString().padStart(4, '0')}`;

        const order = new Order({
            restaurantId: req.user.restaurantId,
            orderNumber,
            userId: req.user._id,
            customerId,
            tableNumber,
            orderType: orderType || 'dine_in',
            items: orderItems,
            subtotal,
            tax,
            discount: discountAmount,
            discountType,
            discountReason,
            totalAmount,
            notes,
            customerName: custName,
            customerPhone: custPhone,
            customerEmail: custEmail,
            customerAddress: customerAddress,
            employeeName: req.user.name,      // Track who took the order
            employeeId: req.user._id
        });

        await order.save();

        const populatedOrder = await Order.findById(order._id)
            .populate('userId', 'name')
            .populate('customerId', 'name phone email')
            .populate('items.menuItemId', 'name category');

        res.status(201).json({
            success: true,
            order: populatedOrder
        });

    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getOrders = async (req, res) => {
    try {
        const { status, date, orderType, page = 1, limit = 20 } = req.query;
        
        let query = { restaurantId: req.user.restaurantId };

        if (status) {
            query.status = status;
        }

        if (date) {
            const startDate = new Date(date);
            const endDate = new Date(date);
            endDate.setDate(endDate.getDate() + 1);
            query.createdAt = { $gte: startDate, $lt: endDate };
        }

        if (orderType) {
            query.orderType = orderType;
        }

        const orders = await Order.find(query)
            .populate('userId', 'name')
            .populate('customerId', 'name phone')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const totalOrders = await Order.countDocuments(query);

        res.json({
            success: true,
            orders,
            totalPages: Math.ceil(totalOrders / limit),
            currentPage: page,
            totalOrders
        });

    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('userId', 'name')
            .populate('customerId', 'name phone email')
            .populate('items.menuItemId', 'name category');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.restaurantId.toString() !== req.user.restaurantId.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json({ success: true, order });

    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        const order = await Order.findById(id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.restaurantId.toString() !== req.user.restaurantId.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        order.status = status;
        order.updatedAt = new Date();

        if (status === 'paid') {
            order.completedAt = new Date();
        } else if (status === 'cancelled') {
            order.cancelledAt = new Date();
            order.cancelReason = req.body.cancelReason || 'No reason provided';
        }

        await order.save();

        res.json({ success: true, order });

    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const processPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentMethod, amount, tip = 0, transactionId, cardLastFour, changeGiven = 0 } = req.body;

        const order = await Order.findById(id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.restaurantId.toString() !== req.user.restaurantId.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        if (order.status === 'paid') {
            return res.status(400).json({ message: 'Order already paid' });
        }

        order.payment = {
            method: paymentMethod,
            amount: parseFloat(amount),
            tip: parseFloat(tip),
            transactionId,
            cardLastFour,
            changeGiven: parseFloat(changeGiven),
            processedAt: new Date()
        };

        order.status = 'paid';
        order.completedAt = new Date();
        order.updatedAt = new Date();
        order.paymentProcessedBy = req.user.name;  // Track who processed payment

        await order.save();

        if (order.customerId) {
            const customer = await Customer.findById(order.customerId);
            if (customer) {
                customer.totalSpent += order.totalAmount;
                customer.orderCount += 1;
                customer.lastVisit = new Date();
                await customer.addPoints(order.totalAmount);
            }
        }

        const populatedOrder = await Order.findById(order._id)
            .populate('userId', 'name')
            .populate('customerId', 'name phone email');

        res.json({ success: true, order: populatedOrder });

    } catch (error) {
        console.error('Process payment error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { deleteReason } = req.body;

        const order = await Order.findById(id)
            .populate('userId', 'name')
            .populate('customerId', 'name phone email')
            .populate('items.menuItemId', 'name category');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.restaurantId.toString() !== req.user.restaurantId.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Note: Allowing deletion of all orders including paid ones
        // The deleted order is saved in DeletedOrder collection for audit trail
        
        const deletedOrder = new DeletedOrder({
            originalOrderId: order._id,
            restaurantId: order.restaurantId,
            orderNumber: order.orderNumber,
            userId: order.userId,
            customerId: order.customerId,
            tableNumber: order.tableNumber,
            orderType: order.orderType,
            items: order.items,
            status: order.status,
            subtotal: order.subtotal,
            tax: order.tax,
            discount: order.discount,
            discountType: order.discountType,
            discountReason: order.discountReason,
            totalAmount: order.totalAmount,
            payment: order.payment,
            notes: order.notes,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            employeeName: order.employeeName,
            employeeId: order.employeeId,
            paymentProcessedBy: order.paymentProcessedBy,
            deliveryAddress: order.deliveryAddress,
            estimatedReadyTime: order.estimatedReadyTime,
            actualReadyTime: order.actualReadyTime,
            originalCreatedAt: order.createdAt,
            originalUpdatedAt: order.updatedAt,
            completedAt: order.completedAt,
            cancelledAt: order.cancelledAt,
            cancelReason: order.cancelReason,
            deletedBy: req.user._id,
            deletedByName: req.user.name,
            deleteReason: deleteReason || 'No reason provided'
        });

        await deletedOrder.save();

        await Order.findByIdAndDelete(id);

        res.json({ 
            success: true, 
            message: 'Order deleted successfully and saved to deleted orders collection',
            deletedOrder: {
                _id: deletedOrder._id,
                orderNumber: deletedOrder.orderNumber,
                deletedAt: deletedOrder.deletedAt
            }
        });

    } catch (error) {
        console.error('Delete order error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getDeletedOrders = async (req, res) => {
    try {
        const { startDate, endDate, page = 1, limit = 20 } = req.query;
        
        let query = { restaurantId: req.user.restaurantId };

        if (startDate && endDate) {
            query.deletedAt = { 
                $gte: new Date(startDate), 
                $lte: new Date(endDate) 
            };
        }

        const deletedOrders = await DeletedOrder.find(query)
            .populate('userId', 'name')
            .populate('customerId', 'name phone')
            .populate('deletedBy', 'name')
            .sort({ deletedAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const totalDeletedOrders = await DeletedOrder.countDocuments(query);

        res.json({
            success: true,
            deletedOrders,
            totalPages: Math.ceil(totalDeletedOrders / limit),
            currentPage: page,
            totalDeletedOrders
        });

    } catch (error) {
        console.error('Get deleted orders error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const restoreDeletedOrder = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedOrder = await DeletedOrder.findById(id);
        if (!deletedOrder) {
            return res.status(404).json({ message: 'Deleted order not found' });
        }

        if (deletedOrder.restaurantId.toString() !== req.user.restaurantId.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const existingOrder = await Order.findOne({ orderNumber: deletedOrder.orderNumber });
        if (existingOrder) {
            return res.status(400).json({ 
                message: 'Cannot restore: An order with this order number already exists' 
            });
        }

        const restoredOrder = new Order({
            _id: deletedOrder.originalOrderId,
            restaurantId: deletedOrder.restaurantId,
            orderNumber: deletedOrder.orderNumber,
            userId: deletedOrder.userId,
            customerId: deletedOrder.customerId,
            tableNumber: deletedOrder.tableNumber,
            orderType: deletedOrder.orderType,
            items: deletedOrder.items,
            status: deletedOrder.status,
            subtotal: deletedOrder.subtotal,
            tax: deletedOrder.tax,
            discount: deletedOrder.discount,
            discountType: deletedOrder.discountType,
            discountReason: deletedOrder.discountReason,
            totalAmount: deletedOrder.totalAmount,
            payment: deletedOrder.payment,
            notes: deletedOrder.notes,
            customerName: deletedOrder.customerName,
            customerPhone: deletedOrder.customerPhone,
            employeeName: deletedOrder.employeeName,
            employeeId: deletedOrder.employeeId,
            paymentProcessedBy: deletedOrder.paymentProcessedBy,
            deliveryAddress: deletedOrder.deliveryAddress,
            estimatedReadyTime: deletedOrder.estimatedReadyTime,
            actualReadyTime: deletedOrder.actualReadyTime,
            createdAt: deletedOrder.originalCreatedAt,
            updatedAt: new Date(),
            completedAt: deletedOrder.completedAt,
            cancelledAt: deletedOrder.cancelledAt,
            cancelReason: deletedOrder.cancelReason
        });

        await restoredOrder.save();

        await DeletedOrder.findByIdAndDelete(id);

        res.json({ 
            success: true, 
            message: 'Order restored successfully',
            order: restoredOrder
        });

    } catch (error) {
        console.error('Restore order error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus,
    processPayment,
    deleteOrder,
    getDeletedOrders,
    restoreDeletedOrder
};