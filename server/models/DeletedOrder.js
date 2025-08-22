const mongoose = require('mongoose');

const DeletedOrderItemSchema = new mongoose.Schema({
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

const DeletedPaymentSchema = new mongoose.Schema({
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

const DeletedOrderSchema = new mongoose.Schema({
    originalOrderId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    restaurantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true
    },
    orderNumber: {
        type: String,
        required: true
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
    items: [DeletedOrderItemSchema],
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
    payment: DeletedPaymentSchema,
    notes: String,
    customerName: String,
    customerPhone: String,
    employeeName: String,
    employeeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    paymentProcessedBy: String,
    deliveryAddress: {
        street: String,
        city: String,
        state: String,
        zip: String
    },
    estimatedReadyTime: Date,
    actualReadyTime: Date,
    originalCreatedAt: Date,
    originalUpdatedAt: Date,
    completedAt: Date,
    cancelledAt: Date,
    cancelReason: String,
    deletedAt: {
        type: Date,
        default: Date.now
    },
    deletedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    deletedByName: String,
    deleteReason: String
});

DeletedOrderSchema.index({ restaurantId: 1, deletedAt: -1 });
DeletedOrderSchema.index({ originalOrderId: 1 });
DeletedOrderSchema.index({ orderNumber: 1 });

module.exports = mongoose.model('DeletedOrder', DeletedOrderSchema);