const mongoose = require('mongoose');
const MenuItem = require('./models/MenuItem');
require('dotenv').config();

const updateMenuImages = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Image mappings for menu items (using local images)
        const imageUpdates = [
            {
                name: 'Buffalo Wings',
                image: '/images/menu/buffalo-wings.jpg'
            },
            {
                name: 'Mozzarella Sticks',
                image: '/images/menu/mozzarella-sticks.jpg'
            },
            {
                name: 'Caesar Salad',
                image: '/images/menu/caesar-salad.jpg'
            },
            {
                name: 'Classic Cheeseburger',
                image: '/images/menu/cheeseburger.jpg'
            },
            {
                name: 'Grilled Salmon',
                image: '/images/menu/grilled-salmon.jpg'
            },
            {
                name: 'Chicken Alfredo',
                image: '/images/menu/chicken-alfredo.jpg'
            },
            {
                name: 'BBQ Ribs',
                image: '/images/menu/bbq-ribs.jpg'
            },
            {
                name: 'French Fries',
                image: '/images/menu/french-fries.jpg'
            },
            {
                name: 'Coffee',
                image: '/images/menu/coffee.jpg'
            },
            {
                name: 'Chocolate Cake',
                image: '/images/menu/chocolate-cake.jpg'
            },
            {
                name: 'Apple Pie',
                image: '/images/menu/apple-pie.jpg'
            },
            {
                name: 'Coca Cola',
                image: '/images/menu/coca-cola.jpg'
            },
            {
                name: 'Iced Tea',
                image: '/images/menu/iced-tea.jpg'
            }
        ];

        console.log('🖼️ Updating menu item images...');
        let updatedCount = 0;

        for (const update of imageUpdates) {
            const result = await MenuItem.updateMany(
                { name: update.name },
                { $set: { image: update.image } }
            );
            
            if (result.matchedCount > 0) {
                console.log(`✅ Updated ${result.modifiedCount} item(s) named "${update.name}"`);
                updatedCount += result.modifiedCount;
            } else {
                console.log(`⚠️ No items found with name "${update.name}"`);
            }
        }

        console.log(`\n🎉 Successfully updated ${updatedCount} menu items with images!`);

        // Check which items still don't have images
        const itemsWithoutImages = await MenuItem.find({ 
            $or: [
                { image: { $exists: false } },
                { image: null },
                { image: '' }
            ]
        }, { name: 1, category: 1 });

        if (itemsWithoutImages.length > 0) {
            console.log(`\n📋 Items without images (${itemsWithoutImages.length}):`);
            itemsWithoutImages.forEach(item => {
                console.log(`   - ${item.name} (${item.category})`);
            });
        } else {
            console.log('\n✨ All menu items now have images!');
        }

    } catch (error) {
        console.error('❌ Error updating menu images:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\n📝 Disconnected from MongoDB');
    }
};

updateMenuImages();