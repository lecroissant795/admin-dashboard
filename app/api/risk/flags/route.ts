import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'risk', 'view')

    const { searchParams } = new URL(request.url)
    const severity = searchParams.get('severity')
    const isResolved = searchParams.get('isResolved')
    const limit = parseInt(searchParams.get('limit') || '100')

    const where: any = {}

    if (severity && severity !== 'all') {
      where.severity = severity
    }

    if (isResolved !== null && isResolved !== undefined) {
      where.isResolved = isResolved === 'true'
    }

    const flags = await prisma.riskFlag.findMany({
      where,
      include: {
        user: {
          select: {
            email: true,
            fullName: true,
          },
        },
      },
      orderBy: [
        { severity: 'desc' },
        { createdAt: 'desc' },
      ],
      take: limit,
    })

    return successResponse({ flags })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Risk flags fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}
