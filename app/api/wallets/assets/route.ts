import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'wallets', 'view')

    const assets = await prisma.asset.findMany({
      orderBy: { symbol: 'asc' },
    })

    return successResponse({ assets })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Assets fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}
