# Market Data Automation Setup

This guide explains how to set up automatic market data updates for your trading platform.

## Options

### Option 1: Vercel Cron (Recommended for Vercel deployments)

If you're deploying to Vercel, use their built-in cron feature.

1. **Add cron configuration** (already created in `vercel.json`):
   ```json
   {
     "crons": [
       {
         "path": "/api/cron/markets",
         "schedule": "*/5 * * * *"
       }
     ]
   }
   ```

2. **Set environment variable** (optional but recommended):
   ```bash
   CRON_SECRET=your-secret-token-here
   ```

3. **Deploy to Vercel**:
   ```bash
   vercel deploy
   ```

The cron job will automatically run every 5 minutes.

### Option 2: GitHub Actions (Free, works with any hosting)

Use GitHub Actions to call your API endpoint on a schedule.

1. **Set up secrets in GitHub**:
   - Go to your repo → Settings → Secrets and variables → Actions
   - Add `APP_URL`: Your app URL (e.g., `https://your-app.vercel.app`)
   - Add `CRON_SECRET`: A secret token (optional but recommended)

2. **The workflow is already created** in `.github/workflows/update-markets.yml`

3. **Push to GitHub** - the workflow will run automatically every 5 minutes

### Option 3: Standalone Worker Script (For VPS/Servers)

Run a Node.js script that updates markets on a schedule.

#### Using node-cron:

1. **Install node-cron**:
   ```bash
   npm install node-cron
   npm install --save-dev @types/node-cron
   ```

2. **Create a worker script** (already created in `scripts/market-data-worker.ts`)

3. **Run with PM2** (recommended for production):
   ```bash
   npm install -g pm2
   pm2 start scripts/market-data-worker.ts --name market-updater --interpreter tsx --cron "*/5 * * * *"
   pm2 save
   pm2 startup
   ```

#### Using system cron:

1. **Make script executable**:
   ```bash
   chmod +x scripts/market-data-worker.ts
   ```

2. **Add to crontab**:
   ```bash
   crontab -e
   ```

3. **Add this line** (runs every 5 minutes):
   ```
   */5 * * * * cd /path/to/your/project && npm run market-data:update
   ```

#### Using the watch mode:

Run the worker in watch mode (updates every 5 minutes):

```bash
npm run market-data:watch
```

Or with custom interval:

```bash
tsx scripts/market-data-worker.ts --watch --interval=10
```

### Option 4: External Cron Services

Use services like:
- **Cron-job.org** (free)
- **EasyCron** (free tier available)
- **cron-job.com** (free)

1. Create an account
2. Add a new cron job
3. Set schedule (e.g., every 5 minutes)
4. Set URL: `https://your-app.com/api/cron/markets`
5. Add header (if using CRON_SECRET): `Authorization: Bearer your-secret-token`

## Security

### Protecting the Cron Endpoint

Add a secret token to prevent unauthorized access:

1. **Set environment variable**:
   ```bash
   CRON_SECRET=your-random-secret-token-here
   ```

2. **When calling the endpoint**, include the header:
   ```bash
   curl -H "Authorization: Bearer your-random-secret-token-here" \
        https://your-app.com/api/cron/markets
   ```

3. **For GitHub Actions**, add `CRON_SECRET` to repository secrets

## Update Frequency

Recommended update intervals:
- **High-frequency trading**: Every 1-2 minutes
- **Standard trading**: Every 5 minutes (default)
- **Low-frequency**: Every 15-30 minutes

To change the interval, update:
- **Vercel**: Edit `vercel.json` cron schedule
- **GitHub Actions**: Edit `.github/workflows/update-markets.yml` cron schedule
- **Crontab**: Edit the cron expression
- **PM2**: Update the cron expression

## Monitoring

### Check if updates are working:

1. **View logs**:
   - Vercel: Dashboard → Functions → Logs
   - GitHub Actions: Actions tab → Workflow runs
   - PM2: `pm2 logs market-updater`
   - Standalone: Check console output

2. **Check database**:
   ```bash
   npm run db:studio
   ```
   Look at the `Market` table and check `updatedAt` timestamps

3. **Test manually**:
   ```bash
   curl https://your-app.com/api/cron/markets
   ```

## Troubleshooting

### Updates not running:
- Check if cron service is active
- Verify environment variables are set
- Check API endpoint is accessible
- Review error logs

### Rate limiting:
- Increase delay between updates in `lib/market-data.ts`
- Reduce update frequency
- Use API keys for higher rate limits

### Failed updates:
- Check network connectivity
- Verify market symbols are supported
- Check provider API status
- Review error logs in console

## Manual Update

You can always trigger a manual update:

1. **Via UI**: Click "Update Market Data" button on Markets page
2. **Via API**:
   ```bash
   curl -X POST https://your-app.com/api/markets/update
   ```
3. **Via script**:
   ```bash
   npm run market-data:update
   ```
