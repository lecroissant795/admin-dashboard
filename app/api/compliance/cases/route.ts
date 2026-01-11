import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'
import { createAuditLog } from '@/lib/audit'
import { getClientIp } from '@/lib/middleware'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'compliance', 'view')

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const searchQuery = searchParams.get('q')

    const where: any = {}

    if (status && status !== 'all') {
      where.status = status
    }

    if (priority && priority !== 'all') {
      where.priority = priority
    }

    if (searchQuery) {
      where.OR = [
        { user: { email: { contains: searchQuery, mode: 'insensitive' } } },
        { user: { fullName: { contains: searchQuery, mode: 'insensitive' } } },
        { caseType: { contains: searchQuery, mode: 'insensitive' } },
        { description: { contains: searchQuery, mode: 'insensitive' } },
      ]
    }

    const cases = await prisma.complianceCase.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            fullName: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
      take: 100,
    })

    return successResponse({ cases })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Compliance cases error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole(request, 'compliance', 'create_case')
    const ipAddress = getClientIp(request)

    const body = await request.json()
    const { userId, caseType, priority, description } = body

    if (!userId || !caseType || !priority || !description) {
      return errorResponse('Missing required fields', 400)
    }

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      return errorResponse('User not found', 404)
    }

    const caseItem = await prisma.complianceCase.create({
      data: {
        userId,
        caseType,
        priority,
        description,
        createdById: admin.id,
        status: 'OPEN',
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
    })

    // Audit log
    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action: 'CASE_ASSIGNED' as any,
      targetType: 'ComplianceCase',
      targetId: caseItem.id,
      afterValue: { caseType, priority, status: 'OPEN' },
      ipAddress,
    })

    return successResponse({ case: caseItem })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Create compliance case error:', error)
    return errorResponse('Internal server error', 500)
  }
}
