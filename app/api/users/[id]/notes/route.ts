import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, getClientIp } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request)

    const notes = await prisma.internalNote.findMany({
      where: { userId: params.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })

    return successResponse({ notes })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    console.error('Notes fetch error:', error)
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

    const note = await prisma.internalNote.create({
      data: {
        userId: params.id,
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
    console.error('Note creation error:', error)
    return errorResponse('Internal server error', 500)
  }
}
