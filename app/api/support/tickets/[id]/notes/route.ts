import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request)

    // For now, we'll use InternalNote with userId from ticket
    // In production, you might want a separate TicketNote model
    const ticket = await prisma.supportTicket.findUnique({
      where: { id: params.id },
      select: { userId: true },
    })

    if (!ticket) {
      return errorResponse('Ticket not found', 404)
    }

    // Get notes for the user (ticket notes are user notes)
    const notes = await prisma.internalNote.findMany({
      where: { userId: ticket.userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })

    return successResponse({ notes })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    console.error('Ticket notes fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAuth(request)
    const { content, isPrivate } = await request.json()

    if (!content || !content.trim()) {
      return errorResponse('Note content is required', 400)
    }

    const ticket = await prisma.supportTicket.findUnique({
      where: { id: params.id },
      select: { userId: true },
    })

    if (!ticket) {
      return errorResponse('Ticket not found', 404)
    }

    const note = await prisma.internalNote.create({
      data: {
        userId: ticket.userId,
        adminId: admin.id,
        content: content.trim(),
        isPrivate: isPrivate || false,
      },
    })

    return successResponse({ note })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    console.error('Ticket note creation error:', error)
    return errorResponse('Internal server error', 500)
  }
}
