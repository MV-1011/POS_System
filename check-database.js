const mongoose = require('mongoose');
const Restaurant = require('./server/models/Restaurant');
const User = require('./server/models/User');

const checkDatabase = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect('mongodb://localhost:27017/pos_system');
        console.log('Connected to MongoDB');

        // Check restaurants
        console.log('\n=== RESTAURANTS ===');
        const restaurants = await Restaurant.find({}, { _id: 1, name: 1 });
        restaurants.forEach(restaurant => {
            console.log(`ID: ${restaurant._id}, Name: ${restaurant.name}`);
        });

        // Check users with their PINs and restaurant associations
        console.log('\n=== USERS ===');
        const users = await User.find({}, { _id: 1, name: 1, email: 1, pin: 1, restaurantId: 1, role: 1 });
        users.forEach(user => {
            console.log(`Name: ${user.name}, Email: ${user.email}, PIN: ${user.pin}, Role: ${user.role}, RestaurantID: ${user.restaurantId}`);
        });

        // Check if the hardcoded restaurant ID exists
        console.log('\n=== HARDCODED RESTAURANT ID CHECK ===');
        const hardcodedId = '68a0524f437080badcd065ed';
        const restaurant = await Restaurant.findById(hardcodedId);
        if (restaurant) {
            console.log(`✅ Hardcoded restaurant ID ${hardcodedId} exists: ${restaurant.name}`);
        } else {
            console.log(`❌ Hardcoded restaurant ID ${hardcodedId} NOT FOUND`);
            if (restaurants.length > 0) {
                console.log(`💡 Suggested restaurant ID: ${restaurants[0]._id}`);
            }
        }

        // Check users for the hardcoded restaurant ID
        console.log('\n=== USERS FOR HARDCODED RESTAURANT ID ===');
        const usersForRestaurant = await User.find({ restaurantId: hardcodedId }, { name: 1, pin: 1, role: 1 });
        if (usersForRestaurant.length > 0) {
            console.log(`Found ${usersForRestaurant.length} users for restaurant ID ${hardcodedId}:`);
            usersForRestaurant.forEach(user => {
                console.log(`  - ${user.name} (${user.role}): PIN ${user.pin}`);
            });
        } else {
            console.log(`No users found for restaurant ID ${hardcodedId}`);
        }

    } catch (error) {
        console.error('Database check failed:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('\nDisconnected from MongoDB');
    }
};

checkDatabase();