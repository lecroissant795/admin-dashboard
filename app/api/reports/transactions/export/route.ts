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
      default:
        startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000)
    }

    const [deposits, withdrawals] = await Promise.all([
      prisma.deposit.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          user: { select: { email: true } },
          asset: { select: { symbol: true } },
        },
      }),
      prisma.withdrawal.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          user: { select: { email: true } },
          asset: { select: { symbol: true } },
        },
      }),
    ])

    if (format === 'csv') {
      const csv = [
        ['Type', 'User Email', 'Asset', 'Amount', 'Status', 'Created At', 'Completed At'].join(','),
        ...deposits.map(d => [
          'DEPOSIT',
          d.user.email,
          d.asset.symbol,
          Number(d.amount).toFixed(8),
          d.status,
          new Date(d.createdAt).toISOString(),
          d.completedAt ? new Date(d.completedAt).toISOString() : '',
        ].map(v => `"${v}"`).join(',')),
        ...withdrawals.map(w => [
          'WITHDRAWAL',
          w.user.email,
          w.asset.symbol,
          Number(w.amount).toFixed(8),
          w.status,
          new Date(w.createdAt).toISOString(),
          w.completedAt ? new Date(w.completedAt).toISOString() : '',
        ].map(v => `"${v}"`).join(','))
      ].join('\n')

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="transaction-performance-${range}-${new Date().toISOString()}.csv"`,
        },
      })
    } else {
      return new NextResponse(JSON.stringify({ deposits, withdrawals }, null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="transaction-performance-${range}-${new Date().toISOString()}.json"`,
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
    console.error('Transaction export error:', error)
    return errorResponse('Internal server error', 500)
  }
}
