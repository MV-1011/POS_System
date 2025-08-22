# POS Application Test Scenarios

## 1. Authentication Testing

### Positive Test Cases
- ✅ Login with valid admin credentials (admin@restaurant.com / password123)
- ✅ Login with valid server credentials (server@restaurant.com / password123)
- ✅ PIN login with valid PIN (1234 for admin, 5678 for server)
- ✅ Logout functionality
- ✅ Session persistence after page refresh

### Negative Test Cases
- ❌ Login with invalid email
- ❌ Login with invalid password
- ❌ Login with invalid PIN
- ❌ Login with empty fields
- ❌ Login with SQL injection attempts
- ❌ Access protected routes without authentication

## 2. Order Management Testing

### Positive Test Cases
- ✅ Create new dine-in order
- ✅ Create takeout order
- ✅ Create delivery order
- ✅ Add multiple items to order
- ✅ Add item modifiers (extras, remove items)
- ✅ Add special instructions
- ✅ Apply discount (percentage and fixed)
- ✅ Update item quantities
- ✅ Remove items from order
- ✅ Add customer information

### Negative Test Cases
- ❌ Create order with no items
- ❌ Add negative quantity items
- ❌ Add items with invalid menu IDs
- ❌ Apply discount greater than total
- ❌ Apply negative discount
- ❌ Create order without required fields

## 3. Payment Processing Testing

### Positive Test Cases
- ✅ Process cash payment with exact amount
- ✅ Process cash payment with change
- ✅ Process credit card payment
- ✅ Process debit card payment
- ✅ Add tip to payment
- ✅ Process payment with discount applied
- ✅ Generate receipt after payment

### Negative Test Cases
- ❌ Process payment with amount less than total
- ❌ Process payment with negative amount
- ❌ Process payment on already paid order
- ❌ Process payment with invalid payment method
- ❌ Process payment without order ID
- ❌ Process payment for non-existent order

## 4. Menu Management Testing

### Positive Test Cases
- ✅ View all menu items
- ✅ Filter menu by category
- ✅ Search menu items
- ✅ View item details and modifiers
- ✅ Check item availability
- ✅ Admin: Add new menu item
- ✅ Admin: Edit menu item
- ✅ Admin: Delete menu item
- ✅ Admin: Update item availability

### Negative Test Cases
- ❌ Add menu item with negative price
- ❌ Add menu item without required fields
- ❌ Add menu item with invalid category
- ❌ Edit non-existent menu item
- ❌ Delete menu item that's in active orders
- ❌ Non-admin trying to modify menu

## 5. Customer Management Testing

### Positive Test Cases
- ✅ Create new customer
- ✅ Update customer information
- ✅ Track customer order history
- ✅ Apply loyalty points
- ✅ Search customers by phone

### Negative Test Cases
- ❌ Create customer with invalid phone format
- ❌ Create duplicate customer with same phone
- ❌ Create customer with invalid email format
- ❌ Update non-existent customer

## 6. Reports & Analytics Testing

### Positive Test Cases
- ✅ Generate daily sales report
- ✅ Generate weekly sales report
- ✅ Generate monthly sales report
- ✅ View top-selling items
- ✅ View sales by hour
- ✅ View sales by category
- ✅ Export reports

### Negative Test Cases
- ❌ Generate report for future dates
- ❌ Generate report with invalid date range
- ❌ Access reports without admin privileges
- ❌ Generate report with no data

## 7. Edge Cases & Error Handling

### Network & Connectivity
- ❌ Place order with no internet connection
- ❌ Server down during order submission
- ❌ Database connection lost during transaction
- ❌ API timeout scenarios

### Data Validation
- ❌ Special characters in input fields
- ❌ Very long text in notes/instructions
- ❌ Unicode characters in customer names
- ❌ Maximum order size limits
- ❌ Concurrent order modifications

### Performance Testing
- ✅ Load 100+ menu items
- ✅ Create order with 50+ items
- ✅ Handle multiple concurrent users
- ✅ Response time under 2 seconds

## 8. Security Testing

### Positive Test Cases
- ✅ JWT token validation
- ✅ Role-based access control
- ✅ Password encryption
- ✅ Session timeout

### Negative Test Cases
- ❌ SQL injection attempts
- ❌ XSS attacks in input fields
- ❌ CSRF attack attempts
- ❌ Unauthorized API access
- ❌ Token manipulation
- ❌ Access other restaurant's data

## Test Execution Checklist

### Manual Testing Steps

1. **Authentication Flow**
   - [ ] Test admin login
   - [ ] Test server login
   - [ ] Test PIN login
   - [ ] Test logout
   - [ ] Test invalid credentials

2. **Order Flow**
   - [ ] Create new order
   - [ ] Add 5 different items
   - [ ] Modify quantities
   - [ ] Add modifiers
   - [ ] Apply 10% discount
   - [ ] Process cash payment
   - [ ] Verify receipt

3. **Payment Flow**
   - [ ] Test cash payment with change
   - [ ] Test card payment
   - [ ] Test payment with tip
   - [ ] Test refund (if available)

4. **Admin Functions**
   - [ ] View dashboard
   - [ ] Check daily report
   - [ ] Add new menu item
   - [ ] Edit existing item
   - [ ] Change item availability

5. **Error Scenarios**
   - [ ] Submit empty order
   - [ ] Pay less than total
   - [ ] Use expired session
   - [ ] Input invalid data

## Automated Test Commands

```bash
# Run API tests
cd server && npm test

# Run frontend tests
cd client && npm test

# Run E2E tests (if configured)
npm run test:e2e
```

## Test Data

### Valid Test Users
- Admin: admin@restaurant.com / password123 / PIN: 1234
- Server: server@restaurant.com / password123 / PIN: 5678

### Test Customer
- Name: Test Customer
- Phone: 555-0123
- Email: test@customer.com

### Test Card Numbers (for testing only)
- Valid: 4111 1111 1111 1111
- Declined: 4000 0000 0000 0002

## Bug Report Template

**Title:** [Brief description]
**Severity:** Critical/High/Medium/Low
**Steps to Reproduce:**
1. 
2. 
3. 

**Expected Result:**
**Actual Result:**
**Screenshots/Logs:**
**Environment:** Browser/OS/Device

## Test Results Summary

| Module | Total Tests | Passed | Failed | Pending |
|--------|------------|---------|---------|----------|
| Authentication | 11 | - | - | 11 |
| Orders | 16 | - | - | 16 |
| Payments | 12 | - | - | 12 |
| Menu | 14 | - | - | 14 |
| Customers | 9 | - | - | 9 |
| Reports | 10 | - | - | 10 |
| Security | 10 | - | - | 10 |
| **TOTAL** | **82** | **0** | **0** | **82** |