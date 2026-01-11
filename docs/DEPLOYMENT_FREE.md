# Free Deployment Guide

This guide covers deploying your Trading Platform Admin Dashboard for free using various hosting platforms.

## Option 1: Vercel (Recommended - Best for Next.js)

**Why Vercel?**
- ✅ Made by the creators of Next.js
- ✅ Free tier with generous limits
- ✅ Automatic deployments from GitHub
- ✅ Built-in environment variables
- ✅ Free SSL certificates
- ✅ Global CDN
- ✅ Already configured (vercel.json exists)

### Step 1: Prepare Your Code

1. **Push to GitHub** (if not already):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/your-repo.git
   git push -u origin main
   ```

2. **Make sure `.env` is in `.gitignore`** (should already be there)

### Step 2: Deploy to Vercel

1. **Sign up for Vercel**
   - Go to https://vercel.com
   - Sign up with GitHub (free)

2. **Import Project**
   - Click "Add New Project"
   - Select your GitHub repository
   - Vercel will auto-detect Next.js

3. **Configure Project**
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)

4. **Set Environment Variables**
   Click "Environment Variables" and add:
   
   ```
   DATABASE_URL=postgresql://postgres:password@db.xxxxx.supabase.co:5432/postgres?schema=public
   JWT_SECRET=your-random-secret-min-32-characters
   SESSION_SECRET=your-random-secret-min-32-characters
   NODE_ENV=production
   NEXT_PUBLIC_APP_ENV=production
   MARKET_DATA_PROVIDER=binance
   CRON_SECRET=your-random-secret-for-cron
   ```
   
   **Important**: 
   - Use your actual Supabase connection string
   - Generate strong random secrets (at least 32 characters)
   - You can use: `openssl rand -base64 32` to generate secrets

5. **Deploy**
   - Click "Deploy"
   - Wait 2-3 minutes
   - Your app will be live at `your-project.vercel.app`

### Step 3: Configure Custom Domain (Optional)

1. Go to Project Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions

### Step 4: Enable Cron Jobs (Automatic Market Updates)

The `vercel.json` file is already configured. Cron jobs will run automatically:
- Market data updates every 5 minutes
- No additional setup needed

### Vercel Free Tier Limits

- ✅ 100GB bandwidth/month
- ✅ Unlimited deployments
- ✅ Automatic SSL
- ✅ Global CDN
- ✅ Serverless functions (100GB-hours/month)
- ✅ Cron jobs included

---

## Option 2: Netlify (Alternative)

**Free Tier:**
- 100GB bandwidth/month
- 300 build minutes/month
- Free SSL

### Steps:

1. **Sign up**: https://netlify.com
2. **Connect GitHub**: Import your repository
3. **Build Settings**:
   - Build command: `npm run build`
   - Publish directory: `.next`
4. **Environment Variables**: Add all env vars in Site Settings
5. **Deploy**: Click "Deploy site"

**Note**: Netlify doesn't support cron jobs natively. You'd need to use external services for scheduled tasks.

---

## Option 3: Railway (Alternative)

**Free Tier:**
- $5 credit/month (enough for small apps)
- PostgreSQL included
- Easy deployment

### Steps:

1. **Sign up**: https://railway.app
2. **New Project**: Create from GitHub
3. **Add PostgreSQL**: Railway provides free PostgreSQL
4. **Deploy**: Railway auto-detects Next.js
5. **Environment Variables**: Set in project settings

**Note**: Railway provides its own PostgreSQL, so you might not need Supabase.

---

## Option 4: Render (Alternative)

**Free Tier:**
- 750 hours/month
- Free SSL
- PostgreSQL available

### Steps:

1. **Sign up**: https://render.com
2. **New Web Service**: Connect GitHub repo
3. **Build Settings**:
   - Build command: `npm run build`
   - Start command: `npm start`
4. **Environment Variables**: Add in Environment tab
5. **Deploy**: Render will deploy automatically

---

## Option 5: Fly.io (Alternative)

**Free Tier:**
- 3 shared VMs
- 3GB persistent volumes
- 160GB outbound data transfer

### Steps:

1. **Install Fly CLI**: `curl -L https://fly.io/install.sh | sh`
2. **Sign up**: `fly auth signup`
3. **Launch**: `fly launch`
4. **Set secrets**: `fly secrets set DATABASE_URL=...`

---

## Recommended: Vercel Deployment (Step-by-Step)

### Complete Vercel Setup

1. **Create GitHub Repository**
   ```bash
   # If you haven't already
   git init
   git add .
   git commit -m "Ready for deployment"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

2. **Go to Vercel**
   - Visit https://vercel.com
   - Click "Sign Up" → "Continue with GitHub"
   - Authorize Vercel

3. **Import Project**
   - Click "Add New..." → "Project"
   - Find your repository
   - Click "Import"

4. **Configure Build Settings**
   - Framework Preset: Next.js (auto)
   - Root Directory: `./`
   - Build Command: `npm run build` (auto)
   - Output Directory: `.next` (auto)
   - Install Command: `npm install` (auto)

5. **Add Environment Variables**
   
   Click "Environment Variables" and add each:
   
   | Name | Value | Environment |
   |------|-------|-------------|
   | `DATABASE_URL` | Your Supabase connection string | Production, Preview, Development |
   | `JWT_SECRET` | Random 32+ char string | Production, Preview, Development |
   | `SESSION_SECRET` | Random 32+ char string | Production, Preview, Development |
   | `NODE_ENV` | `production` | Production |
   | `NEXT_PUBLIC_APP_ENV` | `production` | Production, Preview |
   | `MARKET_DATA_PROVIDER` | `binance` | Production, Preview, Development |
   | `CRON_SECRET` | Random secret | Production |
   
   **Generate secrets:**
   ```bash
   # Generate random secrets
   openssl rand -base64 32  # For JWT_SECRET
   openssl rand -base64 32  # For SESSION_SECRET
   openssl rand -base64 32  # For CRON_SECRET
   ```

6. **Deploy**
   - Click "Deploy"
   - Wait 2-3 minutes
   - Your app will be live!

7. **Access Your App**
   - URL: `https://your-project-name.vercel.app`
   - You can add custom domain later

