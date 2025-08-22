const mongoose = require('mongoose');
const Restaurant = require('./models/Restaurant');
const User = require('./models/User');
require('dotenv').config();

const verifyActualDatabase = async () => {
    try {
        // Use the same connection string as the server
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB Atlas');
        
        // Check current restaurant
        const restaurants = await Restaurant.find({});
        console.log(`\n📊 Found ${restaurants.length} restaurants:`);
        restaurants.forEach(restaurant => {
            console.log(`   ID: ${restaurant._id}`);
            console.log(`   Name: ${restaurant.name}`);
        });
        
        // Check users
        const users = await User.find({});
        console.log(`\n👥 Found ${users.length} users:`);
        users.forEach(user => {
            console.log(`   Name: ${user.name}`);
            console.log(`   PIN: ${user.pin} (type: ${typeof user.pin})`);
            console.log(`   Restaurant ID: ${user.restaurantId} (type: ${typeof user.restaurantId})`);
            console.log(`   Role: ${user.role}`);
            console.log('   ---');
        });
        
        // Check the hardcoded restaurant ID from frontend
        const hardcodedId = '68a0524f437080badcd065ed';
        console.log(`\n🔍 Checking hardcoded restaurant ID: ${hardcodedId}`);
        
        try {
            const restaurant = await Restaurant.findById(hardcodedId);
            if (restaurant) {
                console.log(`✅ Restaurant found: ${restaurant.name}`);
                
                const usersForRestaurant = await User.find({ restaurantId: hardcodedId });
                console.log(`✅ Users for this restaurant: ${usersForRestaurant.length}`);
                usersForRestaurant.forEach(user => {
                    console.log(`   - ${user.name}: PIN ${user.pin}`);
                });
                
                if (usersForRestaurant.length === 0) {
                    console.log('❌ No users found for this restaurant ID!');
                    console.log('This is why PIN login is failing.');
                }
            } else {
                console.log(`❌ Restaurant with ID ${hardcodedId} NOT FOUND`);
                console.log('This is why PIN login is failing.');
                if (restaurants.length > 0) {
                    console.log(`\n🔧 SOLUTION: Update LoginForm.tsx line 164 to:`);
                    console.log(`   const [restaurantId] = useState('${restaurants[0]._id}');`);
                }
            }
        } catch (error) {
            console.log(`❌ Invalid restaurant ID format: ${hardcodedId}`);
            console.log('This is why PIN login is failing.');
            if (restaurants.length > 0) {
                console.log(`\n🔧 SOLUTION: Update LoginForm.tsx line 164 to:`);
                console.log(`   const [restaurantId] = useState('${restaurants[0]._id}');`);
            }
        }
        
        // Test PIN search directly
        console.log(`\n🔍 Testing PIN search for '1234':`);
        const pin1234Users = await User.find({ pin: '1234' });
        console.log(`Found ${pin1234Users.length} users with PIN 1234:`);
        pin1234Users.forEach(user => {
            console.log(`   - ${user.name} in restaurant ${user.restaurantId}`);
        });
        
        console.log(`\n🔍 Testing PIN search for '5678':`);
        const pin5678Users = await User.find({ pin: '5678' });
        console.log(`Found ${pin5678Users.length} users with PIN 5678:`);
        pin5678Users.forEach(user => {
            console.log(`   - ${user.name} in restaurant ${user.restaurantId}`);
        });
        
    } catch (error) {
        console.error('❌ Database error:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('\n📝 Disconnected from MongoDB');
    }
};

verifyActualDatabase();