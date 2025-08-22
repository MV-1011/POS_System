const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { auth, authorize } = require('../../middleware/auth');
const {
    getMenuItems,
    getMenuItemById,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleAvailability,
    getCategories,
    getPopularItems
} = require('../../controllers/menuController');

const menuItemValidation = [
    body('name').notEmpty().withMessage('Name is required'),
    body('category').isIn(['appetizer', 'entree', 'dessert', 'beverage', 'side', 'special', 'combo']).withMessage('Invalid category'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('cost').optional().isFloat({ min: 0 }).withMessage('Cost must be a positive number'),
    body('preparationTime').optional().isInt({ min: 1 }).withMessage('Preparation time must be at least 1 minute'),
    body('spicyLevel').optional().isInt({ min: 0, max: 5 }).withMessage('Spicy level must be between 0 and 5')
];

router.get('/', auth, getMenuItems);

router.get('/categories', auth, getCategories);

router.get('/popular', auth, getPopularItems);

router.get('/:id', auth, getMenuItemById);

router.post('/', 
    auth, 
    authorize(['manage_menu']), 
    menuItemValidation, 
    createMenuItem
);

router.put('/:id', 
    auth, 
    authorize(['manage_menu']), 
    menuItemValidation, 
    updateMenuItem
);

router.patch('/:id/toggle-availability', 
    auth, 
    authorize(['manage_menu']), 
    toggleAvailability
);

router.delete('/:id', 
    auth, 
    authorize(['manage_menu']), 
    deleteMenuItem
);

module.exports = router;