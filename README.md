# Trading Platform Admin Dashboard

Production-grade admin dashboard for financial trading platform operations. Built with Next.js, TypeScript, PostgreSQL, and Prisma.

## Features

- **Role-Based Access Control (RBAC)**: Six admin roles with granular permissions
- **Comprehensive Audit Logging**: Immutable logs of all sensitive actions
- **User Management**: Search, filter, lock/unlock accounts, freeze withdrawals
- **KYC/Compliance**: Document review, case management, AML tracking
- **Trading & Markets**: Market controls, circuit breakers, halt/resume
- **Orders & Trades**: Order lifecycle tracking, admin cancellation
- **Wallets & Transactions**: Two-person approval for withdrawals, asset management
- **Risk Management**: Exposure tracking, fraud signals, emergency controls
- **Support**: Ticket management with user context
- **Reports & Analytics**: Revenue reports, KYC funnel, exports

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with session tracking
- **Authorization**: RBAC middleware

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or Supabase)
- npm or yarn

### Quick Start with Supabase (Recommended)

**Easiest option - no local PostgreSQL needed!**

1. **Create Supabase Project**
   - Go to https://supabase.com and create a free account
   - Create a new project
   - Save your database password

2. **Get Connection String**
   - In Supabase Dashboard → Settings → Database
   - Copy the connection string (URI format)
   - Replace `[YOUR-PASSWORD]` with your password
   - Add `?schema=public` at the end

3. **Configure Environment**

```bash
# Update .env with your Supabase connection string
DATABASE_URL="postgresql://postgres:yourpassword@db.xxxxx.supabase.co:5432/postgres?schema=public"
```

4. **Run Setup**

```bash
# Automated setup
./scripts/setup-supabase.sh

# Or manual:
npm install
npm run db:generate
npm run db:push
npm run create-admin admin@example.com password123 SUPER_ADMIN
npm run dev
```

📚 **Full Supabase Guide**: See `docs/SUPABASE_ONLINE_SETUP.md`

---

### Local PostgreSQL Setup

1. **Install PostgreSQL** (if not using Supabase)
   - macOS: `brew install postgresql@14 && brew services start postgresql@14`
   - Or use Docker: `docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:14`

2. **Create Database**

```bash
createdb trading_admin
```

3. **Configure Environment**

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/trading_admin?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="24h"
NODE_ENV="development"
NEXT_PUBLIC_APP_ENV="staging"
SESSION_SECRET="your-session-secret-change-in-production"
```

4. **Setup Database**

```bash
npm install
npm run db:generate
npm run db:push
npm run create-admin admin@example.com password123 SUPER_ADMIN
npm run dev
```

📚 **Full Local Setup Guide**: See `DATABASE_SETUP.md` or `SETUP_INSTRUCTIONS.md`

---

Visit `http://localhost:3000/login` and sign in with your admin credentials.

## Admin Roles

- **SUPER_ADMIN**: Full access to all features
- **OPS_ADMIN**: User management, market controls, order management
- **COMPLIANCE_ADMIN**: KYC review, compliance cases, withdrawal approval
- **RISK_ADMIN**: Risk monitoring, exposure tracking, emergency controls
- **FINANCE_ADMIN**: Wallet management, transaction approval, reports
- **SUPPORT_ADMIN**: Ticket management, user notes

## Deployment

📚 **Free Deployment Guide**: See `docs/DEPLOYMENT_FREE.md`

**Quick Deploy to Vercel (Free):**
1. Push code to GitHub
2. Import to Vercel (https://vercel.com)
3. Add environment variables (DATABASE_URL, JWT_SECRET, etc.)
4. Deploy!

**Recommended Stack:**
- **Hosting**: Vercel (free tier)
- **Database**: Supabase (free tier)
- **Total Cost**: $0/month

## Security Features

- **Immutable Audit Logs**: All sensitive actions are logged with before/after values
- **Two-Person Approval**: Large withdrawals require two admin approvals
- **Reason Required**: Critical actions require a reason input
- **Session Tracking**: Admin sessions tracked with IP and user agent
- **Permission Checks**: Every API endpoint validates permissions
- **No Hard Deletes**: Financial data is never hard deleted

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/logout` - Admin logout
- `GET /api/auth/me` - Get current admin

### Users
- `GET /api/users` - List users (with filters)
- `GET /api/users/[id]` - Get user details
- `POST /api/users/[id]/[action]` - User actions (lock, unlock, freeze, etc.)
- `GET /api/users/[id]/balances` - User balances
- `GET /api/users/[id]/sessions` - User sessions
- `GET /api/users/[id]/notes` - Internal notes
- `POST /api/users/[id]/notes` - Add note

### Wallets
- `GET /api/wallets/withdrawals` - Withdrawal queue
- `POST /api/wallets/withdrawals/[id]/approve` - Approve withdrawal
- `POST /api/wallets/withdrawals/[id]/reject` - Reject withdrawal
- `GET /api/wallets/deposits` - Deposit queue
- `GET /api/wallets/assets` - Asset list
- `POST /api/wallets/assets/[id]/pause-withdrawals` - Pause withdrawals
- `POST /api/wallets/assets/[id]/resume-withdrawals` - Resume withdrawals

### Audit
- `GET /api/audit` - Get audit logs (with filters)
- `GET /api/audit/export` - Export audit logs as JSON

## Development

### Database Management

```bash
# Open Prisma Studio
npm run db:studio

# Create a new migration
npm run db:migrate

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Code Structure

```
/app
  /api          - API routes
  /audit        - Audit log viewer
  /users        - User management
  /wallets      - Wallets & transactions
  /login        - Login page
  page.tsx      - Overview dashboard

/components
  /layout       - TopBar, Sidebar, ContextPanel
  /users        - User management components
  /wallets      - Wallet components
  /audit        - Audit log components
  /dashboard    - Overview components

/lib
  auth.ts       - Authentication utilities
  rbac.ts       - Role-based access control
  audit.ts      - Audit logging
  middleware.ts - API middleware
  db.ts         - Prisma client
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use strong, unique secrets for `JWT_SECRET` and `SESSION_SECRET`
3. Configure PostgreSQL connection pooling
4. Set up proper CORS policies
5. Enable HTTPS
6. Configure rate limiting
7. Set up monitoring and alerting
8. Regular database backups
9. Review and test all permission checks
10. Enable audit log archival

## License

Proprietary - Internal use only
