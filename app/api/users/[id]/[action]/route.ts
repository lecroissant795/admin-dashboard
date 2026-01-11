import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, getClientIp } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { hasPermission } from '@/lib/rbac'
import { prisma } from '@/lib/db'
import { createAuditLog } from '@/lib/audit'
import { AuditAction } from '@prisma/client'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string; action: string } }
) {
  try {
    const admin = await requireAuth(request)
    const { reason } = await request.json()
    const ipAddress = getClientIp(request)

    const user = await prisma.user.findUnique({
      where: { id: params.id },
    })

    if (!user) {
      return errorResponse('User not found', 404)
    }

    let action: AuditAction
    let updateData: any = {}
    let beforeValue: any = {}
    let requiredPermission: { resource: string; action: string } | null = null

    // Check permissions based on action
    switch (params.action) {
      case 'lock':
        requiredPermission = { resource: 'users', action: 'lock' }
        action = AuditAction.USER_LOCKED
        beforeValue = { status: user.status }
        updateData = { status: 'LOCKED' }
        break

      case 'unlock':
        requiredPermission = { resource: 'users', action: 'unlock' }
        action = AuditAction.USER_UNLOCKED
        beforeValue = { status: user.status }
        updateData = { status: 'ACTIVE' }
        break

      case 'freeze-withdrawals':
        requiredPermission = { resource: 'users', action: 'view' }
        action = AuditAction.USER_WITHDRAWAL_FROZEN
        beforeValue = { isWithdrawalFrozen: user.isWithdrawalFrozen }
        updateData = { isWithdrawalFrozen: true }
        break

      case 'unfreeze-withdrawals':
        requiredPermission = { resource: 'users', action: 'view' }
        action = AuditAction.USER_WITHDRAWAL_UNFROZEN
        beforeValue = { isWithdrawalFrozen: user.isWithdrawalFrozen }
        updateData = { isWithdrawalFrozen: false }
        break

      case 'force-password-reset':
        requiredPermission = { resource: 'users', action: 'view' }
        action = AuditAction.USER_PASSWORD_RESET
        // In production, this would trigger a password reset email
        break

      default:
        return errorResponse('Invalid action', 400)
    }

    // Check permission
    if (requiredPermission && !hasPermission(admin.role, requiredPermission.resource, requiredPermission.action)) {
      return errorResponse('Permission denied', 403)
    }

    if (updateData.status || updateData.isWithdrawalFrozen !== undefined) {
      const updatedUser = await prisma.user.update({
        where: { id: params.id },
        data: updateData,
      })

      await createAuditLog({
        adminId: admin.id,
        adminRole: admin.role,
        action,
        targetType: 'User',
        targetId: params.id,
        beforeValue,
        afterValue: {
          status: updatedUser.status,
          isWithdrawalFrozen: updatedUser.isWithdrawalFrozen,
        },
        reason: reason || undefined,
        ipAddress,
      })
    } else {
      await createAuditLog({
        adminId: admin.id,
        adminRole: admin.role,
        action,
        targetType: 'User',
        targetId: params.id,
        beforeValue: { id: user.id, email: user.email },
        afterValue: { id: user.id, email: user.email },
        reason: reason || undefined,
        ipAddress,
      })
    }

    return successResponse({ message: 'Action completed successfully' })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('User action error:', error)
    return errorResponse('Internal server error', 500)
  }
}
