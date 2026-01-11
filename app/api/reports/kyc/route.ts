import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'reports', 'view')

    const [pending, inReview, approved, rejected, expired, total] = await Promise.all([
      prisma.user.count({ where: { kycStatus: 'PENDING' } }),
      prisma.user.count({ where: { kycStatus: 'IN_REVIEW' } }),
      prisma.user.count({ where: { kycStatus: 'APPROVED' } }),
      prisma.user.count({ where: { kycStatus: 'REJECTED' } }),
      prisma.user.count({ where: { kycStatus: 'EXPIRED' } }),
      prisma.user.count(),
    ])

    const completed = approved + rejected
    const approvalRate = completed > 0 ? (approved / completed) * 100 : 0
    const rejectionRate = completed > 0 ? (rejected / completed) * 100 : 0

    // Calculate average review time (mock for now - would need review timestamps)
    const averageReviewTime = 24 // hours

    const metrics = {
      pending,
      inReview,
      approved,
      rejected,
      expired,
      total,
      approvalRate,
      rejectionRate,
      averageReviewTime,
    }

    return successResponse({ metrics })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('KYC metrics error:', error)
    return errorResponse('Internal server error', 500)
  }
}
