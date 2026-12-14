# Authentication System Setup Guide

## Overview
This project includes a complete authentication system with:
- **Backend**: Node.js/Express server with PostgreSQL database
- **Frontend**: React login/registration modal integrated in the navbar
- **Features**: User registration, login, logout, token-based authentication

## Prerequisites
- Node.js 16+ installed
- PostgreSQL 12+ installed and running
- npm or yarn package manager

---

## Step 1: PostgreSQL Setup

### Option A: Install PostgreSQL (Windows)
1. Download from [postgresql.org](https://www.postgresql.org/download/windows/)
2. Run installer and follow setup wizard
3. Remember the password you set for the `postgres` user
4. Keep default settings (port 5432)

### Option B: Using PostgreSQL with Docker
```bash
docker run --name neurosync-db -e POSTGRES_PASSWORD=postgres -d -p 5432:5432 postgres:15
```

### Verify PostgreSQL is running:
```bash
psql -U postgres -h localhost -c "SELECT version();"
```

---

## Step 2: Backend Setup

### 2.1 Install Backend Dependencies
```bash
cd server
npm install
```

### 2.2 Configure Environment Variables
1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

2. Update `.env` with your PostgreSQL credentials:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=neurosync_ai
   DB_USER=postgres
   DB_PASSWORD=your_postgresql_password
   JWT_SECRET=your_super_secret_jwt_key_12345
   NODE_ENV=development
   ```

### 2.3 Initialize Database
Run the database setup script to create tables:
```bash
cd server
npm run db:setup
```

You should see: ✅ Database setup completed successfully!

### 2.4 Start Backend Server
```bash
cd server
npm run dev
```

Backend will start on `http://localhost:5000`

---

## Step 3: Frontend Setup

The frontend is already configured to communicate with the backend.

### 3.1 Verify Frontend Environment
The frontend reads from `.env.local` which is already created with:
```
VITE_API_URL=http://localhost:5000
```

### 3.2 Start Frontend (if not already running)
```bash
npm run dev
```

Frontend will start on `http://localhost:8000`

---

## Step 4: Test Authentication

1. Open browser and go to `http://localhost:8000`
2. Click the user icon (profile button) in the top-right corner
3. Click "Sign In / Sign Up"
4. Try registering a new account
5. After successful registration, you'll be logged in
6. Click the user icon again to see your profile or logout

---

## Project Structure

```
project-root/
├── src/
│   ├── context/
│   │   └── AuthContext.tsx      # Authentication state management
│   ├── components/
│   │   ├── AuthModal.tsx        # Login/Register modal
│   │   └── Navbar.tsx           # Updated with auth integration
│   └── ...
├── server/
│   ├── config/
│   │   ├── database.js          # PostgreSQL connection
│   │   └── setupDb.js           # Database initialization
│   ├── routes/
│   │   └── auth.js              # Auth endpoints
│   ├── middleware/
│   │   └── auth.js              # JWT authentication
│   ├── server.js                # Express server
│   └── package.json
└── .env.local                   # Frontend API config
```

---

## API Endpoints

### POST `/api/auth/register`
Register a new user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### POST `/api/auth/login`
Login an existing user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### GET `/api/auth/me`
Get current user info (requires authentication token).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "name": "John Doe",
  "created_at": "2024-03-23T12:00:00.000Z"
}
```

### POST `/api/auth/logout`
Logout the current user (requires authentication token).

---

## Troubleshooting

### "Port 5000 is already in use"
Change the PORT in `.env`:
```env
PORT=5001
```

### "ECONNREFUSED - PostgreSQL connection failed"
- Ensure PostgreSQL is running: `psql -U postgres`
- Check credentials in `.env`
- Verify DB_HOST is correct (usually `localhost`)

### "Database setup failed"
```bash
# Delete the database and recreate
psql -U postgres -c "DROP DATABASE IF EXISTS neurosync_ai;"
npm run db:setup
```

### Module not found errors
```bash
cd server
npm install
cd ..
npm install
```

### CORS errors in browser console
Ensure backend is running on correct port and `.env.local` has correct API URL.

---

## Security Notes

⚠️ **Important for Production:**
- Generate a strong JWT_SECRET key (at least 32 characters)
- Never commit `.env` file to version control
- Use environment-specific variables
- Enable HTTPS in production
- Consider implementing password reset functionality
- Add rate limiting for login attempts
- Use HTTPS for all API calls in production

---

## Next Steps

After authentication is working:
1. Add user preferences/settings integration
2. Create protected routes that require authentication
3. Add email verification
4. Implement password reset functionality
5. Add role-based access control (admin, users, etc.)

---

## Need Help?

Check the following files for implementation details:
- **AuthContext.tsx**: Token management and user state
- **AuthModal.tsx**: Login/Register form UI
- **server/routes/auth.js**: Authentication endpoints
- **server/config/database.js**: Database configuration
