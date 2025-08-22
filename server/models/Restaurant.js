const mongoose = require('mongoose');

const RestaurantSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    address: {
        street: String,
        city: String,
        state: String,
        zip: String,
        country: String
    },
    phone: {
        type: String,
        required: true
    },
    email: String,
    isActive: {
        type: Boolean,
        default: true
    },
    settings: {
        taxRate: {
            type: Number,
            default: 0.08
        },
        currency: {
            type: String,
            default: 'GBP'
        },
        hours: {
            monday: { open: String, close: String },
            tuesday: { open: String, close: String },
            wednesday: { open: String, close: String },
            thursday: { open: String, close: String },
            friday: { open: String, close: String },
            saturday: { open: String, close: String },
            sunday: { open: String, close: String }
        },
        printSettings: {
            kitchenPrinter: String,
            receiptPrinter: String,
            autoPrintKitchen: { type: Boolean, default: true },
            autoPrintReceipt: { type: Boolean, default: true }
        }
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

module.exports = mongoose.model('Restaurant', RestaurantSchema);