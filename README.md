# StockPulse — Inventory & Order Management System

> **Live Demo (GitHub Pages):** https://code-by-suraj.github.io/inventory-and-order-management/  
> *(Runs in interactive browser demo mode on GitHub Pages; click **Fill** on the Login page.)*

A practical full-stack **MERN** application designed for small businesses and retail shop owners to manage products, categories, stock levels, and customer orders.

## Features

- Authentication for store owners/staff (JWT + bcryptjs)
- Full CRUD for **Products** with SKU, pricing, supplier, stock count, and low-stock threshold
- Full CRUD for **Categories** with protection against deleting categories in use
- Automatic **Low-Stock Alerts** on dashboard and product filters
- **Order Management** with multi-item orders, real-time stock deduction, and automatic stock restoration on cancellation
- Search by product name, SKU, or supplier + category and stock filters
- Dashboard summarizing total products, categories, orders, inventory value, and revenue

## Tech Stack

- **Frontend:** React.js (Vite), React Router, Axios, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose (with references & population)

## Local Setup

### Backend
```bash
cd server
npm install
npm run seed    # Demo data + owner login
npm run dev     # http://localhost:5003
```

### Frontend
```bash
cd client
npm install
npm run dev     # http://localhost:5175
```

### Demo Credentials
- **Email:** `owner@stockpulse.com`
- **Password:** `password123`

## Author

**Suraj Giri**
GitHub: https://github.com/Code-by-Suraj
Email: surajgoswami7232@gmail.com
