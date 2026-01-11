import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, getClientIp } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { hasPermission } from '@/lib/rbac'
import { prisma } from '@/lib/db'
import { createAuditLog } from '@/lib/audit'
import { AuditAction } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    await requireAuth(request)

    const settings = await prisma.systemSetting.findMany({
      orderBy: { key: 'asc' },
    })

    return successResponse({
      settings: settings.map(s => ({
        key: s.key,
        value: s.value,
        updatedAt: s.updatedAt.toISOString(),
        updatedBy: s.updatedBy,
      })),
    })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    console.error('Settings fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAuth(request)
    const { key, value } = await request.json()
    const ipAddress = getClientIp(request)

    // Only SUPER_ADMIN can create settings
    if (!hasPermission(admin.role, '*', '*')) {
      return errorResponse('Only super admins can create settings', 403)
    }

    if (!key || value === undefined) {
      return errorResponse('Key and value are required', 400)
    }

    const setting = await prisma.systemSetting.upsert({
      where: { key },
      update: {
        value,
        updatedBy: admin.id,
      },
      create: {
        key,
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
      beforeValue: null,
      afterValue: { key, value },
      reason: undefined,
      ipAddress,
    })

    return successResponse({ message: 'Setting created/updated successfully', setting })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    console.error('Setting creation error:', error)
    return errorResponse('Internal server error', 500)
  }
}
