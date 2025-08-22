const mongoose = require('mongoose');
const Restaurant = require('./models/Restaurant');
const User = require('./models/User');

const fixPinLogin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect('mongodb://localhost:27017/pos_system');
        console.log('✅ Connected to MongoDB');

        // Check restaurants
        console.log('\n=== CHECKING RESTAURANTS ===');
        const restaurants = await Restaurant.find({});
        console.log(`Found ${restaurants.length} restaurants:`);
        restaurants.forEach(restaurant => {
            console.log(`  - ID: ${restaurant._id}, Name: ${restaurant.name}`);
        });

        // Check users
        console.log('\n=== CHECKING USERS ===');
        const users = await User.find({});
        console.log(`Found ${users.length} users:`);
        users.forEach(user => {
            console.log(`  - ${user.name} (${user.role}): PIN ${user.pin}, RestaurantID: ${user.restaurantId}`);
        });

        // Check the hardcoded restaurant ID
        const hardcodedId = '68a0524f437080badcd065ed';
        console.log(`\n=== CHECKING HARDCODED RESTAURANT ID: ${hardcodedId} ===`);
        
        try {
            const restaurant = await Restaurant.findById(hardcodedId);
            if (restaurant) {
                console.log(`✅ Restaurant found: ${restaurant.name}`);
                
                // Check users for this restaurant
                const usersForRestaurant = await User.find({ restaurantId: hardcodedId });
                console.log(`✅ Found ${usersForRestaurant.length} users for this restaurant:`);
                usersForRestaurant.forEach(user => {
                    console.log(`    - ${user.name}: PIN ${user.pin}`);
                });
            } else {
                console.log(`❌ Restaurant ID ${hardcodedId} NOT FOUND`);
                
                if (restaurants.length > 0) {
                    console.log(`\n🔧 FIXING: Updating LoginForm.tsx with correct restaurant ID...`);
                    const correctId = restaurants[0]._id.toString();
                    console.log(`   New restaurant ID should be: ${correctId}`);
                    return { needsUpdate: true, correctId };
                } else {
                    console.log(`\n🔧 FIXING: No restaurants found. Running seed data...`);
                    // Import and run seed data
                    const seedData = require('./utils/seedData');
                    await seedData();
                    console.log(`✅ Seed data completed. Please run this script again.`);
                    return { needsReseed: true };
                }
            }
        } catch (error) {
            console.log(`❌ Invalid restaurant ID format: ${hardcodedId}`);
            if (restaurants.length > 0) {
                const correctId = restaurants[0]._id.toString();
                console.log(`   Correct restaurant ID should be: ${correctId}`);
                return { needsUpdate: true, correctId };
            }
        }

        return { success: true };

    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.message.includes('ECONNREFUSED')) {
            console.log('\n💡 SOLUTION: Start MongoDB first:');
            console.log('   sudo systemctl start mongod');
            console.log('   # or');
            console.log('   sudo service mongodb start');
        }
        return { error: error.message };
    } finally {
        await mongoose.disconnect();
        console.log('\n📝 Disconnected from MongoDB');
    }
};

// Run the fix
fixPinLogin().then(result => {
    if (result.needsUpdate && result.correctId) {
        console.log(`\n🔧 UPDATE NEEDED:`);
        console.log(`Update the restaurant ID in client/src/components/LoginForm.tsx`);
        console.log(`Change line 164 from:`);
        console.log(`  const [restaurantId] = useState('68a0524f437080badcd065ed');`);
        console.log(`To:`);
        console.log(`  const [restaurantId] = useState('${result.correctId}');`);
    } else if (result.success) {
        console.log(`\n✅ Everything looks good! PIN login should work with:`);
        console.log(`   Admin PIN: 1234`);
        console.log(`   Server PIN: 5678`);
    }
}).catch(console.error);