# Restaurant POS Application

A full-stack MERN (MongoDB, Express.js, React, Node.js) Point of Sale system for restaurants.

## Features

### Core POS Features
- **Order Management**: Create, modify, and track orders
- **Menu Management**: Dynamic menu with categories, modifiers, and pricing
- **Payment Processing**: Support for cash, card, and mobile payments
- **Receipt Generation**: Print customer and kitchen receipts
- **Table Management**: Track dine-in, takeout, delivery, and pickup orders

### Admin Features
- **Sales Reports**: Daily, weekly, and monthly sales analytics
- **Real-time Dashboard**: Live sales metrics and order tracking
- **User Management**: Role-based access control (Admin, Manager, Server, Chef)
- **Menu Administration**: Add, edit, and manage menu items

### Technical Features
- **Authentication**: JWT-based auth with PIN login for staff
- **Role-based Permissions**: Granular access control
- **Real-time Updates**: Live order status updates
- **Responsive Design**: Works on tablets and desktop
- **Data Analytics**: Comprehensive reporting and insights

## Tech Stack

### Backend
- **Node.js** - Server runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI framework
- **TypeScript** - Type safety
- **Styled Components** - CSS-in-JS styling
- **Axios** - HTTP client
- **React Toastify** - Notifications

## Project Structure

```
pos-application/
├── server/                 # Backend API
│   ├── config/            # Database and environment config
│   ├── controllers/       # Business logic
│   ├── models/           # Database schemas
│   ├── routes/           # API endpoints
│   ├── middleware/       # Authentication and validation
│   ├── utils/            # Helper functions and seeders
│   └── server.js         # Main server file
├── client/               # Frontend React app
│   ├── src/
│   │   ├── api/          # API client functions
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Main application screens
│   │   ├── hooks/        # Custom React hooks
│   │   ├── types/        # TypeScript definitions
│   │   └── utils/        # Frontend utilities
│   └── public/           # Static assets
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. **Navigate to server directory**
   ```bash
   cd ~/PJs/pos-application/server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Update `.env` file with your MongoDB connection string
   ```env
   MONGO_URI=mongodb://localhost:27017/restaurant_pos
   JWT_SECRET=your_jwt_secret_key_here
   PORT=5000
   ```

4. **Seed the database with sample data**
   ```bash
   node seed.js
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd ~/PJs/pos-application/client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Update `.env` file if needed
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Demo Credentials

After running the seeder, use these credentials to test the application:

### Admin Login
- **Email**: admin@restaurant.com
- **Password**: password123
- **PIN**: 1234

### Server Login
- **Email**: server@restaurant.com
- **Password**: password123
- **PIN**: 5678

## API Endpoints

### Authentication
- `POST /api/auth/login` - Email/password login
- `POST /api/auth/pin-login` - PIN-based login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/profile` - Get user profile

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get orders with filters
- `GET /api/orders/:id` - Get specific order
- `PUT /api/orders/:id/status` - Update order status
- `POST /api/orders/:id/payment` - Process payment

### Menu
- `GET /api/menu` - Get menu items
- `POST /api/menu` - Create menu item (admin)
- `PUT /api/menu/:id` - Update menu item (admin)
- `DELETE /api/menu/:id` - Delete menu item (admin)

### Reports
- `GET /api/reports/daily-sales` - Daily sales report
- `GET /api/reports/weekly-sales` - Weekly sales report
- `GET /api/reports/monthly-sales` - Monthly sales report
- `GET /api/reports/top-items` - Popular items report

## Usage Guide

### Taking Orders
1. Login using PIN or email/password
2. Select items from the menu
3. Customize with modifiers and special instructions
4. Add items to the order
5. Process payment (cash, card, or mobile)
6. Print receipt

### Admin Dashboard
1. Login with admin credentials
2. View real-time sales metrics
3. Monitor order flow
4. Generate reports for different time periods
5. Manage menu items and pricing

### Menu Management
1. Access admin dashboard
2. Add new menu items with descriptions, pricing, and modifiers
3. Set availability and popular items
4. Organize by categories (appetizer, entree, dessert, etc.)

## Database Schema

### Key Collections
- **restaurants** - Restaurant information and settings
- **users** - Staff members with roles and permissions
- **menuitems** - Menu items with pricing and modifiers
- **orders** - Customer orders with items and payments
- **customers** - Customer information and loyalty data

## Development

### Running Tests
```bash
# Backend tests
cd server && npm test

# Frontend tests
cd client && npm test
```

### Building for Production
```bash
# Build frontend
cd client && npm run build

# Start production server
cd server && npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please contact the development team or create an issue in the repository.

---

**Note**: This is a demo application for educational purposes. For production use, implement additional security measures, error handling, and testing.