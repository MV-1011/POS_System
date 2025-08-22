const express = require('express');
const router = express.Router();
const { auth } = require('../../middleware/auth');
const Customer = require('../../models/Customer');

router.get('/', auth, async (req, res) => {
    try {
        const customers = await Customer.find({ restaurantId: req.user.restaurantId });
        res.json({ success: true, customers });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;