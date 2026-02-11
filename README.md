# Event Management System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) application for managing events, memberships, and transactions with role-based access control.

## Features

### Core Functionality
- **User Authentication**: Secure login/register with JWT token-based authentication
- **Role-Based Access Control**: Admin and User roles with different permissions
- **Session Management**: Proper session handling with JWT tokens
- **Password Security**: Passwords are hidden during input and hashed before storage

### Modules

#### 1. Maintenance Module (Admin Only)
- **Add Membership**
  - All fields mandatory
  - Radio button selection for membership duration (6 months, 1 year, 2 years)
  - Default selection: 6 months
  - Auto-generated membership numbers

- **Update Membership**
  - Search by membership number (mandatory)
  - Extend membership with duration selection
  - Cancel membership functionality
  - Extension history tracking
  - Default extension: 6 months

#### 2. Reports Module (Admin & User)
- Membership Reports with filtering
  - Filter by status (active/expired/cancelled)
  - Filter by membership type
  - Date range filtering
  - Statistics dashboard
  - Revenue tracking

#### 3. Transactions Module (Admin & User)
- Event registration
- View transaction history
- Cancel registrations
- Payment method selection
- Transaction status tracking

#### 4. Dashboard
- Statistics overview
- Quick actions
- Recent memberships (Admin)
- Recent transactions

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variables

### Frontend
- **React.js** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **Context API** - State management

## Project Structure

```
event-management-system/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database connection
│   ├── middleware/
│   │   ├── auth.js               # Authentication middleware
│   │   └── roleCheck.js          # Role-based access control
│   ├── models/
│   │   ├── User.js               # User model
│   │   ├── Membership.js         # Membership model
│   │   ├── Event.js              # Event model
│   │   └── Transaction.js        # Transaction model
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   ├── maintenance.js        # Maintenance routes
│   │   ├── reports.js            # Reports routes
│   │   └── transactions.js       # Transaction routes
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── maintenanceController.js
│   │   ├── reportsController.js
│   │   └── transactionsController.js
│   ├── .env
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   ├── layout/
│   │   │   │   └── Navbar.jsx
│   │   │   ├── maintenance/
│   │   │   │   ├── AddMembership.jsx
│   │   │   │   └── UpdateMembership.jsx
│   │   │   ├── reports/
│   │   │   │   └── MembershipReports.jsx
│   │   │   ├── transactions/
│   │   │   │   └── EventTransactions.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── MaintenanceMenu.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── validation.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── .env
│   └── package.json
│
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Internet connection (for MongoDB Atlas)

**Note**: This project uses **MongoDB Atlas** (cloud database). You don't need to install MongoDB locally!

### 1. Clone the Repository
```bash
git clone <repository-url>
cd event-management-system
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# The .env file is already configured with MongoDB Atlas
# Test the database connection
npm run test-db

# Seed the database with admin user and sample data
npm run seed

# Start the backend server
npm run dev
```

The backend server will run on http://localhost:5000

**Note**: The `.env` file is pre-configured with MongoDB Atlas connection. No local MongoDB installation needed!

### 3. Frontend Setup

Open a new terminal window:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file with:
REACT_APP_API_URL=http://localhost:5000/api

# Start the frontend server
npm start
```

The frontend will run on http://localhost:3000

## Admin User Credentials

The seed script (`npm run seed`) automatically creates test accounts:

**Admin Account:**
- Username: `admin`
- Password: `admin123`
- Role: admin

**Regular User Account:**
- Username: `user1`
- Password: `user123`
- Role: user

**Sample Events:** 3 upcoming events are also created for testing.

## User Roles & Permissions

### Admin
- Access to Maintenance Module
  - Add new memberships
  - Update/extend memberships
  - Cancel memberships
- Access to Reports Module
- Access to Transactions Module
- View all transactions
- Dashboard with full statistics

### User
- **NO** Access to Maintenance Module
- Access to Reports Module
- Access to Transactions Module
  - Register for events
  - View own transactions
  - Cancel own registrations
