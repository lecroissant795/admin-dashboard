import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireAuth(request)

    // Calculate KPIs from database
    const [
      activeUsers,
      recentTrades,
      volume24h,
      revenue24h,
      pendingWithdrawals,
      kycBacklog,
    ] = await Promise.all([
      prisma.user.count({
        where: { status: 'ACTIVE' },
      }),
      prisma.trade.count({
        where: {
          executedAt: {
            gte: new Date(Date.now() - 60 * 1000), // Last minute
          },
        },
      }),
      prisma.trade.aggregate({
        where: {
          executedAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        },
        _sum: {
          quantity: true,
        },
      }),
      prisma.trade.aggregate({
        where: {
          executedAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        },
        _sum: {
          fee: true,
        },
      }),
      prisma.withdrawal.count({
        where: {
          status: 'PENDING',
        },
      }),
      prisma.kYCDocument.count({
        where: {
          status: 'PENDING',
        },
      }),
    ])

    // Mock system health metrics (in production, these would come from monitoring)
    const priceFeedLatency = Math.floor(Math.random() * 500) + 50
    const errorRate = Math.random() * 0.5

    return successResponse({
      activeUsers,
      tradesPerMinute: recentTrades,
      volume24h: Number(volume24h._sum.quantity || 0),
      revenue24h: Number(revenue24h._sum.fee || 0),
      pendingWithdrawals,
      kycBacklog,
      priceFeedLatency,
      errorRate,
    })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    console.error('KPI fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}
