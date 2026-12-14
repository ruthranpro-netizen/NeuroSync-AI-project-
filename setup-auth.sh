#!/bin/bash

echo ""
echo "============================================================"
echo "        NeuroSync AI - Authentication System Setup"
echo "============================================================"
echo ""
echo "This script will help you set up the authentication system."
echo ""
echo "Prerequisites:"
echo "- Node.js 16+ installed"
echo "- PostgreSQL 12+ installed and running"
echo ""
read -p "Press Enter to continue..."

echo ""
echo "[Step 1/3] Installing backend dependencies..."
cd server
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install backend dependencies"
    read -p "Press Enter to exit..."
    exit 1
fi
cd ..

echo ""
echo "[Step 2/3] Configuring environment..."
echo ""
echo "Please edit: server/.env"
echo "With your PostgreSQL credentials"
echo ""
echo "Default values:"
echo "  DB_HOST=localhost"
echo "  DB_PORT=5432"
echo "  DB_NAME=neurosync_ai"
echo "  DB_USER=postgres"
echo "  DB_PASSWORD=(your postgres password)"
echo ""
read -p "Press Enter when ready to continue..."

echo ""
echo "[Step 3/3] Running database setup..."
cd server
npm run db:setup
if [ $? -ne 0 ]; then
    echo "ERROR: Database setup failed"
    echo "Check your .env file and PostgreSQL connection"
    read -p "Press Enter to exit..."
    exit 1
fi
cd ..

echo ""
echo "============================================================"
echo "         ✅ Setup Complete!"
echo "============================================================"
echo ""
echo "Next steps:"
echo "1. Start frontend:  npm run dev"
echo "2. Start backend:   cd server && npm run dev"
echo "3. Open browser:    http://localhost:8000"
echo "4. Click user icon in navbar to sign in/up"
echo ""
echo "For detailed help, see: AUTHENTICATION_SETUP.md"
echo ""
read -p "Press Enter to exit..."
