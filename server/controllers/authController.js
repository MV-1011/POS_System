const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const { validationResult } = require('express-validator');

const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '24h' });
};

const register = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, email, password, pin, role, restaurantId, permissions } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const existingPin = await User.findOne({ pin, restaurantId });
        if (existingPin) {
            return res.status(400).json({ message: 'PIN already in use' });
        }

        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant) {
            return res.status(404).json({ message: 'Restaurant not found' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = new User({
            restaurantId,
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            pin,
            role: role || 'server',
            permissions: permissions || ['view_orders', 'create_orders']
        });

        await user.save();

        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                permissions: user.permissions,
                restaurantId: user.restaurantId
            }
        });

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const login = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password } = req.body;

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = generateToken(user._id);

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                permissions: user.permissions,
                restaurantId: user.restaurantId
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const pinLogin = async (req, res) => {
    try {
        const { pin, restaurantId } = req.body;
        
        console.log('=== PIN LOGIN DEBUG ===');
        console.log('Received PIN:', pin);
        console.log('Received Restaurant ID:', restaurantId);
        console.log('PIN type:', typeof pin);
        console.log('Restaurant ID type:', typeof restaurantId);

        if (!pin || !restaurantId) {
            console.log('❌ Missing PIN or restaurant ID');
            return res.status(400).json({ message: 'PIN and restaurant ID required' });
        }

        // Debug: Check all users in database
        const allUsers = await User.find({}, { name: 1, pin: 1, restaurantId: 1 });
        console.log('All users in database:', allUsers.map(u => ({
            name: u.name,
            pin: u.pin,
            pinType: typeof u.pin,
            restaurantId: u.restaurantId.toString(),
            restaurantIdType: typeof u.restaurantId
        })));

        // Try to find user with exact match
        console.log('Searching for user with PIN:', pin, 'and Restaurant ID:', restaurantId);
        const user = await User.findOne({ pin, restaurantId });
        
        if (!user) {
            console.log('❌ No user found with exact match');
            
            // Try to find user with PIN only
            const usersByPin = await User.find({ pin });
            console.log('Users with this PIN (any restaurant):', usersByPin.map(u => ({
                name: u.name,
                restaurantId: u.restaurantId.toString()
            })));
            
            // Try to find users in this restaurant
            const usersInRestaurant = await User.find({ restaurantId });
            console.log('Users in this restaurant:', usersInRestaurant.map(u => ({
                name: u.name,
                pin: u.pin
            })));
            
            return res.status(400).json({ message: 'Invalid PIN' });
        }

        console.log('✅ User found:', {
            name: user.name,
            role: user.role,
            pin: user.pin,
            restaurantId: user.restaurantId.toString()
        });

        user.activeStatus = true;
        await user.save();

        const token = generateToken(user._id);

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                role: user.role,
                permissions: user.permissions,
                restaurantId: user.restaurantId
            }
        });

    } catch (error) {
        console.error('PIN login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const logout = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (user) {
            user.activeStatus = false;
            await user.save();
        }

        res.json({ success: true, message: 'Logged out successfully' });

    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json({ success: true, user });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const clockIn = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        
        if (user.activeStatus) {
            return res.status(400).json({ message: 'Already clocked in' });
        }

        user.activeStatus = true;
        user.clockInTimes.push({
            clockIn: new Date()
        });

        await user.save();
        res.json({ success: true, message: 'Clocked in successfully' });

    } catch (error) {
        console.error('Clock in error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const clockOut = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        
        if (!user.activeStatus) {
            return res.status(400).json({ message: 'Not clocked in' });
        }

        user.activeStatus = false;
        
        const lastClockIn = user.clockInTimes[user.clockInTimes.length - 1];
        if (lastClockIn && !lastClockIn.clockOut) {
            lastClockIn.clockOut = new Date();
            lastClockIn.hoursWorked = (lastClockIn.clockOut - lastClockIn.clockIn) / (1000 * 60 * 60);
        }

        await user.save();
        res.json({ success: true, message: 'Clocked out successfully' });

    } catch (error) {
        console.error('Clock out error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    register,
    login,
    pinLogin,
    logout,
    getProfile,
    clockIn,
    clockOut
};