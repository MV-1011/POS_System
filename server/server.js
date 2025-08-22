const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const connectDB = require('./config/db');
connectDB();

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

app.use('/api/orders', require('./routes/api/orders'));
app.use('/api/menu', require('./routes/api/menu'));
app.use('/api/reports', require('./routes/api/reports'));
app.use('/api/auth', require('./routes/api/auth'));
app.use('/api/users', require('./routes/api/users'));
app.use('/api/restaurants', require('./routes/api/restaurants'));
app.use('/api/customers', require('./routes/api/customers'));
app.use('/api/receipts', require('./routes/api/receipts'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});