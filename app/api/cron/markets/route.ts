import { NextRequest, NextResponse } from 'next/server'
import { updateAllMarkets } from '@/lib/market-data'

/**
 * Cron endpoint for automatic market data updates
 * 
 * This endpoint should be called by a cron service (Vercel Cron, GitHub Actions, etc.)
 * 
 * Security: Use a secret token to prevent unauthorized access
 * Add CRON_SECRET to your environment variables
 */
export async function GET(request: NextRequest) {
  try {
    // Verify cron secret (if set)
    const cronSecret = process.env.CRON_SECRET
    if (cronSecret) {
      const authHeader = request.headers.get('authorization')
      if (authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
    }

    // Update all markets
    const result = await updateAllMarkets()

    return NextResponse.json({
      success: true,
      message: 'Market data update completed',
      timestamp: new Date().toISOString(),
      ...result,
    })
  } catch (error) {
    console.error('Cron market update error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update market data',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    )
  }
}

// Also support POST for services that prefer POST
export async function POST(request: NextRequest) {
  return GET(request)
}
