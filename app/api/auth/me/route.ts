import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAuth(request)

    const adminData = await prisma.admin.findUnique({
      where: { id: admin.id },
      select: {
        id: true,
        email: true,
        role: true,
        fullName: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
    })

    if (!adminData) {
      return errorResponse('Admin not found', 404)
    }

    return successResponse(adminData)
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    console.error('Get me error:', error)
    return errorResponse('Internal server error', 500)
  }
}
