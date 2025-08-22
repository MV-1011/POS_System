const mongoose = require('mongoose');

const ModifierSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        default: 0
    },
    modifierType: {
        type: String,
        enum: ['add', 'remove', 'substitute'],
        default: 'add'
    },
    category: String,
    isAvailable: {
        type: Boolean,
        default: true
    }
});

const MenuItemSchema = new mongoose.Schema({
    restaurantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    description: String,
    category: {
        type: String,
        required: true,
        enum: ['appetizer', 'entree', 'dessert', 'beverage', 'side', 'special', 'combo']
    },
    price: {
        type: Number,
        required: true
    },
    cost: {
        type: Number,
        default: 0
    },
    image: String,
    ingredients: [String],
    allergens: [String],
    nutritionInfo: {
        calories: Number,
        protein: Number,
        carbs: Number,
        fat: Number,
        sodium: Number
    },
    preparationTime: {
        type: Number,
        default: 15
    },
    modifiers: [ModifierSchema],
    isAvailable: {
        type: Boolean,
        default: true
    },
    isPopular: {
        type: Boolean,
        default: false
    },
    spicyLevel: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
    },
    tags: [String],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('MenuItem', MenuItemSchema);