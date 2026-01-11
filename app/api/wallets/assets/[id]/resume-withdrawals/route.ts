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
    const admin = await requireRole(request, 'wallets', 'view')
    const { reason } = await request.json()
    const ipAddress = getClientIp(request)

    if (!reason || !reason.trim()) {
      return errorResponse('Reason is required', 400)
    }

    const asset = await prisma.asset.findUnique({
      where: { id: params.id },
    })

    if (!asset) {
      return errorResponse('Asset not found', 404)
    }

    const updatedAsset = await prisma.asset.update({
      where: { id: asset.id },
      data: {
        status: 'ACTIVE',
        pausedReason: null,
        pausedAt: null,
        resumedAt: new Date(),
      },
    })

    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action: AuditAction.ASSET_WITHDRAWAL_RESUMED,
      targetType: 'Asset',
      targetId: asset.id,
      beforeValue: { status: asset.status },
      afterValue: { status: updatedAsset.status },
      reason,
      ipAddress,
    })

    return successResponse({ message: 'Withdrawals resumed for asset' })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Resume withdrawals error:', error)
    return errorResponse('Internal server error', 500)
  }
}
