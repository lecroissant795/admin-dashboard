#!/bin/bash

# Database Setup Script for Trading Platform Admin
# This script helps set up PostgreSQL database and run migrations

set -e

echo "🚀 Trading Platform Admin - Database Setup"
echo "=========================================="
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ .env file created"
    echo ""
    echo "⚠️  Please edit .env and set your DATABASE_URL before continuing!"
    echo "   Example: postgresql://username:password@localhost:5432/trading_admin"
    echo ""
    read -p "Press Enter after you've updated .env..."
fi

# Check if DATABASE_URL is set
if ! grep -q "DATABASE_URL=" .env || grep -q "postgresql://user:password" .env; then
    echo "❌ Please set DATABASE_URL in .env file"
    echo "   Format: postgresql://username:password@localhost:5432/trading_admin"
    exit 1
fi

echo "📦 Installing dependencies..."
npm install

echo ""
echo "🔧 Generating Prisma Client..."
npx prisma generate

echo ""
echo "🗄️  Pushing database schema..."
npx prisma db push

echo ""
echo "✅ Database setup complete!"
echo ""
echo "Next steps:"
echo "1. Create an admin user: npm run create-admin admin@example.com password123 SUPER_ADMIN"
echo "2. Start the dev server: npm run dev"
echo "3. Open Prisma Studio (optional): npm run db:studio"
