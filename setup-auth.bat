@echo off
echo.
echo ============================================================
echo        NeuroSync AI - Authentication System Setup
echo ============================================================
echo.
echo This script will help you set up the authentication system.
echo.
echo Prerequisites:
echo - Node.js 16+ installed
echo - PostgreSQL 12+ installed and running
echo.
pause

echo.
echo [Step 1/3] Installing backend dependencies...
cd server
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)
cd ..

echo.
echo [Step 2/3] Configure your .env file...
echo.
echo Please edit: server\.env
echo With your PostgreSQL credentials
echo.
echo Default values:
echo   DB_HOST=localhost
echo   DB_PORT=5432
echo   DB_NAME=neurosync_ai
echo   DB_USER=postgres
echo   DB_PASSWORD=(your postgres password)
echo.
pause

echo.
echo [Step 3/3] Running database setup...
cd server
call npm run db:setup
if errorlevel 1 (
    echo ERROR: Database setup failed
    echo Check your .env file and PostgreSQL connection
    pause
    exit /b 1
)
cd ..

echo.
echo ============================================================
echo         ✅ Setup Complete!
echo ============================================================
echo.
echo Next steps:
echo 1. Start frontend:  npm run dev
echo 2. Start backend:   cd server && npm run dev
echo 3. Open browser:    http://localhost:8000
echo 4. Click user icon in navbar to sign in/up
echo.
echo For detailed help, see: AUTHENTICATION_SETUP.md
echo.
pause
