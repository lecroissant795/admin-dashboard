import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole(request, 'support', 'view')

    const ticket = await prisma.supportTicket.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            email: true,
            fullName: true,
            status: true,
            kycStatus: true,
          },
        },
        assignedTo: {
          select: {
            email: true,
            fullName: true,
          },
        },
      },
    })

    if (!ticket) {
      return errorResponse('Ticket not found', 404)
    }

    return successResponse(ticket)
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Ticket fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}
