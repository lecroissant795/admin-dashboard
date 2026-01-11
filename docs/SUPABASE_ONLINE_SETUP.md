# Connecting to Supabase Online (Remote)

This guide will walk you through connecting your Trading Platform Admin Dashboard to a remote Supabase database.

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)
- npm or yarn

---

## Step-by-Step Guide

### Step 1: Create a Supabase Project

1. **Go to Supabase**
   - Visit https://supabase.com
   - Sign up or log in

2. **Create New Project**
   - Click "New Project"
   - Choose your organization
   - Fill in project details:
     - **Name**: Trading Platform Admin (or any name)
     - **Database Password**: Create a strong password (save this!)
     - **Region**: Choose closest to you
     - **Pricing Plan**: Free tier is fine for development

3. **Wait for Setup**
   - Project creation takes 1-2 minutes
   - You'll see a progress indicator

---

### Step 2: Get Your Connection String

1. **Open Project Settings**
   - In your Supabase dashboard, click on your project
   - Go to **Settings** (gear icon in sidebar)
   - Click **Database**

2. **Find Connection String**
   - Scroll to **Connection string** section
   - Select **URI** tab (not Connection pooling)
   - You'll see something like:
     ```
     postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
     ```

3. **Copy the Connection String**
   - Click the copy icon
   - Replace `[YOUR-PASSWORD]` with your actual database password
   - Add `?schema=public` at the end
   - Final format should be:
     ```
     postgresql://postgres:your-actual-password@db.xxxxx.supabase.co:5432/postgres?schema=public
     ```

---

### Step 3: Configure Your Project

#### Option A: Automated Setup (Recommended)

1. **Run the setup script**:
   ```bash
   chmod +x scripts/setup-supabase.sh
   ./scripts/setup-supabase.sh
   ```

2. **When prompted**, paste your connection string into the `.env` file

#### Option B: Manual Setup

