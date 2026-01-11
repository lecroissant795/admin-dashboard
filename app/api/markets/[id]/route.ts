import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole(request, 'markets', 'view')

    const market = await prisma.market.findUnique({
      where: { id: params.id },
    })

    if (!market) {
      return errorResponse('Market not found', 404)
    }

    return successResponse(market)
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Market fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}
