const mongoose = require('mongoose');

const RestaurantConfigSchema = new mongoose.Schema({
    tenantId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    restaurantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true
    },
    branding: {
        name: {
            type: String,
            required: true
        },
        logo: String,
        favicon: String,
        colors: {
            primary: { type: String, default: '#007bff' },
            secondary: { type: String, default: '#6c757d' },
            accent: { type: String, default: '#28a745' },
            danger: { type: String, default: '#dc3545' },
            warning: { type: String, default: '#ffc107' },
            info: { type: String, default: '#17a2b8' },
            background: { type: String, default: '#ffffff' },
            text: { type: String, default: '#212529' }
        },
        fonts: {
            heading: { type: String, default: 'Inter' },
            body: { type: String, default: 'Inter' }
        },
        customCSS: String
    },
    features: {
        // Core features (always enabled)
        orderManagement: { type: Boolean, default: true },
        paymentProcessing: { type: Boolean, default: true },
        basicReporting: { type: Boolean, default: true },
        
        // Optional features
        loyaltyProgram: { type: Boolean, default: false },
        deliveryManagement: { type: Boolean, default: false },
        kitchenDisplay: { type: Boolean, default: false },
        inventoryManagement: { type: Boolean, default: false },
        tableReservations: { type: Boolean, default: false },
        onlineOrdering: { type: Boolean, default: false },
        staffScheduling: { type: Boolean, default: false },
        advancedAnalytics: { type: Boolean, default: false },
        multiLocation: { type: Boolean, default: false },
        customerFeedback: { type: Boolean, default: false },
        marketingTools: { type: Boolean, default: false },
        qrCodeOrdering: { type: Boolean, default: false },
        splitBilling: { type: Boolean, default: false },
        happyHourPricing: { type: Boolean, default: false }
    },
    settings: {
        // General settings
        currency: { type: String, default: 'GBP' },
        currencySymbol: { type: String, default: '£' },
        timezone: { type: String, default: 'America/New_York' },
        language: { type: String, default: 'en' },
        dateFormat: { type: String, default: 'MM/DD/YYYY' },
        timeFormat: { type: String, default: '12h' },
        
        // Business settings
        taxRate: { type: Number, default: 0.08 },
        tipOptions: [{ type: Number }],
        serviceCharge: { type: Number, default: 0 },
        autoGratuity: {
            enabled: { type: Boolean, default: false },
            percentage: { type: Number, default: 18 },
            minPartySize: { type: Number, default: 6 }
        },
        
        // Order settings
        orderNumberFormat: { type: String, default: 'ORD-{timestamp}-{sequence}' },
        requireTableNumber: { type: Boolean, default: false },
        allowSpecialInstructions: { type: Boolean, default: true },
        maxItemsPerOrder: { type: Number, default: 100 },
        
        // Payment settings
        acceptedPayments: {
            cash: { type: Boolean, default: true },
            credit: { type: Boolean, default: true },
            debit: { type: Boolean, default: true },
            giftCard: { type: Boolean, default: false },
            mobilePayment: { type: Boolean, default: false },
            cryptocurrency: { type: Boolean, default: false }
        },
        
        // Receipt settings
        receiptHeader: String,
        receiptFooter: String,
        showQRCode: { type: Boolean, default: false },
        printKitchenCopy: { type: Boolean, default: true }
    },
    integrations: {
        payment: {
            provider: { 
                type: String, 
                enum: ['stripe', 'square', 'paypal', 'custom', 'none'],
                default: 'none'
            },
            apiKeys: {
                public: String,
                secret: String  // Should be encrypted
            },
            webhookUrl: String
        },
        delivery: {
            provider: {
                type: String,
                enum: ['ubereats', 'doordash', 'grubhub', 'custom', 'none'],
                default: 'none'
            },
            apiKeys: {
                apiKey: String,
                secretKey: String  // Should be encrypted
            }
        },
        accounting: {
            provider: {
                type: String,
                enum: ['quickbooks', 'xero', 'sage', 'custom', 'none'],
                default: 'none'
            },
            apiKeys: {
                clientId: String,
                clientSecret: String  // Should be encrypted
            }
        },
        marketing: {
            emailProvider: {
                type: String,
                enum: ['mailchimp', 'sendgrid', 'custom', 'none'],
                default: 'none'
            },
            smsProvider: {
                type: String,
                enum: ['twilio', 'messagebird', 'custom', 'none'],
                default: 'none'
            }
        }
    },
    workflows: {
        orderFlow: {
            requireApproval: { type: Boolean, default: false },
            approvalThreshold: { type: Number, default: 100 },
            autoSendToKitchen: { type: Boolean, default: true },
            allowModifyAfterSent: { type: Boolean, default: false }
        },
        discounts: {
            maxDiscountPercent: { type: Number, default: 50 },
            requireManagerApproval: { type: Boolean, default: true },
            allowStackingDiscounts: { type: Boolean, default: false },
            customDiscountReasons: [String]
        },
        refunds: {
            allowPartialRefunds: { type: Boolean, default: true },
            requireManagerApproval: { type: Boolean, default: true },
            maxRefundDays: { type: Number, default: 30 }
        }
    },
    subscription: {
        plan: {
            type: String,
            enum: ['starter', 'professional', 'enterprise', 'custom'],
            default: 'starter'
        },
        status: {
            type: String,
            enum: ['active', 'suspended', 'cancelled', 'trial'],
            default: 'trial'
        },
        startDate: {
            type: Date,
            default: Date.now
        },
        expiresAt: Date,
        limits: {
            maxOrders: { type: Number, default: 1000 },
            maxUsers: { type: Number, default: 10 },
            maxLocations: { type: Number, default: 1 },
            maxMenuItems: { type: Number, default: 100 },
            storageGB: { type: Number, default: 5 }
        },
        billing: {
            amount: Number,
            currency: { type: String, default: 'GBP' },
            interval: {
                type: String,
                enum: ['monthly', 'quarterly', 'yearly'],
                default: 'monthly'
            },
            nextBillingDate: Date
        }
    },
    customization: {
        modules: [{
            name: String,
            enabled: Boolean,
            settings: mongoose.Schema.Types.Mixed
        }],
        customFields: [{
            entity: String,  // 'order', 'customer', 'menuItem', etc.
            fieldName: String,
            fieldType: String,
            required: Boolean,
            options: [String]
        }]
    },
    metadata: {
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        lastModifiedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        version: {
            type: Number,
            default: 1
        }
    }
}, {
    timestamps: true
});

