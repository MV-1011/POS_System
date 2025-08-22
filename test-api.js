/**
 * POS Application API Test Suite
 * Run with: node test-api.js
 */

const axios = require('axios');
const colors = require('colors');

const BASE_URL = 'http://localhost:5000/api';
let authToken = '';
let testOrderId = '';
let testResults = {
    passed: 0,
    failed: 0,
    errors: []
};

// Test utilities
const test = async (name, testFunction) => {
    try {
        console.log(`\nTesting: ${name}`.yellow);
        await testFunction();
        console.log(`✅ PASSED: ${name}`.green);
        testResults.passed++;
    } catch (error) {
        console.log(`❌ FAILED: ${name}`.red);
        console.log(`   Error: ${error.message}`.red);
        testResults.failed++;
        testResults.errors.push({ test: name, error: error.message });
    }
};

const assert = (condition, message) => {
    if (!condition) {
        throw new Error(message || 'Assertion failed');
    }
};

// Test Cases
const authTests = async () => {
    console.log('\n=== AUTHENTICATION TESTS ==='.cyan.bold);

    // Test 1: Valid Admin Login
    await test('Admin login with valid credentials', async () => {
        const response = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@restaurant.com',
            password: 'password123'
        });
        assert(response.status === 200, 'Status should be 200');
        assert(response.data.token, 'Should return token');
        assert(response.data.user.role === 'admin', 'User should be admin');
        authToken = response.data.token;
    });

    // Test 2: Invalid Login
    await test('Login with invalid credentials', async () => {
        try {
            await axios.post(`${BASE_URL}/auth/login`, {
                email: 'invalid@email.com',
                password: 'wrongpassword'
            });
            throw new Error('Should have failed');
        } catch (error) {
            assert(error.response.status === 401, 'Should return 401');
        }
    });

    // Test 3: Empty Fields
    await test('Login with empty fields', async () => {
        try {
            await axios.post(`${BASE_URL}/auth/login`, {
                email: '',
                password: ''
            });
            throw new Error('Should have failed');
        } catch (error) {
            assert(error.response.status === 400, 'Should return 400');
        }
    });

    // Test 4: PIN Login
    await test('PIN login', async () => {
        const response = await axios.post(`${BASE_URL}/auth/pin-login`, {
            pin: '1234'
        });
        assert(response.status === 200, 'Status should be 200');
        assert(response.data.token, 'Should return token');
    });

    // Test 5: Invalid PIN
    await test('Invalid PIN login', async () => {
        try {
            await axios.post(`${BASE_URL}/auth/pin-login`, {
                pin: '0000'
            });
            throw new Error('Should have failed');
        } catch (error) {
            assert(error.response.status === 401, 'Should return 401');
        }
    });
};

const menuTests = async () => {
    console.log('\n=== MENU TESTS ==='.cyan.bold);
    
    const config = {
        headers: { Authorization: `Bearer ${authToken}` }
    };

    // Test 1: Get Menu Items
    await test('Get all menu items', async () => {
        const response = await axios.get(`${BASE_URL}/menu`, config);
        assert(response.status === 200, 'Status should be 200');
        assert(Array.isArray(response.data.menuItems), 'Should return array');
        assert(response.data.menuItems.length > 0, 'Should have menu items');
    });

    // Test 2: Get Menu by Category
    await test('Get menu items by category', async () => {
        const response = await axios.get(`${BASE_URL}/menu?category=appetizer`, config);
        assert(response.status === 200, 'Status should be 200');
        assert(Array.isArray(response.data.menuItems), 'Should return array');
    });

    // Test 3: Search Menu
    await test('Search menu items', async () => {
        const response = await axios.get(`${BASE_URL}/menu?search=burger`, config);
        assert(response.status === 200, 'Status should be 200');
    });
};

