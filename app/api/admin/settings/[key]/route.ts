import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, getClientIp } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { hasPermission } from '@/lib/rbac'
import { prisma } from '@/lib/db'
import { createAuditLog } from '@/lib/audit'
import { AuditAction } from '@prisma/client'

export async function PUT(
  request: NextRequest,
  { params }: { params: { key: string } }
) {
  try {
    const admin = await requireAuth(request)
    const { value } = await request.json()
    const ipAddress = getClientIp(request)

    // Only SUPER_ADMIN can update settings
    if (!hasPermission(admin.role, '*', '*')) {
      return errorResponse('Only super admins can update settings', 403)
    }

    const existing = await prisma.systemSetting.findUnique({
      where: { key: params.key },
    })

    const beforeValue = existing ? existing.value : null

    const setting = await prisma.systemSetting.upsert({
      where: { key: params.key },
      update: {
        value,
        updatedBy: admin.id,
      },
      create: {
        key: params.key,
        value,
        updatedBy: admin.id,
      },
    })

    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action: AuditAction.SETTINGS_UPDATED,
      targetType: 'SystemSetting',
      targetId: setting.id,
      beforeValue,
      afterValue: value,
      reason: undefined,
      ipAddress,
    })

    return successResponse({ message: 'Setting updated successfully', setting })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    console.error('Setting update error:', error)
    return errorResponse('Internal server error', 500)
  }
}
