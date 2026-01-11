#!/bin/bash

# Supabase Setup Script
# This script helps verify your Supabase connection and set up the database

set -e

echo "🚀 Trading Platform Admin - Supabase Setup"
echo "=========================================="
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << 'EOF'
# Database - Replace with your Supabase connection string
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.xxxxx.supabase.co:5432/postgres?schema=public"

# JWT
JWT_SECRET="change-this-to-a-random-secret-in-production"
JWT_EXPIRES_IN="24h"

# App
NODE_ENV="development"
NEXT_PUBLIC_APP_ENV="staging"

# Session
SESSION_SECRET="change-this-to-a-random-secret-in-production"
EOF
    echo "✅ .env file created"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env and set your Supabase DATABASE_URL!"
    echo "   Get it from: Supabase Dashboard → Settings → Database → Connection string"
    echo ""
    read -p "Press Enter after you've updated .env with your Supabase connection string..."
fi

# Check if DATABASE_URL is configured
if grep -q "YOUR_PASSWORD\|xxxxx" .env; then
    echo "❌ Please configure DATABASE_URL in .env file"
    echo "   Get your connection string from: Supabase Dashboard → Settings → Database"
    echo "   Format: postgresql://postgres:PASSWORD@db.xxxxx.supabase.co:5432/postgres?schema=public"
    exit 1
fi

echo "📦 Installing dependencies..."
npm install

echo ""
echo "🔧 Generating Prisma Client..."
npx prisma generate

echo ""
echo "🗄️  Pushing database schema to Supabase..."
echo "   This will create all tables in your Supabase database..."
npx prisma db push

echo ""
echo "✅ Database setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Create an admin user:"
echo "   npm run create-admin admin@example.com password123 SUPER_ADMIN"
echo ""
echo "2. Start the development server:"
echo "   npm run dev"
echo ""
echo "3. Visit: http://localhost:3000/login"
echo ""
echo "💡 Tip: View your database in Supabase Dashboard → Table Editor"
