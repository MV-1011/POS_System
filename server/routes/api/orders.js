const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { auth, authorize } = require('../../middleware/auth');
const {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus,
    processPayment,
    deleteOrder,
    getDeletedOrders,
    restoreDeletedOrder
} = require('../../controllers/orderController');

const orderValidation = [
    body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    body('items.*.menuItemId').isMongoId().withMessage('Valid menu item ID required'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('orderType').optional().isIn(['dine_in', 'takeout', 'delivery', 'pickup']).withMessage('Invalid order type')
];

router.post('/', 
    auth, 
    authorize(['create_orders']), 
    orderValidation, 
    createOrder
);

router.get('/', 
    auth, 
    authorize(['view_orders']), 
    getOrders
);

router.get('/:id', 
    auth, 
    authorize(['view_orders']), 
    getOrderById
);

router.put('/:id/status', 
    auth, 
    authorize(['modify_orders']), 
    [body('status').isIn(['open', 'kitchen', 'ready', 'served', 'paid', 'cancelled']).withMessage('Invalid status')],
    updateOrderStatus
);

router.post('/:id/payment', 
    auth, 
    authorize(['process_payments']), 
    [
        body('paymentMethod').isIn(['cash', 'credit', 'debit', 'gift_card', 'mobile_payment']).withMessage('Invalid payment method'),
        body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number')
    ],
    processPayment
);

router.delete('/:id', 
    auth, 
    deleteOrder
);

router.get('/deleted/list', 
    auth, 
    authorize(['view_deleted_orders']), 
    getDeletedOrders
);

router.post('/deleted/:id/restore', 
    auth, 
    authorize(['restore_orders']), 
    restoreDeletedOrder
);

module.exports = router;