### Post-Deployment Steps

1. **Create Admin User**
   - SSH into Vercel or use Vercel CLI:
   ```bash
   npm i -g vercel
   vercel login
   vercel env pull .env.local
   npm run create-admin admin@example.com password123 SUPER_ADMIN
   ```
   
   Or use Supabase SQL Editor:
   ```sql
   -- Run the create-admin script locally first to get the password hash
   -- Then insert into Supabase
   INSERT INTO "Admin" (id, email, "passwordHash", role, "fullName", "isActive")
   VALUES (
     gen_random_uuid(),
     'admin@example.com',
     '$2a$10$...', -- Your hashed password
     'SUPER_ADMIN',
     'Admin User',
     true
   );
   ```

2. **Verify Deployment**
   - Visit your Vercel URL
   - Login with admin credentials
   - Check all features work

3. **Set Up Custom Domain** (Optional)
   - Go to Project Settings → Domains
   - Add your domain
   - Update DNS records as instructed

### Vercel CLI Alternative

You can also deploy via CLI:

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Set environment variables
vercel env add DATABASE_URL
vercel env add JWT_SECRET
vercel env add SESSION_SECRET
# ... etc

# Deploy to production
vercel --prod
```

---

## Environment Variables Reference

### Required Variables

```env
DATABASE_URL=postgresql://postgres:password@db.xxxxx.supabase.co:5432/postgres?schema=public
JWT_SECRET=your-random-secret-min-32-characters
SESSION_SECRET=your-random-secret-min-32-characters
NODE_ENV=production
```

### Optional Variables

```env
NEXT_PUBLIC_APP_ENV=production
MARKET_DATA_PROVIDER=binance
CRON_SECRET=your-random-secret
```

---

## Troubleshooting

### Build Fails

**Error: "Module not found"**
- Make sure all dependencies are in `package.json`
- Run `npm install` locally to verify

**Error: "Prisma Client not generated"**
- Add build command: `npm run db:generate && npm run build`
- Or add to `package.json`:
  ```json
  "scripts": {
    "build": "prisma generate && next build"
  }
  ```

### Database Connection Issues

**Error: "Can't reach database"**
- Verify `DATABASE_URL` is correct in Vercel environment variables
- Check Supabase project is active (not paused)
- Verify IP allowlist in Supabase (if enabled)

### Runtime Errors

**Error: "JWT_SECRET is not defined"**
- Make sure all environment variables are set in Vercel
- Redeploy after adding variables

---

## Free Tier Comparison

| Platform | Bandwidth | Builds | Database | Cron | Best For |
|----------|-----------|--------|---------|------|----------|
| **Vercel** | 100GB/mo | Unlimited | External | ✅ Yes | Next.js apps |
| **Netlify** | 100GB/mo | 300 min/mo | External | ❌ No | Static sites |
| **Railway** | $5 credit | Unlimited | ✅ Included | ✅ Yes | Full-stack apps |
| **Render** | 750 hrs/mo | Unlimited | ✅ Available | ✅ Yes | Web services |
| **Fly.io** | 160GB | Unlimited | External | ✅ Yes | Docker apps |

---

## Recommended Setup

**For this project, I recommend Vercel because:**
1. ✅ Perfect Next.js integration
2. ✅ Free cron jobs (for market data updates)
3. ✅ Already configured (vercel.json exists)
4. ✅ Easiest deployment process
5. ✅ Best performance for Next.js

**Combined with:**
- **Supabase** (free PostgreSQL database)
- **GitHub** (free code hosting)

**Total Cost: $0/month** 🎉

---

## Next Steps After Deployment

1. **Set up monitoring** (optional):
   - Vercel Analytics (free tier available)
   - Sentry for error tracking (free tier)

2. **Configure backups**:
   - Supabase has automatic backups
   - Export data regularly

3. **Set up alerts**:
   - Vercel notifications for failed deployments
   - Supabase alerts for database issues

4. **Performance optimization**:
   - Enable Vercel Analytics
   - Monitor API response times
   - Optimize database queries

---

## Security Checklist

Before going to production:

- [ ] Change all default secrets
- [ ] Use strong passwords (32+ characters)
- [ ] Enable Supabase Row Level Security (if needed)
- [ ] Set up proper CORS (if using API)
- [ ] Enable Vercel password protection (optional)
- [ ] Review environment variables
- [ ] Test all admin functions
- [ ] Verify audit logging works
- [ ] Test two-person approval flows

---

**That's it! Your app can be deployed for free on Vercel + Supabase.** 🚀
