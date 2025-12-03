#!/bin/bash

# Database Setup Script for Coding Interview Platform
# This script initializes the PostgreSQL database

echo "🔧 Setting up PostgreSQL database..."

# Database credentials from .env
DB_HOST="localhost"
DB_PORT="5432"
DB_NAME="coding_interview"
DB_USER="tsinjo"
DB_PASSWORD="nantosoa"

# Check if PostgreSQL is running
if ! pg_isready -h $DB_HOST -p $DB_PORT &> /dev/null; then
    echo "❌ PostgreSQL is not running on $DB_HOST:$DB_PORT"
    echo "Please start PostgreSQL service first:"
    echo "  sudo systemctl start postgresql    # Linux systemd"
    echo "  sudo service postgresql start      # Linux SysV"
    echo "  brew services start postgresql     # macOS"
    exit 1
fi

echo "✅ PostgreSQL is running"

# Check if database exists
if psql -h $DB_HOST -p $DB_PORT -U $DB_USER -lqt | cut -d \| -f 1 | grep -qw $DB_NAME; then
    echo "⚠️  Database '$DB_NAME' already exists"
    read -p "Do you want to drop and recreate it? (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Dropping database..."
        PGPASSWORD=$DB_PASSWORD dropdb -h $DB_HOST -p $DB_PORT -U $DB_USER $DB_NAME
        echo "✅ Database dropped"
    else
        echo "Skipping database creation"
        exit 0
    fi
fi

# Create database
echo "Creating database '$DB_NAME'..."
PGPASSWORD=$DB_PASSWORD createdb -h $DB_HOST -p $DB_PORT -U $DB_USER $DB_NAME
if [ $? -eq 0 ]; then
    echo "✅ Database created successfully"
else
    echo "❌ Failed to create database"
    exit 1
fi

# Apply schema
echo "Applying database schema..."
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f database/schema.sql
if [ $? -eq 0 ]; then
    echo "✅ Schema applied successfully"
else
    echo "❌ Failed to apply schema"
    exit 1
fi

# Verify setup
echo ""
echo "🔍 Verifying database setup..."
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "\dt"

echo ""
echo "✅ Database setup complete!"
echo ""
echo "You can now:"
echo "  1. Start the backend server: npm run dev"
echo "  2. Test login with demo accounts:"
echo "     - Username: tsinjo, Password: password123 (Admin)"
echo "     - Username: demo_candidate, Password: password123"
echo "     - Username: demo_recruiter, Password: password123"
