const MenuItem = require('../models/MenuItem');
const { validationResult } = require('express-validator');

const getMenuItems = async (req, res) => {
    try {
        const { category, isAvailable, search, page = 1, limit = 50 } = req.query;
        
        let query = { restaurantId: req.user.restaurantId };

        if (category) {
            query.category = category;
        }

        if (isAvailable !== undefined) {
            query.isAvailable = isAvailable === 'true';
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        const menuItems = await MenuItem.find(query)
            .sort({ category: 1, name: 1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const totalItems = await MenuItem.countDocuments(query);

        res.json({
            success: true,
            items: menuItems,
            totalPages: Math.ceil(totalItems / limit),
            currentPage: page,
            totalItems
        });

    } catch (error) {
        console.error('Get menu items error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getMenuItemById = async (req, res) => {
    try {
        const menuItem = await MenuItem.findById(req.params.id);

        if (!menuItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        if (menuItem.restaurantId.toString() !== req.user.restaurantId.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json({ success: true, item: menuItem });

    } catch (error) {
        console.error('Get menu item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const createMenuItem = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const {
            name,
            description,
            category,
            price,
            cost,
            image,
            ingredients,
            allergens,
            nutritionInfo,
            preparationTime,
            modifiers,
            spicyLevel,
            tags
        } = req.body;

        const menuItem = new MenuItem({
            restaurantId: req.user.restaurantId,
            name,
            description,
            category,
            price: parseFloat(price),
            cost: parseFloat(cost) || 0,
            image,
            ingredients: ingredients || [],
            allergens: allergens || [],
            nutritionInfo: nutritionInfo || {},
            preparationTime: preparationTime || 15,
            modifiers: modifiers || [],
            spicyLevel: spicyLevel || 0,
            tags: tags || []
        });

        await menuItem.save();

        res.status(201).json({
            success: true,
            item: menuItem
        });

    } catch (error) {
        console.error('Create menu item error:', error);
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Menu item with this name already exists' });
        }
        res.status(500).json({ message: 'Server error' });
    }
};

const updateMenuItem = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { id } = req.params;
        const updates = req.body;

        const menuItem = await MenuItem.findById(id);
        if (!menuItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        if (menuItem.restaurantId.toString() !== req.user.restaurantId.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        Object.keys(updates).forEach(key => {
            if (updates[key] !== undefined) {
                menuItem[key] = updates[key];
            }
        });

        menuItem.updatedAt = new Date();
        await menuItem.save();

        res.json({ success: true, item: menuItem });

    } catch (error) {
        console.error('Update menu item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteMenuItem = async (req, res) => {
    try {
        const { id } = req.params;

        const menuItem = await MenuItem.findById(id);
        if (!menuItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        if (menuItem.restaurantId.toString() !== req.user.restaurantId.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        await MenuItem.findByIdAndDelete(id);
        res.json({ success: true, message: 'Menu item deleted successfully' });

    } catch (error) {
        console.error('Delete menu item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const toggleAvailability = async (req, res) => {
    try {
        const { id } = req.params;

        const menuItem = await MenuItem.findById(id);
        if (!menuItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        if (menuItem.restaurantId.toString() !== req.user.restaurantId.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        menuItem.isAvailable = !menuItem.isAvailable;
        menuItem.updatedAt = new Date();
        await menuItem.save();

        res.json({ 
            success: true, 
            item: menuItem,
            message: `Menu item ${menuItem.isAvailable ? 'enabled' : 'disabled'}` 
        });

    } catch (error) {
        console.error('Toggle availability error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getCategories = async (req, res) => {
    try {
        const categories = await MenuItem.distinct('category', { 
            restaurantId: req.user.restaurantId,
            isAvailable: true 
        });

        res.json({ success: true, categories });

    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getPopularItems = async (req, res) => {
    try {
        const popularItems = await MenuItem.find({ 
            restaurantId: req.user.restaurantId,
            isPopular: true,
            isAvailable: true
        }).limit(10);

        res.json({ success: true, items: popularItems });

    } catch (error) {
        console.error('Get popular items error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getMenuItems,
    getMenuItemById,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleAvailability,
    getCategories,
    getPopularItems
};