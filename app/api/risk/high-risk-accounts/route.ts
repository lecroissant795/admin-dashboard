import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'risk', 'view')

    const users = await prisma.user.findMany({
      where: {
        riskLevel: {
          in: ['MEDIUM', 'HIGH', 'CRITICAL'],
        },
      },
      include: {
        _count: {
          select: {
            riskFlags: {
              where: {
                isResolved: false,
              },
            },
          },
        },
      },
      orderBy: [
        { riskLevel: 'desc' },
        { createdAt: 'desc' },
      ],
    })

    const formattedUsers = users.map(user => ({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      riskLevel: user.riskLevel,
      status: user.status,
      kycStatus: user.kycStatus,
      riskFlagsCount: user._count.riskFlags,
      createdAt: user.createdAt.toISOString(),
    }))

    return successResponse({ users: formattedUsers })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('High-risk accounts fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}
