import { NextRequest, NextResponse } from 'next/server'
import { requireRole, getClientIp } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'
import { createAuditLog } from '@/lib/audit'
import { AuditAction } from '@prisma/client'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireRole(request, 'withdrawals', 'reject')
    const { reason } = await request.json()
    const ipAddress = getClientIp(request)

    if (!reason || !reason.trim()) {
      return errorResponse('Reason is required for rejection', 400)
    }

    const withdrawal = await prisma.withdrawal.findUnique({
      where: { id: params.id },
    })

    if (!withdrawal) {
      return errorResponse('Withdrawal not found', 404)
    }

    if (withdrawal.status !== 'PENDING') {
      return errorResponse('Withdrawal is not pending', 400)
    }

    await prisma.withdrawal.update({
      where: { id: withdrawal.id },
      data: {
        status: 'REJECTED',
        rejectedById: admin.id,
        rejectedAt: new Date(),
        rejectionReason: reason,
      },
    })

    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action: AuditAction.WITHDRAWAL_REJECTED,
      targetType: 'Withdrawal',
      targetId: withdrawal.id,
      beforeValue: { status: withdrawal.status },
      afterValue: { status: 'REJECTED' },
      reason,
      ipAddress,
    })

    return successResponse({ message: 'Withdrawal rejected' })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Withdrawal rejection error:', error)
    return errorResponse('Internal server error', 500)
  }
}
