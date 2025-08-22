const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
    menuItemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MenuItem',
        required: true
    },
    name: String,
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    price: {
        type: Number,
        required: true
    },
    modifiers: [{
        name: String,
        price: Number
    }],
    specialInstructions: String,
    status: {
        type: String,
        enum: ['pending', 'preparing', 'ready', 'served', 'cancelled'],
        default: 'pending'
    },
    sentToKitchen: {
        type: Boolean,
        default: false
    },
    preparedAt: Date
});

const PaymentSchema = new mongoose.Schema({
    method: {
        type: String,
        enum: ['cash', 'credit', 'debit', 'gift_card', 'mobile_payment'],
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    transactionId: String,
    cardLastFour: String,
    changeGiven: Number,
    tip: {
        type: Number,
        default: 0
    },
    processedAt: {
        type: Date,
        default: Date.now
    }
});

const OrderSchema = new mongoose.Schema({
    restaurantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true
    },
    orderNumber: {
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer'
    },
    tableNumber: String,
    orderType: {
        type: String,
        enum: ['dine_in', 'takeout', 'delivery', 'pickup'],
        default: 'dine_in'
    },
    items: [OrderItemSchema],
    status: {
        type: String,
        enum: ['open', 'kitchen', 'ready', 'served', 'paid', 'cancelled', 'refunded'],
        default: 'open'
    },
    subtotal: {
        type: Number,
        required: true
    },
    tax: {
        type: Number,
        required: true
    },
    discount: {
        type: Number,
        default: 0
    },
    discountType: {
        type: String,
        enum: ['percentage', 'fixed', 'coupon']
    },
    discountReason: String,
    totalAmount: {
        type: Number,
        required: true
    },
    payment: PaymentSchema,
    notes: String,
    customerName: String,
    customerPhone: String,
    customerEmail: String,
    customerAddress: {
        street: String,
        city: String,
        state: String,
        zip: String
    },
    employeeName: String,          // Name of employee who took the order
    employeeId: {                  // ID for tracking
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    paymentProcessedBy: String,    // Name of employee who processed payment
    deliveryAddress: {
        street: String,
        city: String,
        state: String,
        zip: String
    },
    estimatedReadyTime: Date,
    actualReadyTime: Date,
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    completedAt: Date,
    cancelledAt: Date,
    cancelReason: String
});

OrderSchema.pre('save', function(next) {
    if (!this.orderNumber) {
        const date = new Date();
        const dateStr = date.getFullYear().toString() + 
                       (date.getMonth() + 1).toString().padStart(2, '0') + 
                       date.getDate().toString().padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        this.orderNumber = `ORD-${dateStr}-${random}`;
    }
    next();
});

module.exports = mongoose.model('Order', OrderSchema);