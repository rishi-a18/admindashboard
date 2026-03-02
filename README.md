# Admin Incident Dashboard

A full-stack Admin Dashboard for Campus Safety Management.

## Prerequisites
- Node.js (v16+)
- PostgreSQL (v12+)

## Project Structure
- `backend`: Node.js, Express, Sequelize, PostgreSQL
- `frontend`: React, Vite, Tailwind CSS, Leaflet

## Quick Start

### 1. Database Setup
Make sure you have a PostgreSQL database named `admin_dashboard`.
If you have PostgreSQL installed and added to your path, you can run:
```bash
createdb -U postgres admin_dashboard
```
*Note: The default database password is configured as `password` in `backend/.env`. Update it if your local password differs.*

### 2. Backend Setup
```bash
cd backend
npm install
npm run seed   # Populates the database with initial data (Admin User & Incidents)
npm run dev    # Starts the backend server on http://localhost:5000
```

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
npm run dev    # Starts the frontend application on http://localhost:5173
```

## Admin Credentials
- **Email**: `admin@jntu.edu.in`
- **Password**: `admin123`

## Features
- Interactive Map View
- Real-time Status Updates
- Incident Statistics
- Secure Admin Login
