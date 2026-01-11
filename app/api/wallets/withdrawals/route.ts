import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'withdrawals', 'view')

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'PENDING'
    const limit = parseInt(searchParams.get('limit') || '50')

    const withdrawals = await prisma.withdrawal.findMany({
      where: { status: status as any },
      include: {
        user: {
          select: {
            email: true,
            fullName: true,
          },
        },
        asset: {
          select: {
            symbol: true,
            name: true,
          },
        },
        approvals: {
          include: {
            admin: {
              select: {
                email: true,
                fullName: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    })

    return successResponse({ withdrawals })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Withdrawals fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}
