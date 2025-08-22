const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Restaurant = require('../models/Restaurant');
const User = require('../models/User');
const MenuItem = require('../models/MenuItem');

const seedData = async () => {
    try {
        // Clear existing data
        await Restaurant.deleteMany({});
        await User.deleteMany({});
        await MenuItem.deleteMany({});

        console.log('Cleared existing data');

        // Create restaurant
        const restaurant = new Restaurant({
            name: 'Demo Restaurant',
            address: {
                street: '123 Main Street',
                city: 'Anytown',
                state: 'CA',
                zip: '12345',
                country: 'USA'
            },
            phone: '(555) 123-4567',
            email: 'info@demorestaurant.com',
            settings: {
                taxRate: 0.08,
                currency: 'GBP',
                hours: {
                    monday: { open: '11:00', close: '22:00' },
                    tuesday: { open: '11:00', close: '22:00' },
                    wednesday: { open: '11:00', close: '22:00' },
                    thursday: { open: '11:00', close: '22:00' },
                    friday: { open: '11:00', close: '23:00' },
                    saturday: { open: '11:00', close: '23:00' },
                    sunday: { open: '12:00', close: '21:00' }
                }
            }
        });

        await restaurant.save();
        console.log('Created restaurant');

        // Create admin user
        const hashedPassword = await bcrypt.hash('password123', 10);
        const adminUser = new User({
            restaurantId: restaurant._id,
            name: 'Admin User',
            email: 'admin@restaurant.com',
            password: hashedPassword,
            pin: '1234',
            role: 'admin',
            permissions: ['view_orders', 'create_orders', 'modify_orders', 'delete_orders', 
                         'view_reports', 'manage_menu', 'manage_users', 'process_payments', 
                         'void_transactions', 'apply_discounts']
        });

        await adminUser.save();
        console.log('Created admin user');

        // Create server user
        const serverUser = new User({
            restaurantId: restaurant._id,
            name: 'Server Jane',
            email: 'server@restaurant.com',
            password: hashedPassword,
            pin: '5678',
            role: 'server',
            permissions: ['view_orders', 'create_orders', 'process_payments']
        });

        await serverUser.save();
        console.log('Created server user');

        // Create menu items
        const menuItems = [
            // Appetizers
            {
                restaurantId: restaurant._id,
                name: 'Buffalo Wings',
                description: 'Crispy chicken wings tossed in buffalo sauce',
                category: 'appetizer',
                price: 12.99,
                cost: 5.50,
                image: '/images/menu/buffalo-wings.jpg',
                preparationTime: 15,
                isPopular: true,
                spicyLevel: 3,
                modifiers: [
                    { name: 'Extra Sauce', price: 1.00, modifierType: 'add' },
                    { name: 'Mild Sauce', price: 0, modifierType: 'substitute' },
                    { name: 'Extra Hot', price: 0, modifierType: 'substitute' }
                ],
                tags: ['spicy', 'popular']
            },
            {
                restaurantId: restaurant._id,
                name: 'Mozzarella Sticks',
                description: 'Golden fried mozzarella served with marinara',
                category: 'appetizer',
                price: 8.99,
                cost: 3.25,
                image: '/images/menu/mozzarella-sticks.jpg',
                preparationTime: 12,
                modifiers: [
                    { name: 'Extra Marinara', price: 1.50, modifierType: 'add' }
                ]
            },
            {
                restaurantId: restaurant._id,
                name: 'Caesar Salad',
                description: 'Romaine lettuce, parmesan, croutons, caesar dressing',
                category: 'appetizer',
                price: 9.99,
                cost: 4.00,
                image: '/images/menu/caesar-salad.jpg',
                preparationTime: 8,
                modifiers: [
                    { name: 'Add Chicken', price: 4.00, modifierType: 'add' },
                    { name: 'Add Shrimp', price: 6.00, modifierType: 'add' },
                    { name: 'No Croutons', price: 0, modifierType: 'remove' }
                ]
            },

            // Entrees
            {
                restaurantId: restaurant._id,
                name: 'Classic Cheeseburger',
                description: 'Beef patty, cheese, lettuce, tomato, onion, pickles',
                category: 'entree',
                price: 15.99,
                cost: 7.50,
                image: '/images/menu/cheeseburger.jpg',
                preparationTime: 20,
                isPopular: true,
                modifiers: [
                    { name: 'Add Bacon', price: 2.50, modifierType: 'add' },
                    { name: 'Add Avocado', price: 2.00, modifierType: 'add' },
                    { name: 'No Onions', price: 0, modifierType: 'remove' },
                    { name: 'No Pickles', price: 0, modifierType: 'remove' },
                    { name: 'Extra Cheese', price: 1.50, modifierType: 'add' }
                ],
                tags: ['popular', 'classic']
            },
            {
                restaurantId: restaurant._id,
                name: 'Grilled Salmon',
                description: 'Atlantic salmon with lemon butter, rice, vegetables',
                category: 'entree',
                price: 22.99,
                cost: 12.00,
                image: '/images/menu/grilled-salmon.jpg',
                preparationTime: 25,
                modifiers: [
                    { name: 'Extra Lemon', price: 0, modifierType: 'add' },
                    { name: 'No Rice', price: 0, modifierType: 'remove' },
                    { name: 'Substitute Potato', price: 2.00, modifierType: 'substitute' }
                ],
                tags: ['healthy', 'seafood']
            },
            {
                restaurantId: restaurant._id,
                name: 'Chicken Alfredo',
                description: 'Grilled chicken breast over fettuccine with alfredo sauce',
                category: 'entree',
                price: 18.99,
                cost: 8.75,
                image: '/images/menu/chicken-alfredo.jpg',
                preparationTime: 22,
                isPopular: true,
                modifiers: [
                    { name: 'Extra Chicken', price: 4.00, modifierType: 'add' },
                    { name: 'Extra Sauce', price: 1.50, modifierType: 'add' },
                    { name: 'Add Broccoli', price: 2.00, modifierType: 'add' }
                ]
            },
            {
                restaurantId: restaurant._id,
                name: 'BBQ Ribs',
                description: 'Half rack of baby back ribs with BBQ sauce',
                category: 'entree',
                price: 24.99,
                cost: 11.50,
                image: '/images/menu/bbq-ribs.jpg',
                preparationTime: 35,
                modifiers: [
                    { name: 'Full Rack', price: 12.00, modifierType: 'substitute' },
                    { name: 'Extra BBQ Sauce', price: 1.00, modifierType: 'add' },
                    { name: 'Dry Rub', price: 0, modifierType: 'substitute' }
                ],
                tags: ['BBQ', 'popular']
            },

            // Sides
            {
                restaurantId: restaurant._id,
                name: 'French Fries',
                description: 'Crispy golden french fries',
                category: 'side',
                price: 4.99,
                cost: 1.50,
                image: '/images/menu/french-fries.jpg',
                preparationTime: 8,
                modifiers: [
                    { name: 'Cheese Sauce', price: 2.00, modifierType: 'add' },
                    { name: 'Bacon Bits', price: 1.50, modifierType: 'add' }
                ]
            },
            {
                restaurantId: restaurant._id,
                name: 'Onion Rings',
                description: 'Beer battered onion rings',
                category: 'side',
                price: 6.99,
                cost: 2.25,
                preparationTime: 10
            },
            {
                restaurantId: restaurant._id,
                name: 'Coleslaw',
                description: 'Fresh cabbage slaw with creamy dressing',
                category: 'side',
                price: 3.99,
                cost: 1.25,
                preparationTime: 5
            },

            // Beverages
            {
                restaurantId: restaurant._id,
                name: 'Coca Cola',
                description: 'Classic Coca Cola',
                category: 'beverage',
                price: 2.99,
                cost: 0.75,
                image: '/images/menu/coca-cola.jpg',
                preparationTime: 2,
                modifiers: [
                    { name: 'No Ice', price: 0, modifierType: 'remove' },
                    { name: 'Extra Ice', price: 0, modifierType: 'add' }
                ]
            },
            {
                restaurantId: restaurant._id,
                name: 'Iced Tea',
                description: 'Fresh brewed iced tea',
                category: 'beverage',
                price: 2.49,
                cost: 0.50,
                image: '/images/menu/iced-tea.jpg',
                preparationTime: 2,
                modifiers: [
                    { name: 'Sweet Tea', price: 0, modifierType: 'substitute' },
                    { name: 'Lemon', price: 0, modifierType: 'add' }
                ]
            },
            {
                restaurantId: restaurant._id,
                name: 'Coffee',
                description: 'Fresh brewed coffee',
                category: 'beverage',
                price: 2.99,
                cost: 0.60,
                image: '/images/menu/coffee.jpg',
                preparationTime: 3,
                modifiers: [
                    { name: 'Decaf', price: 0, modifierType: 'substitute' },
                    { name: 'Extra Cream', price: 0.50, modifierType: 'add' }
                ]
            },

            // Desserts
            {
                restaurantId: restaurant._id,
                name: 'Chocolate Cake',
                description: 'Rich chocolate layer cake with fudge frosting',
                category: 'dessert',
                price: 7.99,
                cost: 3.00,
                image: '/images/menu/chocolate-cake.jpg',
                preparationTime: 5,
                modifiers: [
                    { name: 'Ice Cream Scoop', price: 2.00, modifierType: 'add' },
                    { name: 'Extra Frosting', price: 1.00, modifierType: 'add' }
                ]
            },
            {
                restaurantId: restaurant._id,
                name: 'Apple Pie',
                description: 'Traditional apple pie with cinnamon',
                category: 'dessert',
                price: 6.99,
                cost: 2.50,
                image: '/images/menu/apple-pie.jpg',
                preparationTime: 8,
                modifiers: [
                    { name: 'A la Mode', price: 2.50, modifierType: 'add' },
                    { name: 'Warm', price: 0, modifierType: 'add' }
                ]
            }
        ];

        await MenuItem.insertMany(menuItems);
        console.log('Created menu items');

        console.log('Seed data created successfully!');
        console.log('Restaurant ID:', restaurant._id);
        console.log('Admin credentials: admin@restaurant.com / password123 / PIN: 1234');
        console.log('Server credentials: server@restaurant.com / password123 / PIN: 5678');

    } catch (error) {
        console.error('Error seeding data:', error);
    }
};

module.exports = seedData;