const orderTests = async () => {
    console.log('\n=== ORDER TESTS ==='.cyan.bold);
    
    const config = {
        headers: { Authorization: `Bearer ${authToken}` }
    };

    // Get menu items first
    const menuResponse = await axios.get(`${BASE_URL}/menu`, config);
    const menuItems = menuResponse.data.menuItems;

    // Test 1: Create Valid Order
    await test('Create valid order', async () => {
        const orderData = {
            items: [
                {
                    menuItemId: menuItems[0]._id,
                    name: menuItems[0].name,
                    quantity: 2,
                    price: menuItems[0].price * 2,
                    modifiers: []
                }
            ],
            orderType: 'dine_in',
            tableNumber: '5',
            notes: 'Test order',
            discount: 0
        };

        const response = await axios.post(`${BASE_URL}/orders`, orderData, config);
        assert(response.status === 201, 'Status should be 201');
        assert(response.data.order._id, 'Should return order ID');
        assert(response.data.order.orderNumber, 'Should have order number');
        testOrderId = response.data.order._id;
    });

    // Test 2: Create Order with Empty Items
    await test('Create order with no items', async () => {
        try {
            const orderData = {
                items: [],
                orderType: 'dine_in',
                tableNumber: '5'
            };
            await axios.post(`${BASE_URL}/orders`, orderData, config);
            throw new Error('Should have failed');
        } catch (error) {
            assert(error.response.status === 400, 'Should return 400');
        }
    });

    // Test 3: Get Orders
    await test('Get all orders', async () => {
        const response = await axios.get(`${BASE_URL}/orders`, config);
        assert(response.status === 200, 'Status should be 200');
        assert(Array.isArray(response.data.orders), 'Should return array');
    });

    // Test 4: Get Specific Order
    await test('Get specific order', async () => {
        const response = await axios.get(`${BASE_URL}/orders/${testOrderId}`, config);
        assert(response.status === 200, 'Status should be 200');
        assert(response.data.order._id === testOrderId, 'Should return correct order');
    });

    // Test 5: Update Order Status
    await test('Update order status', async () => {
        const response = await axios.put(
            `${BASE_URL}/orders/${testOrderId}/status`,
            { status: 'kitchen' },
            config
        );
        assert(response.status === 200, 'Status should be 200');
        assert(response.data.order.status === 'kitchen', 'Status should be updated');
    });
};

const paymentTests = async () => {
    console.log('\n=== PAYMENT TESTS ==='.cyan.bold);
    
    const config = {
        headers: { Authorization: `Bearer ${authToken}` }
    };

    // Test 1: Process Cash Payment
    await test('Process cash payment', async () => {
        const paymentData = {
            paymentMethod: 'cash',
            amount: 100,
            tip: 10,
            changeGiven: 20
        };

        const response = await axios.post(
            `${BASE_URL}/orders/${testOrderId}/payment`,
            paymentData,
            config
        );
        assert(response.status === 200, 'Status should be 200');
        assert(response.data.order.status === 'paid', 'Order should be paid');
        assert(response.data.order.payment, 'Should have payment info');
    });

    // Test 2: Pay Already Paid Order
    await test('Pay already paid order', async () => {
        try {
            const paymentData = {
                paymentMethod: 'cash',
                amount: 100
            };
            await axios.post(
                `${BASE_URL}/orders/${testOrderId}/payment`,
                paymentData,
                config
            );
            throw new Error('Should have failed');
        } catch (error) {
            assert(error.response.status === 400, 'Should return 400');
        }
    });

    // Test 3: Invalid Payment Method
    await test('Invalid payment method', async () => {
        try {
            // Create a new order for this test
            const menuResponse = await axios.get(`${BASE_URL}/menu`, config);
            const menuItems = menuResponse.data.menuItems;
            
            const orderData = {
                items: [{
                    menuItemId: menuItems[0]._id,
                    name: menuItems[0].name,
                    quantity: 1,
                    price: menuItems[0].price,
                    modifiers: []
                }],
                orderType: 'takeout'
            };
            
            const orderResponse = await axios.post(`${BASE_URL}/orders`, orderData, config);
            const newOrderId = orderResponse.data.order._id;
            
            const paymentData = {
                paymentMethod: 'invalid_method',
                amount: 50
            };
            
            await axios.post(
                `${BASE_URL}/orders/${newOrderId}/payment`,
                paymentData,
                config
            );
            throw new Error('Should have failed');
        } catch (error) {
            assert(error.response && error.response.status >= 400, 'Should return error');
        }
    });
};

