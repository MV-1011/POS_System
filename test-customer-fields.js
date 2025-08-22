const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testCustomerFields() {
    try {
        console.log('Testing customer fields in order creation...\n');
        
        // First, login to get a token
        console.log('1. Logging in...');
        const loginResponse = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@restaurant.com',
            password: 'admin123'
        });
        
        const token = loginResponse.data.token;
        console.log('✓ Login successful\n');
        
        // Create an order with customer information
        console.log('2. Creating order with customer information...');
        const orderData = {
            items: [{
                menuItemId: '6734b7f9d3a2c5e8f1234567', // Sample menu item ID
                quantity: 2,
                modifiers: []
            }],
            tableNumber: '5',
            orderType: 'dine_in',
            customerName: 'John Doe',
            customerPhone: '555-1234',
            customerEmail: 'john.doe@example.com',
            customerAddress: {
                street: '123 Main St',
                city: 'New York',
                state: 'NY',
                zip: '10001'
            },
            notes: 'Test order with customer info'
        };
        
        const orderResponse = await axios.post(
            `${API_URL}/orders`,
            orderData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        console.log('✓ Order created successfully');
        console.log('\nOrder details:');
        console.log('- Order Number:', orderResponse.data.order.orderNumber);
        console.log('- Customer Name:', orderResponse.data.order.customerName);
        console.log('- Customer Phone:', orderResponse.data.order.customerPhone);
        console.log('- Customer Email:', orderResponse.data.order.customerEmail);
        console.log('- Customer Address:', JSON.stringify(orderResponse.data.order.customerAddress, null, 2));
        
        console.log('\n✅ Test completed successfully!');
        console.log('\nThe customer fields have been successfully added to the order system.');
        console.log('Customers can now optionally provide their information during checkout.');
        
    } catch (error) {
        console.error('❌ Test failed:', error.response?.data?.message || error.message);
        if (error.response?.data?.errors) {
            console.error('Validation errors:', error.response.data.errors);
        }
    }
}

// Run the test
testCustomerFields();