const mongoose = require('mongoose');
require('dotenv').config();

const seedData = require('./utils/seedData');
const Order = require('./models/Order');
const Restaurant = require('./models/Restaurant');
const User = require('./models/User');
const MenuItem = require('./models/MenuItem');

const createSampleOrders = async () => {
    try {
        console.log('Creating sample orders for testing...');
        
        // Get restaurant and users
        const restaurant = await Restaurant.findOne();
        const adminUser = await User.findOne({ role: 'admin' });
        const serverUser = await User.findOne({ role: 'server' });
        const menuItems = await MenuItem.find().limit(5);
        
        if (!restaurant || !adminUser || !serverUser || menuItems.length === 0) {
            console.log('Required data not found. Run seed data first.');
            return;
        }
        
        console.log(`Restaurant ID: ${restaurant._id}`);
        console.log(`Found ${menuItems.length} menu items`);
        
        // Clear existing orders
        await Order.deleteMany({});
        
        // Create orders for different dates to test reports
        const orders = [];
        const today = new Date();
        
        // Create orders for the last 7 days
        for (let i = 0; i < 7; i++) {
            const orderDate = new Date(today);
            orderDate.setDate(today.getDate() - i);
            
            // Create 2-5 orders per day
            const ordersPerDay = Math.floor(Math.random() * 4) + 2;
            
            for (let j = 0; j < ordersPerDay; j++) {
                const randomHour = Math.floor(Math.random() * 12) + 9; // 9 AM to 8 PM
                const randomMinute = Math.floor(Math.random() * 60);
                
                orderDate.setHours(randomHour, randomMinute, 0, 0);
                
                // Select random menu items
                const orderItems = [];
                const numItems = Math.floor(Math.random() * 3) + 1; // 1-3 items
                
                let subtotal = 0;
                for (let k = 0; k < numItems; k++) {
                    const randomItem = menuItems[Math.floor(Math.random() * menuItems.length)];
                    const quantity = Math.floor(Math.random() * 2) + 1; // 1-2 quantity
                    const itemTotal = randomItem.price * quantity;
                    
                    orderItems.push({
                        menuItemId: randomItem._id,
                        name: randomItem.name,
                        price: randomItem.price,
                        quantity: quantity,
                        modifiers: [],
                        specialInstructions: ''
                    });
                    
                    subtotal += itemTotal;
                }
                
                const tax = subtotal * 0.08; // 8% tax
                const tip = Math.floor(Math.random() * 10) + 2; // $2-12 tip
                const totalAmount = subtotal + tax + tip;
                
                const assignedUser = Math.random() > 0.5 ? adminUser : serverUser;
                
                const order = {
                    restaurantId: restaurant._id,
                    orderNumber: `ORD${Date.now()}${Math.floor(Math.random() * 1000)}`,
                    userId: assignedUser._id,
                    employeeId: assignedUser._id,
                    orderType: ['dine_in', 'takeout', 'delivery'][Math.floor(Math.random() * 3)],
                    tableNumber: Math.floor(Math.random() * 20) + 1,
                    customerName: `Customer ${j + 1}`,
                    employeeName: assignedUser.name,
                    items: orderItems,
                    subtotal: subtotal,
                    tax: tax,
                    discount: 0,
                    totalAmount: totalAmount,
                    status: 'paid',
                    payment: {
                        method: ['cash', 'credit', 'debit'][Math.floor(Math.random() * 3)],
                        amount: totalAmount,
                        tip: tip,
                        transactionId: `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`,
                        processedAt: new Date(orderDate)
                    },
                    paymentProcessedBy: assignedUser.name,
                    createdAt: new Date(orderDate),
                    updatedAt: new Date(orderDate)
                };
                
                orders.push(order);
            }
        }
        
        // Insert all orders
        await Order.insertMany(orders);
        console.log(`Created ${orders.length} sample orders`);
        
        // Print some statistics
        const totalSales = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const totalOrders = orders.length;
        const avgOrderValue = totalSales / totalOrders;
        
        console.log('\n📊 Sample Data Statistics:');
        console.log(`Total Orders: ${totalOrders}`);
        console.log(`Total Sales: $${totalSales.toFixed(2)}`);
        console.log(`Average Order Value: $${avgOrderValue.toFixed(2)}`);
        console.log('\n✅ You can now test the report generation functionality!');
        console.log('\n🔑 Login credentials:');
        console.log('Admin: admin@restaurant.com / password123 / PIN: 1234');
        console.log('Server: server@restaurant.com / password123 / PIN: 5678');
        
    } catch (error) {
        console.error('Error creating sample orders:', error);
    }
};

const main = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');
        
        // Run seed data first
        await seedData();
        
        // Then create sample orders
        await createSampleOrders();
        
        console.log('\n🎉 Database setup complete!');
        process.exit(0);
        
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

main();