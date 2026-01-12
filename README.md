# LPG Cylinder Management System

A fully functioning local desktop application for managing LPG cylinder inventory, dispatch, returns, and stock tracking.

## 🎯 Overview

This is a production-ready desktop application built with **Electron**, **SQLite**, and **vanilla JavaScript** designed for small LPG companies to manage their cylinder operations efficiently. All data is stored locally with no cloud dependencies.

## 🛠️ Tech Stack

- **Electron** - Desktop application framework
- **Node.js** - Backend logic
- **SQLite** (better-sqlite3) - Local database
- **HTML/CSS/JavaScript** - User interface
- **Chart.js** - Dashboard visualizations
- **bcryptjs** - Password hashing
- **PapaParse** - CSV export

## ✨ Features

### 1. **Authentication & Security**
- Local login system with password hashing (bcrypt)
- Role-based access control (Admin, Store, Driver, Manager)
- Session management
- Comprehensive audit logging

### 2. **Dashboard**
- Real-time statistics:
  - Total cylinders
  - Cylinders in store (full/empty)
  - Cylinders on truck
  - Discrepancy count
- Interactive charts:
  - Stock distribution pie chart
  - Full vs empty bar chart
  - 7-day trend line chart
- Recent dispatch history

### 3. **Cylinder Dispatch (Store → Lorry)**
- Create sales orders
- Assign lorry and driver
- Specify number of full cylinders
- Automatic cylinder status updates to `ON_TRUCK`
- Capacity validation
- Generate dispatch records

### 4. **Driver Return (Lorry → Store)**
- Record cylinder returns
- Input full and empty cylinders returned
- Automatic reconciliation
- Discrepancy detection (missing/excess)
- Update cylinder statuses
- Flag mismatches with color coding

### 5. **Stock Management**
- Real-time stock overview
- Filter by status (In Store, On Truck, etc.)
- Search cylinders by serial number
- Full vs empty breakdown
- Complete cylinder inventory list

### 6. **Discrepancy Detection**
- Track missing cylinders
- Identify excess returns
- Overdue cylinder detection (configurable days)
- Status tracking (Unresolved/Resolved)
- Detailed discrepancy records

### 7. **Reports & CSV Export**
- Daily stock report
- Dispatch vs return report
- Complete cylinder list
- Discrepancy report
- Export to CSV (saved to Downloads folder)
- Summary statistics

### 8. **Audit Log**
- Log every action:
  - User login/logout
  - Dispatch creation
  - Return recording
  - Data modifications
- Timestamp and user tracking
- Filter by action type
- Complete activity history

### 9. **Automation**
- Daily stock snapshot (runs on app startup)
- Automatic overdue cylinder detection
- Scheduled tasks

### 10. **User Management** (Admin Only)
- Add/delete users
- Assign roles
- Reset passwords
- View user activity

## 📁 Project Structure

```
lpg-cylinder-management/
├── database/
│   ├── db.js                 # Database connection
│   ├── schema.sql            # Database schema
│   ├── queries.js            # Data access layer
│   └── seed.js               # Seed data script
├── src/
│   ├── auth/
│   │   ├── auth.js           # Authentication logic
│   │   └── password.js       # Password hashing
│   ├── models/
│   │   ├── cylinder.js       # Cylinder operations
│   │   ├── dispatch.js       # Dispatch workflow
│   │   ├── return.js         # Return workflow
│   │   ├── stock.js          # Stock management
│   │   └── audit.js          # Audit logging
│   └── utils/
│       ├── automation.js     # Automated tasks
│       └── csv-export.js     # CSV export
├── renderer/
│   ├── *.html                # UI pages
│   ├── css/
│   │   └── styles.css        # Application styles
│   └── js/
│       ├── common.js         # Shared utilities
│       └── *.js              # Page-specific scripts
├── main.js                   # Electron main process
├── preload.js                # IPC bridge
├── package.json              # Dependencies
└── README.md                 # This file
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm

### Installation Steps

1. **Navigate to project directory:**
   ```bash
   cd lpg-cylinder-management
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Initialize database with seed data:**
   ```bash
   npm run seed
   ```

4. **Start the application:**
   ```bash
   npm start
   ```

## 🔑 Default Login Credentials

| Role    | Username  | Password  |
|---------|-----------|-----------|
| Admin   | admin     | admin123  |
| Store   | store1    | admin123  |
| Driver  | driver1   | admin123  |
| Manager | manager1  | admin123  |

## 📊 Database Schema

The application uses **SQLite** with the following tables:

1. **Users** - User accounts with roles
2. **Cylinders** - Cylinder inventory with status tracking
3. **Lorries** - Vehicle information
4. **Drivers** - Driver details
5. **SalesOrders** - Order records
6. **DispatchRecords** - Dispatch tracking
7. **ReturnRecords** - Return tracking with reconciliation
8. **StockSnapshots** - Daily stock snapshots
9. **DiscrepancyRecords** - Discrepancy tracking
10. **AuditLogs** - Complete activity log

### Cylinder Status Flow
```
IN_STORE → ON_TRUCK → (Return) → IN_STORE
         ↓                      ↓
    (Full/Empty)          (RETURNED_FULL/RETURNED_EMPTY)
```

## 📝 Usage Guide

### Creating a Dispatch
1. Navigate to **Dispatch** page
2. Click **+ New Dispatch**
3. Enter customer name
4. Select lorry and driver
5. Enter number of full cylinders
6. Submit

### Recording a Return
1. Navigate to **Return** page
2. Click **+ Record Return**
3. Select active dispatch
4. Enter full cylinders returned
5. Enter empty cylinders returned
6. Add notes (optional)
7. Submit

### Exporting Reports
1. Navigate to **Reports** page
2. Click desired export button
3. CSV file saved to Downloads folder

## 🔧 Development

### Database Location
The SQLite database file is created at:
```
lpg-cylinder-management/lpg-cylinder.db
```

### Re-seeding Database
To reset the database with fresh seed data:
```bash
# Delete existing database
rm lpg-cylinder.db

# Re-run seed
npm run seed
```

### Adding New Users
Use the **User Management** page (Admin only) or run:
```javascript
// In Electron DevTools Console
await window.api.users.create({
    username: 'newuser',
    fullName: 'New User Name',
    password: 'password123',
    role: 'Store'
});
```

## 🎨 UI Features

- **Sidebar Navigation** - Quick access to all modules
- **Real-time Statistics** - Live data updates
- **Interactive Charts** - Chart.js visualizations
- **Sortable Tables** - Click headers to sort
- **Status Badges** - Color-coded status indicators
- **Modal Forms** - Clean form interfaces
- **Responsive Design** - Desktop-optimized layout
- **Professional Styling** - Modern, clean aesthetics

## 🔒 Security Features

- Password hashing with bcrypt (10 salt rounds)
- Role-based access control
- Session management
- Audit logging for all actions
- Input validation
- SQL injection protection (prepared statements)

## 🤝 Support & Maintenance

### Common Issues

**Issue: Database locked error**
- Solution: Ensure only one instance of the app is running

**Issue: Charts not displaying**
- Solution: Check Chart.js is loaded (included via CDN)

**Issue: CSV export fails**
- Solution: Check write permissions for Downloads folder

## 📜 License

MIT License

## 👨‍💻 Author

LPG Management Team

---

**Version:** 1.0.0  
**Last Updated:** January 2026

For support or feature requests, please contact your system administrator.
