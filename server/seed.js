const dotenv = require('dotenv');
const connectDB = require('./config/db');
const seedData = require('./utils/seedData');

dotenv.config();

const runSeeder = async () => {
    try {
        await connectDB();
        console.log('Connected to MongoDB');
        
        await seedData();
        
        console.log('Seeding completed successfully');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

runSeeder();