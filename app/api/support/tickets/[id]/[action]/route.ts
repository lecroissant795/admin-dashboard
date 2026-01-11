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
    const body = await request.json()
    const ipAddress = getClientIp(request)

    const ticket = await prisma.supportTicket.findUnique({
      where: { id: params.id },
    })

    if (!ticket) {
      return errorResponse('Ticket not found', 404)
    }

    let updateData: any = {}
    let beforeValue: any = {}
    let action: AuditAction | null = null
    let requiredPermission: { resource: string; action: string } | null = null

    switch (params.action) {
      case 'assign':
        requiredPermission = { resource: 'support', action: 'assign' }
        beforeValue = { assignedToId: ticket.assignedToId }
        updateData = {
          assignedToId: body.assignedToId || null,
          status: ticket.status === 'OPEN' ? 'IN_PROGRESS' : ticket.status,
        }
        action = AuditAction.CASE_ASSIGNED
        break

      case 'escalate':
        requiredPermission = { resource: 'support', action: 'escalate' }
        beforeValue = { escalated: ticket.escalated }
        updateData = {
          escalated: true,
          escalatedAt: new Date(),
          priority: 'URGENT',
        }
        action = AuditAction.TICKET_ESCALATED
        break

      case 'resolve':
        requiredPermission = { resource: 'support', action: 'resolve' }
        beforeValue = { status: ticket.status }
        updateData = {
          status: 'RESOLVED',
          resolvedAt: new Date(),
        }
        action = AuditAction.CASE_RESOLVED
        break

      case 'close':
        requiredPermission = { resource: 'support', action: 'resolve' }
        beforeValue = { status: ticket.status }
        updateData = {
          status: 'CLOSED',
        }
        break

      default:
        return errorResponse('Invalid action', 400)
    }

    // Check permission
    if (requiredPermission && !hasPermission(admin.role, requiredPermission.resource, requiredPermission.action)) {
      return errorResponse('Permission denied', 403)
    }

    const updatedTicket = await prisma.supportTicket.update({
      where: { id: params.id },
      data: updateData,
    })

    if (action) {
      await createAuditLog({
        adminId: admin.id,
        adminRole: admin.role,
        action,
        targetType: 'SupportTicket',
        targetId: params.id,
        beforeValue,
        afterValue: {
          status: updatedTicket.status,
          assignedToId: updatedTicket.assignedToId,
          escalated: updatedTicket.escalated,
        },
        reason: undefined,
        ipAddress,
      })
    }

    return successResponse({ message: 'Action completed successfully', ticket: updatedTicket })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Ticket action error:', error)
    return errorResponse('Internal server error', 500)
  }
}
