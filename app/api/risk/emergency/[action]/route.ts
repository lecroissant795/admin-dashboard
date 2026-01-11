import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, getClientIp } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { hasPermission } from '@/lib/rbac'
import { prisma } from '@/lib/db'
import { createAuditLog } from '@/lib/audit'
import { AuditAction } from '@prisma/client'

export async function POST(
  request: NextRequest,
  { params }: { params: { action: string } }
) {
  try {
    const admin = await requireAuth(request)
    const { reason, leverage } = await request.json()
    const ipAddress = getClientIp(request)

    if (!reason || !reason.trim()) {
      return errorResponse('Reason is required for emergency actions', 400)
    }

    // Check permission
    if (!hasPermission(admin.role, 'risk', 'reduce_leverage') && 
        !hasPermission(admin.role, 'risk', 'trading_mode')) {
      return errorResponse('Permission denied', 403)
    }

    let action: AuditAction
    let metadata: any = { reason }

    switch (params.action) {
      case 'reduce-leverage':
        if (!leverage || leverage <= 0) {
          return errorResponse('Valid leverage value is required', 400)
        }
        action = AuditAction.LEVERAGE_REDUCED
        metadata.leverage = leverage
        // In production, this would update system settings or notify trading engine
        break

      case 'enable-trading-only':
        action = AuditAction.TRADING_MODE_CHANGED
        metadata.mode = 'TRADING_ONLY'
        // In production, this would update system settings
        break

      case 'disable-trading-only':
        action = AuditAction.TRADING_MODE_CHANGED
        metadata.mode = 'NORMAL'
        // In production, this would update system settings
        break

      default:
        return errorResponse('Invalid emergency action', 400)
    }

    // Store in system settings (or handle via your trading engine)
    await prisma.systemSetting.upsert({
      where: { key: `emergency_${params.action}` },
      update: {
        value: { enabled: true, reason, timestamp: new Date(), ...metadata },
        updatedBy: admin.id,
      },
      create: {
        key: `emergency_${params.action}`,
        value: { enabled: true, reason, timestamp: new Date(), ...metadata },
        updatedBy: admin.id,
      },
    })

    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action,
      targetType: 'System',
      targetId: null,
      beforeValue: { action: params.action },
      afterValue: { action: params.action, ...metadata },
      reason,
      ipAddress,
      metadata,
    })

    return successResponse({ message: 'Emergency action executed successfully' })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Emergency action error:', error)
    return errorResponse('Internal server error', 500)
  }
}
