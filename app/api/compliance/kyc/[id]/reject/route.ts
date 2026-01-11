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
    const admin = await requireRole(request, 'kyc', 'reject')
    const ipAddress = getClientIp(request)

    const body = await request.json()
    const { reason } = body

    if (!reason || !reason.trim()) {
      return errorResponse('Rejection reason is required', 400)
    }

    const document = await prisma.kYCDocument.findUnique({
      where: { id: params.id },
      include: { user: true },
    })

    if (!document) {
      return errorResponse('Document not found', 404)
    }

    if (document.status === 'REJECTED') {
      return errorResponse('Document already rejected', 400)
    }

    // Update document status
    await prisma.kYCDocument.update({
      where: { id: params.id },
      data: {
        status: 'REJECTED',
        reviewedBy: admin.id,
        reviewedAt: new Date(),
        rejectionReason: reason,
      },
    })

    // Update user KYC status to rejected
    await prisma.user.update({
      where: { id: document.userId },
      data: { kycStatus: 'REJECTED' },
    })

    // Audit log
    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action: 'KYC_REJECTED' as any,
      targetType: 'KYCDocument',
      targetId: params.id,
      afterValue: { status: 'REJECTED', rejectionReason: reason },
      reason,
      ipAddress,
    })

    return successResponse({ message: 'Document rejected' })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Reject KYC document error:', error)
    return errorResponse('Internal server error', 500)
  }
}