const reportTests = async () => {
    console.log('\n=== REPORT TESTS ==='.cyan.bold);
    
    const config = {
        headers: { Authorization: `Bearer ${authToken}` }
    };

    // Test 1: Daily Sales Report
    await test('Get daily sales report', async () => {
        const response = await axios.get(`${BASE_URL}/reports/daily-sales`, config);
        assert(response.status === 200, 'Status should be 200');
        assert(response.data.report, 'Should return report data');
    });

    // Test 2: Weekly Sales Report
    await test('Get weekly sales report', async () => {
        const response = await axios.get(`${BASE_URL}/reports/weekly-sales`, config);
        assert(response.status === 200, 'Status should be 200');
    });

    // Test 3: Top Items Report
    await test('Get top items report', async () => {
        const response = await axios.get(`${BASE_URL}/reports/top-items?limit=10`, config);
        assert(response.status === 200, 'Status should be 200');
        assert(Array.isArray(response.data.topItems), 'Should return array');
    });
};

const securityTests = async () => {
    console.log('\n=== SECURITY TESTS ==='.cyan.bold);

    // Test 1: Access without token
    await test('Access protected route without token', async () => {
        try {
            await axios.get(`${BASE_URL}/orders`);
            throw new Error('Should have failed');
        } catch (error) {
            assert(error.response.status === 401, 'Should return 401');
        }
    });

    // Test 2: Invalid token
    await test('Access with invalid token', async () => {
        try {
            await axios.get(`${BASE_URL}/orders`, {
                headers: { Authorization: 'Bearer invalid_token_here' }
            });
            throw new Error('Should have failed');
        } catch (error) {
            assert(error.response.status === 401, 'Should return 401');
        }
    });

    // Test 3: SQL Injection attempt
    await test('SQL injection in login', async () => {
        try {
            await axios.post(`${BASE_URL}/auth/login`, {
                email: "admin' OR '1'='1",
                password: "' OR '1'='1"
            });
            throw new Error('Should have failed');
        } catch (error) {
            assert(error.response.status === 401, 'Should return 401');
        }
    });
};

const performanceTests = async () => {
    console.log('\n=== PERFORMANCE TESTS ==='.cyan.bold);
    
    const config = {
        headers: { Authorization: `Bearer ${authToken}` }
    };

    // Test 1: Response Time
    await test('API response time < 2 seconds', async () => {
        const startTime = Date.now();
        await axios.get(`${BASE_URL}/menu`, config);
        const endTime = Date.now();
        const responseTime = endTime - startTime;
        assert(responseTime < 2000, `Response time ${responseTime}ms should be < 2000ms`);
    });

    // Test 2: Concurrent Requests
    await test('Handle 10 concurrent requests', async () => {
        const requests = [];
        for (let i = 0; i < 10; i++) {
            requests.push(axios.get(`${BASE_URL}/menu`, config));
        }
        const responses = await Promise.all(requests);
        assert(responses.every(r => r.status === 200), 'All requests should succeed');
    });
};

// Main test runner
const runAllTests = async () => {
    console.log('🚀 Starting POS Application Test Suite'.green.bold);
    console.log('====================================='.green);
    
    try {
        await authTests();
        await menuTests();
        await orderTests();
        await paymentTests();
        await reportTests();
        await securityTests();
        await performanceTests();
    } catch (error) {
        console.error('Test suite error:', error);
    }

    // Print summary
    console.log('\n====================================='.yellow);
    console.log('📊 TEST RESULTS SUMMARY'.yellow.bold);
    console.log('====================================='.yellow);
    console.log(`✅ Passed: ${testResults.passed}`.green);
    console.log(`❌ Failed: ${testResults.failed}`.red);
    console.log(`📈 Success Rate: ${((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(1)}%`.cyan);
    
    if (testResults.errors.length > 0) {
        console.log('\n❌ Failed Tests:'.red.bold);
        testResults.errors.forEach((error, index) => {
            console.log(`${index + 1}. ${error.test}: ${error.error}`.red);
        });
    }

    if (testResults.failed === 0) {
        console.log('\n🎉 All tests passed successfully!'.green.bold);
    }

    process.exit(testResults.failed > 0 ? 1 : 0);
};

// Check if server is running
const checkServer = async () => {
    try {
        await axios.get(`${BASE_URL}/health`);
    } catch (error) {
        console.log('⚠️  Server is not running. Please start the server first.'.red);
        console.log('Run: cd server && npm run dev'.yellow);
        process.exit(1);
    }
};

// Run tests
(async () => {
    await checkServer();
    await runAllTests();
})();