const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    restaurantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    pin: {
        type: String,
        required: true,
        length: 4
    },
    role: {
        type: String,
        enum: ['admin', 'manager', 'server', 'chef', 'cashier'],
        default: 'server'
    },
    permissions: [{
        type: String,
        enum: ['view_orders', 'create_orders', 'modify_orders', 'delete_orders', 
                'view_reports', 'manage_menu', 'manage_users', 'process_payments', 
                'void_transactions', 'apply_discounts']
    }],
    activeStatus: {
        type: Boolean,
        default: false
    },
    clockInTimes: [{
        clockIn: Date,
        clockOut: Date,
        hoursWorked: Number
    }],
    wage: {
        type: Number,
        default: 0
    },
    phone: String,
    address: {
        street: String,
        city: String,
        state: String,
        zip: String
    },
    hireDate: {
        type: Date,
        default: Date.now
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', UserSchema);