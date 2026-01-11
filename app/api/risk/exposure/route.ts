import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'risk', 'view')

    // Aggregate balances by asset
    const balances = await prisma.balance.groupBy({
      by: ['assetId'],
      _sum: {
        available: true,
        locked: true,
      },
      _count: {
        userId: true,
      },
    })

    // Get asset details
    const assetIds = balances.map(b => b.assetId)
    const assets = await prisma.asset.findMany({
      where: { id: { in: assetIds } },
      select: {
        id: true,
        symbol: true,
        name: true,
      },
    })

    const assetMap = new Map(assets.map(a => [a.id, a]))

    const exposure = balances.map(b => ({
      asset: assetMap.get(b.assetId) || { symbol: 'UNKNOWN', name: 'Unknown Asset' },
      totalBalance: Number(b._sum.available || 0),
      totalLocked: Number(b._sum.locked || 0),
      userCount: b._count.userId,
    }))

    return successResponse({ exposure })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Exposure fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}
