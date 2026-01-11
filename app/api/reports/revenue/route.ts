import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'reports', 'view')

    const { searchParams } = new URL(request.url)
    const range = searchParams.get('range') || '30d'

    let startDate: Date
    const endDate = new Date()

    switch (range) {
      case '7d':
        startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case '30d':
        startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000)
        break
      case '90d':
        startDate = new Date(endDate.getTime() - 90 * 24 * 60 * 60 * 1000)
        break
      case '1y':
        startDate = new Date(endDate.getTime() - 365 * 24 * 60 * 60 * 1000)
        break
      default:
        startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000)
    }

    // Get trades grouped by day
    const trades = await prisma.trade.findMany({
      where: {
        executedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        fee: true,
        executedAt: true,
      },
    })

    // Group by day
    const dailyRevenue = new Map<string, { fees: number; count: number }>()

    trades.forEach(trade => {
      const date = new Date(trade.executedAt).toISOString().split('T')[0]
      const existing = dailyRevenue.get(date) || { fees: 0, count: 0 }
      dailyRevenue.set(date, {
        fees: existing.fees + Number(trade.fee),
        count: existing.count + 1,
      })
    })

    const revenue = Array.from(dailyRevenue.entries())
      .map(([period, data]) => ({
        period,
        totalRevenue: data.fees,
        totalFees: data.fees,
        tradeCount: data.count,
        averageFee: data.count > 0 ? data.fees / data.count : 0,
      }))
      .sort((a, b) => a.period.localeCompare(b.period))

    return successResponse({ revenue })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Revenue report error:', error)
    return errorResponse('Internal server error', 500)
  }
}
