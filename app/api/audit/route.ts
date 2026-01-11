import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { getAuditLogs } from '@/lib/audit'
import { AuditAction } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'audit', 'view')

    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action') as AuditAction | null
    const targetType = searchParams.get('targetType')
    const adminId = searchParams.get('adminId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const limit = parseInt(searchParams.get('limit') || '100')

    const { logs, total } = await getAuditLogs({
      action: action || undefined,
      targetType: targetType || undefined,
      adminId: adminId || undefined,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      limit,
    })

    return successResponse({ logs, total })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Audit log fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}
