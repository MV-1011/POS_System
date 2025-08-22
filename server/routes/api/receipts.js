const express = require('express');
const router = express.Router();
const { auth } = require('../../middleware/auth');
const Order = require('../../models/Order');
const Restaurant = require('../../models/Restaurant');
const emailService = require('../../services/emailService');

// @route   POST /api/receipts/email
// @desc    Email receipt to customer (Admin only)
// @access  Private (Admin/Manager only)
router.post('/email', auth, async (req, res) => {
    try {
        // Check if user is admin or manager
        if (!['admin', 'manager'].includes(req.user.role)) {
            return res.status(403).json({ 
                message: 'Access denied. Admin or Manager role required.' 
            });
        }

        const { orderId, recipientEmail, pdfData } = req.body;

        if (!orderId || !recipientEmail || !pdfData) {
            return res.status(400).json({ 
                message: 'Order ID, recipient email, and PDF data are required' 
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(recipientEmail)) {
            return res.status(400).json({ 
                message: 'Invalid email format' 
            });
        }

        // Get order details
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Check if order belongs to user's restaurant
        if (order.restaurantId.toString() !== req.user.restaurantId.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Get restaurant information
        const restaurant = await Restaurant.findById(req.user.restaurantId);

        // Convert base64 PDF data to buffer
        const pdfBuffer = Buffer.from(pdfData, 'base64');

        // Prepare order data for email
        const orderData = {
            orderNumber: order.orderNumber,
            customerName: order.customerName,
            tableNumber: order.tableNumber,
            totalAmount: order.totalAmount,
            createdAt: order.createdAt,
            employeeName: order.employeeName,
            orderType: order.orderType,
            items: order.items
        };

        // Prepare restaurant info
        const restaurantInfo = {
            name: restaurant?.name || 'Restaurant POS',
            email: restaurant?.email || process.env.RESTAURANT_EMAIL || 'noreply@restaurant.com',
            phone: restaurant?.phone || '(555) 123-4567'
        };

        // Send email
        const result = await emailService.sendReceiptEmail(
            orderData,
            pdfBuffer,
            recipientEmail,
            restaurantInfo
        );

        res.json({
            success: true,
            message: 'Receipt sent successfully',
            messageId: result.messageId,
            previewUrl: result.previewUrl // For development testing
        });

    } catch (error) {
        console.error('Error sending receipt email:', error);
        res.status(500).json({ 
            message: 'Failed to send receipt email',
            error: error.message 
        });
    }
});

// @route   GET /api/receipts/test-email
// @desc    Test email configuration (Admin only)
// @access  Private (Admin only)
router.get('/test-email', auth, async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ 
                message: 'Access denied. Admin role required.' 
            });
        }

        const isReady = await emailService.testConnection();
        
        res.json({
            success: true,
            emailServiceReady: isReady,
            message: isReady ? 'Email service is configured correctly' : 'Email service configuration issue'
        });

    } catch (error) {
        res.status(500).json({ 
            message: 'Error testing email service',
            error: error.message 
        });
    }
});

module.exports = router;