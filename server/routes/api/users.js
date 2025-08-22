const express = require('express');
const router = express.Router();
const { auth, adminOnly } = require('../../middleware/auth');
const User = require('../../models/User');

router.get('/', auth, adminOnly, async (req, res) => {
    try {
        const users = await User.find({ restaurantId: req.user.restaurantId }).select('-password');
        res.json({ success: true, users });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;