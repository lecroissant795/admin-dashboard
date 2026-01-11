import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'reports', 'export')

    const { searchParams } = new URL(request.url)
    const range = searchParams.get('range') || '30d'
    const format = searchParams.get('format') || 'json'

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

    const trades = await prisma.trade.findMany({
      where: {
        executedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        user: {
          select: { email: true },
        },
        market: {
          select: { symbol: true },
        },
      },
    })

    if (format === 'csv') {
      const csv = [
        ['Date', 'User Email', 'Market', 'Side', 'Price', 'Quantity', 'Fee', 'Fee Asset'].join(','),
        ...trades.map(t => [
          new Date(t.executedAt).toISOString(),
          t.user.email,
          t.market.symbol,
          t.side,
          Number(t.price).toFixed(8),
          Number(t.quantity).toFixed(8),
          Number(t.fee).toFixed(8),
          t.feeAsset,
        ].join(','))
      ].join('\n')

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="revenue-report-${range}-${new Date().toISOString()}.csv"`,
        },
      })
    } else {
      return new NextResponse(JSON.stringify(trades, null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="revenue-report-${range}-${new Date().toISOString()}.json"`,
        },
      })
    }
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Revenue export error:', error)
    return errorResponse('Internal server error', 500)
  }
}
