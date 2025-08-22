const express = require('express');
const router = express.Router();
const { auth } = require('../../middleware/auth');
const Restaurant = require('../../models/Restaurant');

router.get('/:id', auth, async (req, res) => {
    try {
        const restaurant = await Restaurant.findById(req.params.id);
        if (!restaurant) {
            return res.status(404).json({ message: 'Restaurant not found' });
        }
        res.json({ success: true, restaurant });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;