1. **Create `.env` file** (if it doesn't exist):
   ```bash
   touch .env
   ```

2. **Edit `.env` file** and add:
   ```env
   # Database - Supabase Online
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.xxxxx.supabase.co:5432/postgres?schema=public"

   # JWT
   JWT_SECRET="change-this-to-a-random-secret-in-production-min-32-chars"
   JWT_EXPIRES_IN="24h"

   # App
   NODE_ENV="development"
   NEXT_PUBLIC_APP_ENV="staging"

   # Session
   SESSION_SECRET="change-this-to-a-random-secret-in-production-min-32-chars"

   # Market Data (Optional)
   MARKET_DATA_PROVIDER="binance"

   # Cron (Optional - for automatic market updates)
   CRON_SECRET="your-random-secret-token-here"
   ```

3. **Replace placeholders**:
   - Replace `YOUR_PASSWORD` with your actual Supabase database password
   - Replace `xxxxx` with your actual Supabase project reference
   - Generate random secrets for `JWT_SECRET` and `SESSION_SECRET` (use at least 32 characters)

---

### Step 4: Install Dependencies

```bash
npm install
```

---

### Step 5: Generate Prisma Client

```bash
npm run db:generate
```

This generates the Prisma client based on your schema.

---

### Step 6: Push Database Schema to Supabase

This will create all tables in your Supabase database:

```bash
npm run db:push
```

You should see output like:
```
✔ Generated Prisma Client
✔ Pushed database schema to Supabase
```

**Note**: If you see any errors, check:
- Your connection string is correct
- Your database password is correct
- Your internet connection is working
- Supabase project is active (not paused)

---

### Step 7: Verify Database Setup

1. **Check Supabase Dashboard**
   - Go to **Table Editor** in your Supabase dashboard
   - You should see all your tables created:
     - Admin
     - AdminSession
     - AuditLog
     - User
     - Market
     - Order
     - Trade
     - And many more...

2. **Or use Prisma Studio**:
   ```bash
   npm run db:studio
   ```
   - Opens at http://localhost:5555
   - You can browse your database

---

### Step 8: Create Your First Admin User

```bash
npm run create-admin your-email@example.com your-password SUPER_ADMIN
```

Replace:
- `your-email@example.com` with your email
- `your-password` with a secure password
- `SUPER_ADMIN` is the role (you can use other roles too)

**Available Roles:**
- `SUPER_ADMIN` - Full access
- `OPS_ADMIN` - Operations
- `COMPLIANCE_ADMIN` - Compliance
- `RISK_ADMIN` - Risk management
- `FINANCE_ADMIN` - Finance
- `SUPPORT_ADMIN` - Support

---

### Step 9: Start the Development Server

```bash
npm run dev
```

The app will start at http://localhost:3000

---

### Step 10: Login

1. **Open your browser**: http://localhost:3000/login
2. **Enter credentials**: Use the email and password you created in Step 8
3. **You're in!** 🎉

---

## Troubleshooting

### Connection Issues

**Error: "Can't reach database server"**
- Check your connection string is correct
- Verify your Supabase project is active (not paused)
- Check your internet connection
- Try pinging: `ping db.xxxxx.supabase.co`

**Error: "password authentication failed"**
- Double-check your database password
- Make sure you replaced `[YOUR-PASSWORD]` in the connection string
- Try resetting your database password in Supabase Dashboard

**Error: "relation does not exist"**
- Run `npm run db:push` again
- Check if tables were created in Supabase Table Editor

### Schema Push Issues

**Error: "Migration failed"**
- Check Supabase project is not paused
- Verify connection string format
- Try running `npx prisma db push --force-reset` (⚠️ This will delete all data!)

**Error: "Prisma schema validation"**
- Run `npx prisma validate` to check schema
- Make sure Prisma client is generated: `npm run db:generate`

### Authentication Issues

**Can't login after creating admin**
- Verify admin was created: Check `Admin` table in Supabase
- Check password was hashed correctly
- Try creating another admin user
- Check browser console for errors

---

## Environment Variables Reference

### Required Variables

```env
DATABASE_URL="postgresql://postgres:password@db.xxxxx.supabase.co:5432/postgres?schema=public"
JWT_SECRET="your-jwt-secret-min-32-characters"
SESSION_SECRET="your-session-secret-min-32-characters"
```

### Optional Variables

```env
# App Environment
NODE_ENV="development"                    # development | production
NEXT_PUBLIC_APP_ENV="staging"            # staging | production

# JWT Settings
JWT_EXPIRES_IN="24h"                     # Token expiration

# Market Data
MARKET_DATA_PROVIDER="binance"            # binance | coingecko

# Cron Jobs
CRON_SECRET="your-cron-secret"           # For protecting cron endpoints
```

---

## Security Best Practices

1. **Never commit `.env` file**
   - Already in `.gitignore`
   - Use environment variables in production

2. **Use strong secrets**
   - Generate random strings for JWT_SECRET and SESSION_SECRET
   - Use at least 32 characters
   - Use different secrets for production

3. **Protect your database password**
   - Don't share connection strings
   - Use Supabase's connection pooling in production
   - Rotate passwords regularly

4. **Production deployment**
   - Set environment variables in your hosting platform (Vercel, etc.)
   - Use Supabase's connection pooling URL for production
   - Enable SSL/TLS connections

---

## Supabase Dashboard Features

Once connected, you can use Supabase features:

1. **Table Editor** - View and edit data directly
2. **SQL Editor** - Run custom queries
3. **Database Settings** - Manage connections, backups
4. **API** - Access Supabase REST API (optional)
5. **Auth** - Supabase Auth (we use our own, but available)
6. **Storage** - File storage (for KYC documents, etc.)

---

## Next Steps

1. **Seed sample data** (optional):
   ```bash
   npm run seed-markets
   ```

2. **Update market data**:
   - Go to Markets page
   - Click "Update Market Data" button

3. **Set up automatic updates**:
   - See `docs/MARKET_DATA_AUTOMATION.md`
   - Configure cron jobs for automatic market data updates

4. **Deploy to production**:
   - See deployment guides
   - Set environment variables in hosting platform
   - Use Supabase connection pooling URL

---

## Quick Reference Commands

```bash
# Setup
npm install
npm run db:generate
npm run db:push

# Create admin
npm run create-admin email@example.com password SUPER_ADMIN

# Development
npm run dev

# Database tools
npm run db:studio          # Open Prisma Studio
npm run db:push           # Push schema changes
npm run db:migrate        # Create migration

# Market data
npm run seed-markets      # Add sample markets
npm run clear-markets     # Remove all markets
npm run market-data:update # Update market data
```

---

## Support

If you encounter issues:

1. Check Supabase status: https://status.supabase.com
2. Check Supabase logs in dashboard
3. Verify connection string format
4. Check Prisma logs: `npx prisma db push --verbose`
5. Review error messages carefully

---

## Connection String Format

**Standard Format:**
```
postgresql://postgres:PASSWORD@db.PROJECT_REF.supabase.co:5432/postgres?schema=public
```

**With Connection Pooling (Production):**
```
postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres?schema=public
```

Get the pooling URL from: Supabase Dashboard → Settings → Database → Connection Pooling

---

**That's it! You're now connected to Supabase online.** 🚀
