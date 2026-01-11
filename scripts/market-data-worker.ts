import { updateAllMarkets } from '../lib/market-data'
import { prisma } from '../lib/db'

/**
 * Standalone market data update worker
 * 
 * This script can be run:
 * 1. As a cron job: Add to crontab
 * 2. With node-cron: npm install node-cron && node scripts/market-data-worker.ts
 * 3. With PM2: pm2 start scripts/market-data-worker.ts --cron "*/5 * * * *"
 * 
 * Usage:
 *   tsx scripts/market-data-worker.ts          # Run once
 *   tsx scripts/market-data-worker.ts --watch  # Run every 5 minutes
 */

async function updateMarkets() {
  console.log(`[${new Date().toISOString()}] Starting market data update...`)
  
  try {
    const result = await updateAllMarkets()
    console.log(`[${new Date().toISOString()}] Update complete: ${result.success} succeeded, ${result.failed} failed`)
    return result
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Update failed:`, error)
    throw error
  }
}

async function main() {
  const args = process.argv.slice(2)
  const watchMode = args.includes('--watch')
  const intervalMinutes = parseInt(
    args.find((arg) => arg.startsWith('--interval='))?.split('=')[1] || '5'
  )

  if (watchMode) {
    console.log(`Starting market data worker (updates every ${intervalMinutes} minutes)...`)
    console.log('Press Ctrl+C to stop')

    // Run immediately
    await updateMarkets()

    // Then run on interval
    const interval = setInterval(async () => {
      await updateMarkets()
    }, intervalMinutes * 60 * 1000)

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      console.log('\nShutting down...')
      clearInterval(interval)
      await prisma.$disconnect()
      process.exit(0)
    })

    process.on('SIGTERM', async () => {
      console.log('\nShutting down...')
      clearInterval(interval)
      await prisma.$disconnect()
      process.exit(0)
    })
  } else {
    // Run once
    await updateMarkets()
    await prisma.$disconnect()
  }
}

main().catch((error) => {
  console.error('Worker error:', error)
  process.exit(1)
})
