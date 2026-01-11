import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'kyc', 'view')

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const searchQuery = searchParams.get('q')

    const where: any = {}

    if (status && status !== 'all') {
      where.status = status
    }

    if (searchQuery) {
      where.OR = [
        { user: { email: { contains: searchQuery, mode: 'insensitive' } } },
        { user: { fullName: { contains: searchQuery, mode: 'insensitive' } } },
        { documentType: { contains: searchQuery, mode: 'insensitive' } },
      ]
    }

    const documents = await prisma.kYCDocument.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            kycStatus: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })

    return successResponse({ documents })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('KYC documents error:', error)
    return errorResponse('Internal server error', 500)
  }
}
