# Stock Inventory Management System

A full-stack web application for managing stock inventory with spare parts, stock in/out tracking, and reporting.

## Features

- **User Authentication**: Login/Register with Admin and User roles
- **Spare Parts Management**: Add, edit, delete spare parts (Admin only)
- **Stock In**: Track incoming inventory
- **Stock Out**: Track outgoing inventory with user tracking
- **Reports**: Inventory summary, low stock alerts, dashboard statistics
- **Responsive Design**: Works on desktop and mobile devices

## Technology Stack

- **Backend**: Node.js, Express.js (ES7/ES2018)
- **Database**: SQLite (Portable database file)
- **Frontend**: HTML5, CSS3 (Tailwind CSS), Vanilla JavaScript
- **Authentication**: JWT (JSON Web Tokens)

## Quick Start

### Prerequisites
- Node.js (Latest version)
- MySQL Server
- Web browser

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Database Setup:**
   - Make sure MySQL is running
   - The application will automatically create the database and tables
   - Default MySQL credentials (you can change these in server.js):
     - Host: localhost
     - User: root
     - Password: (empty)
     - Database: stock_inventory

3. **Start the server:**
   ```bash
   npm run dev
   ```

4. **Access the application:**
   - Open your browser and go to: http://localhost:3000

### Default Login

Create an admin account by registering with role "admin", then login to access all features.

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/users` - Get all users (Admin only)

### Spare Parts
- GET `/api/spare-parts` - Get all spare parts
- GET `/api/spare-parts/:id` - Get spare part by ID
- POST `/api/spare-parts` - Create spare part (Admin only)
- PUT `/api/spare-parts/:id` - Update spare part (Admin only)
- DELETE `/api/spare-parts/:id` - Delete spare part (Admin only)

### Stock In
- GET `/api/stock-in` - Get all stock in records
- GET `/api/stock-in/:id` - Get stock in record by ID
- POST `/api/stock-in` - Create stock in record

### Stock Out
- GET `/api/stock-out` - Get all stock out records
- GET `/api/stock-out/:id` - Get stock out record by ID
- POST `/api/stock-out` - Create stock out record

### Reports
- GET `/api/reports/dashboard` - Dashboard statistics
- GET `/api/reports/inventory-summary` - Inventory summary
- GET `/api/reports/stock-movement` - Stock movement report
- GET `/api/reports/low-stock` - Low stock alert

## Database Schema

### Tables

1. **users**
   - id (PK)
   - username
   - email
   - password
   - role (admin/user)
   - created_at

2. **spare_parts**
   - id (PK)
   - name
   - category
   - quantity
   - unit_price
   - total_price (calculated)
   - created_at

3. **stock_in**
   - id (PK)
   - stock_in_quantity
   - spare_part_id (FK)
   - stock_in_date

4. **stock_out**
   - id (PK)
   - stock_out_quantity
   - stock_out_unit_price
   - total_price (calculated)
   - stock_out_date
   - spare_part_id (FK)
   - stock_in_id (FK)
   - user_id (FK)

## Project Structure

```
├── public/
│   ├── index.html           # Frontend HTML
│   └── script.js            # Frontend JavaScript
├── package.json
├── server.js                # Complete backend (all routes, controllers, database)
└── README.md
```

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Dashboard**: View system statistics and overview
3. **Spare Parts**: Manage inventory items (Admin can add/edit/delete)
4. **Stock In**: Record incoming inventory
5. **Stock Out**: Record outgoing inventory
6. **Reports**: View inventory reports and low stock alerts

## Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Role-based access control (Admin/User)
- Protected API routes

## Development Notes

- Built with ES7+ syntax (async/await, modules)
- Single-file backend architecture for simplicity
- No external CSS frameworks dependencies (uses Tailwind CDN)
- Simple and beginner-friendly code structure
- Responsive design for mobile and desktop
- All backend logic consolidated in server.js

## Troubleshooting

1. **Database Connection Issues**: 
   - Check MySQL is running
   - Verify credentials in the `dbConfig` object in server.js
   - The server will run without database for frontend testing

2. **Port Already in Use**: 
   - Change PORT in server.js if 3001 is occupied

3. **CORS Issues**: 
   - The server includes CORS middleware for frontend access