const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ message: 'No token, authorization denied' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('-password');
        
        if (!user) {
            return res.status(401).json({ message: 'Token is not valid' });
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

const pinAuth = async (req, res, next) => {
    try {
        const { pin, restaurantId } = req.body;
        
        if (!pin || !restaurantId) {
            return res.status(400).json({ message: 'PIN and restaurant ID required' });
        }

        const user = await User.findOne({ pin, restaurantId }).select('-password');
        
        if (!user) {
            return res.status(401).json({ message: 'Invalid PIN' });
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const authorize = (permissions) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authenticated' });
        }

        const hasPermission = permissions.some(permission => 
            req.user.permissions.includes(permission) || req.user.role === 'admin'
        );

        if (!hasPermission) {
            return res.status(403).json({ message: 'Insufficient permissions' });
        }

        next();
    };
};

const adminOnly = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};

module.exports = { auth, pinAuth, authorize, adminOnly };