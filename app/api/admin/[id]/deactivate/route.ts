import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, getClientIp } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { hasPermission } from '@/lib/rbac'
import { prisma } from '@/lib/db'
import { createAuditLog } from '@/lib/audit'
import { AuditAction } from '@prisma/client'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAuth(request)
    const ipAddress = getClientIp(request)

    // Only SUPER_ADMIN can deactivate admins
    if (!hasPermission(admin.role, '*', '*')) {
      return errorResponse('Only super admins can deactivate admin users', 403)
    }

    // Cannot deactivate yourself
    if (admin.id === params.id) {
      return errorResponse('You cannot deactivate your own account', 400)
    }

    const targetAdmin = await prisma.admin.findUnique({
      where: { id: params.id },
    })

    if (!targetAdmin) {
      return errorResponse('Admin not found', 404)
    }

    if (!targetAdmin.isActive) {
      return errorResponse('Admin is already inactive', 400)
    }

    const updatedAdmin = await prisma.admin.update({
      where: { id: params.id },
      data: {
        isActive: false,
      },
    })

    // Invalidate all sessions for this admin
    await prisma.adminSession.deleteMany({
      where: { adminId: params.id },
    })

    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action: AuditAction.ADMIN_DEACTIVATED,
      targetType: 'Admin',
      targetId: params.id,
      beforeValue: { isActive: targetAdmin.isActive },
      afterValue: { isActive: updatedAdmin.isActive },
      reason: undefined,
      ipAddress,
    })

    return successResponse({ message: 'Admin deactivated successfully' })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    console.error('Admin deactivation error:', error)
    return errorResponse('Internal server error', 500)
  }
}
