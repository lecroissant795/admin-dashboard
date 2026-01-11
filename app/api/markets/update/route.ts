import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { updateAllMarkets, updateMarketData } from '@/lib/market-data'

export async function POST(request: NextRequest) {
  try {
    await requireRole(request, 'markets', 'view')

    const { searchParams } = new URL(request.url)
    const marketId = searchParams.get('marketId')

    if (marketId) {
      // Update single market
      const success = await updateMarketData(marketId)
      if (success) {
        return successResponse({ message: 'Market data updated' })
      } else {
        return errorResponse('Failed to update market data', 500)
      }
    } else {
      // Update all markets
      const result = await updateAllMarkets()
      return successResponse({
        message: 'Market data update completed',
        ...result,
      })
    }
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Update market data error:', error)
    return errorResponse('Internal server error', 500)
  }
}
