const mongoose = require('mongoose');

const CustomerSchema = new mongoose.Schema({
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
        lowercase: true,
        sparse: true
    },
    phone: {
        type: String,
        required: true
    },
    address: {
        street: String,
        city: String,
        state: String,
        zip: String
    },
    loyaltyPoints: {
        type: Number,
        default: 0
    },
    loyaltyTier: {
        type: String,
        enum: ['bronze', 'silver', 'gold', 'platinum'],
        default: 'bronze'
    },
    totalSpent: {
        type: Number,
        default: 0
    },
    orderCount: {
        type: Number,
        default: 0
    },
    favoriteItems: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MenuItem'
    }],
    orderHistory: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order'
    }],
    preferences: {
        allergies: [String],
        dietaryRestrictions: [String],
        preferredPaymentMethod: String,
        receivePromotions: {
            type: Boolean,
            default: true
        },
        receiveTextAlerts: {
            type: Boolean,
            default: false
        }
    },
    birthday: Date,
    notes: String,
    lastVisit: Date,
    firstVisit: {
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

CustomerSchema.methods.addPoints = function(amount) {
    this.loyaltyPoints += Math.floor(amount);
    
    if (this.loyaltyPoints >= 5000) {
        this.loyaltyTier = 'platinum';
    } else if (this.loyaltyPoints >= 2500) {
        this.loyaltyTier = 'gold';
    } else if (this.loyaltyPoints >= 1000) {
        this.loyaltyTier = 'silver';
    }
    
    return this.save();
};

module.exports = mongoose.model('Customer', CustomerSchema);