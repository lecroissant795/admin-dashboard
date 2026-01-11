import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole(request, 'wallets', 'view')

    const balances = await prisma.balance.findMany({
      where: { userId: params.id },
      include: {
        asset: {
          select: {
            symbol: true,
            name: true,
          },
        },
      },
    })

    return successResponse({ balances })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Balances fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}
