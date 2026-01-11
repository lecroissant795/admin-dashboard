import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireAuth(request)

    const { searchParams } = new URL(request.url)
    const hours = parseInt(searchParams.get('hours') || '24')

    const now = new Date()
    const startTime = new Date(now.getTime() - hours * 60 * 60 * 1000)

    // Get hourly trade volume and revenue
    const trades = await prisma.trade.findMany({
      where: {
        executedAt: {
          gte: startTime,
        },
      },
      select: {
        executedAt: true,
        quantity: true,
        fee: true,
        price: true,
      },
      orderBy: {
        executedAt: 'asc',
      },
    })

    // Group by hour
    const hourlyData: Record<string, { volume: number; revenue: number; count: number }> = {}
    
    trades.forEach((trade) => {
      const hour = new Date(trade.executedAt).toISOString().slice(0, 13) + ':00:00'
      if (!hourlyData[hour]) {
        hourlyData[hour] = { volume: 0, revenue: 0, count: 0 }
      }
      hourlyData[hour].volume += Number(trade.quantity) * Number(trade.price)
      hourlyData[hour].revenue += Number(trade.fee)
      hourlyData[hour].count += 1
    })

    // Convert to array format for charts
    const volumeData = Object.entries(hourlyData).map(([time, data]) => ({
      time: new Date(time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      value: data.volume,
    }))

    const revenueData = Object.entries(hourlyData).map(([time, data]) => ({
      time: new Date(time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      value: data.revenue,
    }))

    const tradeCountData = Object.entries(hourlyData).map(([time, data]) => ({
      time: new Date(time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      value: data.count,
    }))

    // Get user status distribution
    const userStatusCounts = await prisma.user.groupBy({
      by: ['status'],
      _count: {
        id: true,
      },
    })

    const userStatusData = userStatusCounts.map((item) => ({
      name: item.status,
      value: item._count.id,
    }))

    // Get KYC status distribution
    const kycStatusCounts = await prisma.user.groupBy({
      by: ['kycStatus'],
      _count: {
        id: true,
      },
    })

    const kycStatusData = kycStatusCounts.map((item) => ({
      name: item.kycStatus,
      value: item._count.id,
    }))

    // Get withdrawal status distribution
    const withdrawalStatusCounts = await prisma.withdrawal.groupBy({
      by: ['status'],
      _count: {
        id: true,
      },
    })

    const withdrawalStatusData = withdrawalStatusCounts.map((item) => ({
      name: item.status,
      value: item._count.id,
    }))

    return successResponse({
      volumeData,
      revenueData,
      tradeCountData,
      userStatusData,
      kycStatusData,
      withdrawalStatusData,
    })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    console.error('Charts data fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}
