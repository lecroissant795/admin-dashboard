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
    const admin = await requireRole(request, 'kyc', 'approve')
    const ipAddress = getClientIp(request)

    const document = await prisma.kYCDocument.findUnique({
      where: { id: params.id },
      include: { user: true },
    })

    if (!document) {
      return errorResponse('Document not found', 404)
    }

    if (document.status === 'APPROVED') {
      return errorResponse('Document already approved', 400)
    }

    // Update document status
    await prisma.kYCDocument.update({
      where: { id: params.id },
      data: {
        status: 'APPROVED',
        reviewedBy: admin.id,
        reviewedAt: new Date(),
        rejectionReason: null,
      },
    })

    // Check if all documents are approved, then update user KYC status
    const allDocuments = await prisma.kYCDocument.findMany({
      where: { userId: document.userId },
    })

    const allApproved = allDocuments.every((doc) => doc.status === 'APPROVED')
    if (allApproved) {
      await prisma.user.update({
        where: { id: document.userId },
        data: { kycStatus: 'APPROVED' },
      })
    } else {
      // If not all approved, set to IN_REVIEW
      await prisma.user.update({
        where: { id: document.userId },
        data: { kycStatus: 'IN_REVIEW' },
      })
    }

    // Audit log
    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action: 'KYC_APPROVED' as any,
      targetType: 'KYCDocument',
      targetId: params.id,
      afterValue: { status: 'APPROVED' },
      ipAddress,
    })

    return successResponse({ message: 'Document approved' })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Approve KYC document error:', error)
    return errorResponse('Internal server error', 500)
  }
}
