#!/bin/bash

# Supabase Local Setup Script
# This script helps set up Supabase locally using the CLI

set -e

echo "🚀 Trading Platform Admin - Supabase Local Setup"
echo "================================================"
echo ""

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo "❌ Docker is not running!"
    echo "   Please start Docker Desktop and try again."
    echo "   Download: https://www.docker.com/products/docker-desktop"
    exit 1
fi
echo "✅ Docker is running"

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI is not installed"
    echo ""
    echo "📦 Install Supabase CLI:"
    echo "   macOS: brew install supabase/tap/supabase"
    echo "   Or: npm install -g supabase"
    echo ""
    read -p "Press Enter after installing Supabase CLI, or Ctrl+C to exit..."
fi

# Check if supabase directory exists
if [ ! -d "supabase" ]; then
    echo "📁 Initializing Supabase project..."
    supabase init
    echo "✅ Supabase initialized"
else
    echo "✅ Supabase already initialized"
fi

# Check if Supabase is running
if supabase status &> /dev/null; then
    echo "✅ Supabase is already running"
    echo ""
    echo "📋 Current connection details:"
    supabase status
else
    echo "🚀 Starting Supabase (this may take 2-3 minutes on first run)..."
    supabase start
    
    echo ""
    echo "✅ Supabase started!"
    echo ""
    echo "📋 Connection details:"
    supabase status
fi

# Extract DB URL from status
DB_URL=$(supabase status --output json 2>/dev/null | grep -o '"DB_URL":"[^"]*"' | cut -d'"' -f4 || echo "")

if [ -z "$DB_URL" ]; then
    # Fallback: try to get from status output
    DB_URL=$(supabase status 2>/dev/null | grep "DB URL" | awk '{print $3}' || echo "postgresql://postgres:postgres@localhost:54322/postgres")
fi

# Add schema parameter
DB_URL="${DB_URL}?schema=public"

echo ""
echo "📝 Updating .env file..."

# Create or update .env
if [ ! -f .env ]; then
    cat > .env << EOF
# Database - Local Supabase
DATABASE_URL="${DB_URL}"

# JWT
JWT_SECRET="super-secret-jwt-token-with-at-least-32-characters-long"
JWT_EXPIRES_IN="24h"

# App
NODE_ENV="development"
NEXT_PUBLIC_APP_ENV="staging"

# Session
SESSION_SECRET="change-this-to-a-random-secret-in-production"
EOF
    echo "✅ .env file created"
else
    # Update DATABASE_URL in existing .env
    if grep -q "DATABASE_URL=" .env; then
        # Use sed to update (macOS compatible)
        if [[ "$OSTYPE" == "darwin"* ]]; then
            sed -i '' "s|DATABASE_URL=.*|DATABASE_URL=\"${DB_URL}\"|" .env
        else
            sed -i "s|DATABASE_URL=.*|DATABASE_URL=\"${DB_URL}\"|" .env
        fi
        echo "✅ Updated DATABASE_URL in .env"
    else
        echo "DATABASE_URL=\"${DB_URL}\"" >> .env
        echo "✅ Added DATABASE_URL to .env"
    fi
fi

echo ""
echo "📦 Installing dependencies..."
npm install

echo ""
echo "🔧 Generating Prisma Client..."
npx prisma generate

echo ""
echo "🗄️  Pushing database schema to local Supabase..."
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
echo "💡 Useful commands:"
echo "   - View Supabase Studio: open http://localhost:54323"
echo "   - Check status: supabase status"
echo "   - Stop Supabase: supabase stop"
echo "   - Start Supabase: supabase start"
