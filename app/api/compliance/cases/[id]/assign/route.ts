import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'
import { createAuditLog } from '@/lib/audit'
import { getClientIp } from '@/lib/middleware'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireRole(request, 'compliance', 'assign_case')
    const ipAddress = getClientIp(request)

    const body = await request.json()
    const { assignedToId } = body

    const caseItem = await prisma.complianceCase.findUnique({
      where: { id: params.id },
    })

    if (!caseItem) {
      return errorResponse('Case not found', 404)
    }

    // Verify assigned admin exists if provided
    if (assignedToId) {
      const assignedAdmin = await prisma.admin.findUnique({
        where: { id: assignedToId },
      })

      if (!assignedAdmin) {
        return errorResponse('Assigned admin not found', 404)
      }
    }

    const updatedCase = await prisma.complianceCase.update({
      where: { id: params.id },
      data: {
        assignedToId: assignedToId || null,
        status: assignedToId ? 'IN_PROGRESS' : 'OPEN',
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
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
    })

    // Audit log
    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action: 'CASE_ASSIGNED' as any,
      targetType: 'ComplianceCase',
      targetId: params.id,
      afterValue: { assignedToId, status: updatedCase.status },
      ipAddress,
    })

    return successResponse({ case: updatedCase })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Assign compliance case error:', error)
    return errorResponse('Internal server error', 500)
  }
}