- Dashboard with limited statistics

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Maintenance (Admin Only)
- `POST /api/maintenance/membership/add` - Add new membership
- `GET /api/maintenance/membership/:membershipNumber` - Get membership details
- `PUT /api/maintenance/membership/update` - Update membership
- `GET /api/maintenance/membership/all` - Get all memberships

### Reports
- `GET /api/reports/memberships` - Get membership reports
- `GET /api/reports/transactions` - Get transaction reports
- `GET /api/reports/events` - Get event reports
- `GET /api/reports/dashboard` - Get dashboard statistics

### Transactions
- `POST /api/transactions/register-event` - Register for event
- `GET /api/transactions/my-transactions` - Get user's transactions
- `GET /api/transactions/all` - Get all transactions (Admin)
- `PUT /api/transactions/:id/status` - Update transaction status (Admin)
- `PUT /api/transactions/:id/cancel` - Cancel registration
- `GET /api/transactions/available-events` - Get available events

## Form Validations

All forms include comprehensive validations:

### Registration/Login
- Username: Minimum 3 characters
- Email: Valid email format
- Password: Minimum 6 characters
- Phone: Exactly 10 digits
- All fields are mandatory

### Add Membership
- All fields are mandatory
- Email validation
- Phone number validation (10 digits)
- Membership type selection (radio buttons)

### Update Membership
- Membership number is mandatory
- Action selection (extend/cancel)
- Extension type selection for extend action

## Testing the Application

### 1. Create Admin Account
Follow the "Creating Admin User" section above

### 2. Login as Admin
- Navigate to http://localhost:3000/login
- Enter admin credentials
- You should be redirected to the dashboard

### 3. Test Maintenance Module
- Click on "Maintenance" in the navbar
- Add a new membership
- Update/extend a membership
- Test cancellation

### 4. Create Regular User
- Logout from admin account
- Register a new user (role will be 'user' by default)
- Login with user credentials
- Verify that Maintenance menu is not visible

### 5. Test Reports & Transactions
- Navigate to Reports
- Apply filters
- Navigate to Transactions
- Register for an event
- Cancel registration

## Development Scripts

### Backend
```bash
npm start        # Start server
npm run dev      # Start with nodemon (auto-reload)
```

### Frontend
```bash
npm start        # Start development server
npm run build    # Build for production
npm test         # Run tests
```

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/event_management
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Security Features

1. **Password Hashing**: Passwords are hashed using bcrypt before storage
2. **JWT Authentication**: Secure token-based authentication
3. **Protected Routes**: Frontend and backend route protection
4. **Role-Based Access**: Admin-only routes are protected
5. **Input Validation**: All inputs are validated on both client and server
6. **Password Input Hiding**: Password fields use type="password"
7. **Session Management**: Automatic logout on token expiration

## Troubleshooting

### MongoDB Atlas Connection Issues
- Ensure you have internet connection
- Run `npm run test-db` to test the connection
- Check that your IP is whitelisted in MongoDB Atlas Network Access
- Verify the connection string in `.env` file
- For detailed troubleshooting, see [MONGODB_ATLAS_SETUP.md](MONGODB_ATLAS_SETUP.md)

### Port Already in Use
```bash
# Kill process on port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac:
lsof -ti:5000 | xargs kill -9
```

### CORS Issues
- Verify CLIENT_URL in backend .env matches frontend URL
- Check CORS configuration in server.js

### JWT Token Issues
- Clear localStorage in browser
- Check JWT_SECRET is set in backend .env
- Verify token is being sent in Authorization header

## Future Enhancements

- Email notifications for membership expiry
- PDF export for reports
- Event management (create, update, delete events)
- Payment gateway integration
- Attendance tracking
- Advanced analytics and charts
- Profile management
- Password reset functionality
- Multi-language support

## License

MIT License

## Support

For issues and questions, please create an issue in the repository.