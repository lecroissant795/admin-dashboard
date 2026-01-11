import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'risk', 'view')

    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '100')

    const liquidations = await prisma.liquidation.findMany({
      orderBy: { liquidatedAt: 'desc' },
      take: limit,
    })

    // Fetch user and market details separately since Liquidation doesn't have relations
    const liquidationsWithDetails = await Promise.all(
      liquidations.map(async (liq) => {
        const [user, market] = await Promise.all([
          prisma.user.findUnique({
            where: { id: liq.userId },
            select: { email: true, fullName: true },
          }).catch(() => null),
          prisma.market.findUnique({
            where: { id: liq.marketId },
            select: { symbol: true },
          }).catch(() => null),
        ])

        return {
          id: liq.id,
          userId: liq.userId,
          user: user || { email: 'Unknown', fullName: null },
          market: market || { symbol: 'Unknown' },
          positionSize: liq.positionSize,
          liquidationPrice: liq.liquidationPrice,
          liquidatedAt: liq.liquidatedAt.toISOString(),
        }
      })
    )

    return successResponse({ liquidations: liquidationsWithDetails })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Liquidations fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}
