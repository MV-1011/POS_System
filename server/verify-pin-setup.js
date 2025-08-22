const mongoose = require('mongoose');
const Restaurant = require('./models/Restaurant');
const User = require('./models/User');

const verifyPinSetup = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/pos_system');
        console.log('✅ Connected to MongoDB');
        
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
        
        // Check the hardcoded restaurant ID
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
            } else {
                console.log(`❌ Restaurant NOT FOUND`);
                console.log(`\n🔧 NEED TO UPDATE RESTAURANT ID`);
                if (restaurants.length > 0) {
                    console.log(`   Update LoginForm.tsx line 164 to:`);
                    console.log(`   const [restaurantId] = useState('${restaurants[0]._id}');`);
                }
            }
        } catch (error) {
            console.log(`❌ Invalid restaurant ID format`);
            if (restaurants.length > 0) {
                console.log(`   Update LoginForm.tsx line 164 to:`);
                console.log(`   const [restaurantId] = useState('${restaurants[0]._id}');`);
            }
        }
        
    } catch (error) {
        console.error('❌ Database error:', error.message);
        if (error.message.includes('ECONNREFUSED')) {
            console.log('\n🚨 MongoDB is not running!');
            console.log('Start MongoDB with: sudo systemctl start mongod');
        }
    } finally {
        await mongoose.disconnect();
    }
};

verifyPinSetup();