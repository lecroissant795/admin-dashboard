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
    const admin = await requireRole(request, 'withdrawals', 'approve')
    const { reason } = await request.json()
    const ipAddress = getClientIp(request)

    const withdrawal = await prisma.withdrawal.findUnique({
      where: { id: params.id },
      include: {
        approvals: true,
      },
    })

    if (!withdrawal) {
      return errorResponse('Withdrawal not found', 404)
    }

    if (withdrawal.status !== 'PENDING') {
      return errorResponse('Withdrawal is not pending', 400)
    }

    // Check if admin already approved
    const existingApproval = withdrawal.approvals.find(a => a.adminId === admin.id)
    if (existingApproval) {
      return errorResponse('You have already approved this withdrawal', 400)
    }

    // Create approval record
    await prisma.approval.create({
      data: {
        withdrawalId: withdrawal.id,
        adminId: admin.id,
        approved: true,
        reason: reason || undefined,
      },
    })

    // Check if two-person approval is required and met
    const approvals = await prisma.approval.findMany({
      where: {
        withdrawalId: withdrawal.id,
        approved: true,
      },
    })

    if (withdrawal.requiresApproval && approvals.length >= 2) {
      // Two approvals received, mark as approved
      await prisma.withdrawal.update({
        where: { id: withdrawal.id },
        data: {
          status: 'PROCESSING',
          approvedById: admin.id,
          approvedAt: new Date(),
        },
      })

      await createAuditLog({
        adminId: admin.id,
        adminRole: admin.role,
        action: AuditAction.WITHDRAWAL_APPROVED,
        targetType: 'Withdrawal',
        targetId: withdrawal.id,
        beforeValue: { status: withdrawal.status },
        afterValue: { status: 'PROCESSING' },
        reason: reason || undefined,
        ipAddress,
      })
    } else {
      // Single approval (or first of two)
      await createAuditLog({
        adminId: admin.id,
        adminRole: admin.role,
        action: AuditAction.WITHDRAWAL_APPROVED,
        targetType: 'Withdrawal',
        targetId: withdrawal.id,
        beforeValue: { status: withdrawal.status, approvals: withdrawal.approvals.length },
        afterValue: { status: withdrawal.status, approvals: approvals.length },
        reason: reason || undefined,
        ipAddress,
      })
    }

    return successResponse({ message: 'Withdrawal approved' })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Withdrawal approval error:', error)
    return errorResponse('Internal server error', 500)
  }
}