// Indexes for performance
RestaurantConfigSchema.index({ tenantId: 1 });
RestaurantConfigSchema.index({ restaurantId: 1 });
RestaurantConfigSchema.index({ 'subscription.status': 1 });

// Methods
RestaurantConfigSchema.methods.isFeatureEnabled = function(featureName) {
    return this.features[featureName] === true;
};

RestaurantConfigSchema.methods.canUseFeature = function(featureName) {
    // Check if feature is enabled and subscription allows it
    if (!this.features[featureName]) return false;
    
    // Check subscription status
    if (this.subscription.status !== 'active' && this.subscription.status !== 'trial') {
        return false;
    }
    
    // Check expiration
    if (this.subscription.expiresAt && this.subscription.expiresAt < new Date()) {
        return false;
    }
    
    return true;
};

RestaurantConfigSchema.methods.checkLimits = function(limitType, currentValue) {
    const limit = this.subscription.limits[limitType];
    if (!limit) return true;
    return currentValue < limit;
};

// Static methods
RestaurantConfigSchema.statics.createDefaultConfig = async function(restaurantId, tenantId) {
    const config = new this({
        tenantId,
        restaurantId,
        branding: {
            name: 'My Restaurant'
        },
        subscription: {
            status: 'trial',
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days trial
        }
    });
    
    return await config.save();
};

module.exports = mongoose.model('RestaurantConfig', RestaurantConfigSchema);