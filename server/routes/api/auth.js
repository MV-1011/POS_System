const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { auth } = require('../../middleware/auth');
const {
    register,
    login,
    pinLogin,
    logout,
    getProfile,
    clockIn,
    clockOut
} = require('../../controllers/authController');

const registerValidation = [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('pin').isLength({ min: 4, max: 4 }).withMessage('PIN must be exactly 4 digits'),
    body('restaurantId').isMongoId().withMessage('Valid restaurant ID required')
];

const loginValidation = [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
];

const pinLoginValidation = [
    body('pin').isLength({ min: 4, max: 4 }).withMessage('PIN must be exactly 4 digits'),
    body('restaurantId').isMongoId().withMessage('Valid restaurant ID required')
];

router.post('/register', registerValidation, register);

router.post('/login', loginValidation, login);

router.post('/pin-login', pinLoginValidation, pinLogin);

router.post('/logout', auth, logout);

router.get('/profile', auth, getProfile);

router.post('/clock-in', auth, clockIn);

router.post('/clock-out', auth, clockOut);

module.exports = router;