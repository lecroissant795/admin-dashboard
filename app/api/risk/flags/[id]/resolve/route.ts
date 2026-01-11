import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, getClientIp } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request)

    const flag = await prisma.riskFlag.findUnique({
      where: { id: params.id },
    })

    if (!flag) {
      return errorResponse('Risk flag not found', 404)
    }

    if (flag.isResolved) {
      return errorResponse('Risk flag is already resolved', 400)
    }

    await prisma.riskFlag.update({
      where: { id: params.id },
      data: {
        isResolved: true,
        resolvedAt: new Date(),
      },
    })

    return successResponse({ message: 'Risk flag resolved' })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    console.error('Resolve risk flag error:', error)
    return errorResponse('Internal server error', 500)
  }
}
