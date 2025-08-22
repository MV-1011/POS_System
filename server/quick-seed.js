const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Restaurant = require('./models/Restaurant');
const User = require('./models/User');

const quickSeed = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/pos_system');
        console.log('✅ Connected to MongoDB');

        // Check if restaurant already exists
        let restaurant = await Restaurant.findOne({});
        
        if (!restaurant) {
            console.log('🏪 Creating restaurant...');
            restaurant = new Restaurant({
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
                    currency: 'GBP'
                }
            });
            await restaurant.save();
            console.log(`✅ Restaurant created with ID: ${restaurant._id}`);
        } else {
            console.log(`✅ Restaurant already exists: ${restaurant.name} (ID: ${restaurant._id})`);
        }

        // Check if users exist for this restaurant
        const existingUsers = await User.find({ restaurantId: restaurant._id });
        
        if (existingUsers.length === 0) {
            console.log('👥 Creating users...');
            
            const hashedPassword = await bcrypt.hash('password123', 10);
            
            // Create admin user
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
            console.log(`✅ Admin user created: PIN 1234`);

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
            console.log(`✅ Server user created: PIN 5678`);
        } else {
            console.log(`✅ Found ${existingUsers.length} existing users:`);
            existingUsers.forEach(user => {
                console.log(`    - ${user.name}: PIN ${user.pin}`);
            });
        }

        console.log(`\n📋 RESTAURANT ID FOR LOGIN FORM: ${restaurant._id}`);
        console.log(`\n🔧 Update client/src/components/LoginForm.tsx line 164:`);
        console.log(`const [restaurantId] = useState('${restaurant._id}');`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('\n📝 Disconnected from MongoDB');
    }
};

quickSeed();