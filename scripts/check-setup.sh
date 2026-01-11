#!/bin/bash

echo "🔍 Checking system setup..."
echo ""

# Check Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "✅ Node.js: $NODE_VERSION"
else
    echo "❌ Node.js: Not found"
    echo "   Install from: https://nodejs.org/"
fi

# Check npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo "✅ npm: $NPM_VERSION"
else
    echo "❌ npm: Not found"
fi

# Check PostgreSQL
if command -v psql &> /dev/null; then
    PSQL_VERSION=$(psql --version | head -n1)
    echo "✅ PostgreSQL: $PSQL_VERSION"
    
    # Check if PostgreSQL is running
    if pg_isready &> /dev/null; then
        echo "✅ PostgreSQL: Running"
    else
        echo "⚠️  PostgreSQL: Installed but not running"
        echo "   Start with: brew services start postgresql@14 (macOS)"
    fi
else
    echo "❌ PostgreSQL: Not found"
    echo ""
    echo "📦 Installation options:"
    echo ""
    echo "Option 1: Install via Homebrew (macOS)"
    echo "  1. Install Homebrew: /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
    echo "  2. Install PostgreSQL: brew install postgresql@14"
    echo "  3. Start service: brew services start postgresql@14"
    echo ""
    echo "Option 2: Use Docker"
    echo "  docker run --name trading-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=trading_admin -p 5432:5432 -d postgres:14"
    echo ""
    echo "Option 3: Download installer"
    echo "  macOS: https://postgresapp.com/"
    echo "  Windows: https://www.postgresql.org/download/windows/"
    echo "  Linux: sudo apt-get install postgresql postgresql-contrib"
fi

# Check Docker (alternative)
if command -v docker &> /dev/null; then
    echo "✅ Docker: Available (can use as PostgreSQL alternative)"
fi

# Check .env file
if [ -f .env ]; then
    echo "✅ .env file: Exists"
    if grep -q "postgresql://user:password" .env; then
        echo "⚠️  .env: DATABASE_URL needs to be configured"
    else
        echo "✅ .env: DATABASE_URL appears configured"
    fi
else
    echo "❌ .env file: Not found"
    echo "   Run: cp .env.example .env"
fi

echo ""
echo "📚 Next steps:"
echo "  1. Ensure PostgreSQL is installed and running"
echo "  2. Create database: psql postgres -c 'CREATE DATABASE trading_admin;'"
echo "  3. Configure .env with your DATABASE_URL"
echo "  4. Run: npm install"
echo "  5. Run: npm run db:generate && npm run db:push"
echo "  6. Run: npm run create-admin admin@example.com password123 SUPER_ADMIN"
echo "  7. Run: npm run dev"
