import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, getClientIp } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { hasPermission } from '@/lib/rbac'
import { prisma } from '@/lib/db'
import { createAuditLog } from '@/lib/audit'
import { AuditAction } from '@prisma/client'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAuth(request)
    const { reason } = await request.json()
    const ipAddress = getClientIp(request)

    if (!reason || !reason.trim()) {
      return errorResponse('Reason is required for cancelling orders', 400)
    }

    // Check permission
    if (!hasPermission(admin.role, 'orders', 'cancel')) {
      return errorResponse('Permission denied', 403)
    }

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            email: true,
          },
        },
        market: {
          select: {
            symbol: true,
          },
        },
      },
    })

    if (!order) {
      return errorResponse('Order not found', 404)
    }

    if (order.status !== 'OPEN' && order.status !== 'PENDING') {
      return errorResponse(`Cannot cancel order with status: ${order.status}`, 400)
    }

    const beforeValue = {
      status: order.status,
      cancelledAt: order.cancelledAt,
      cancelledBy: order.cancelledBy,
      cancelReason: order.cancelReason,
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancelledBy: admin.id,
        cancelReason: reason,
      },
    })

    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action: AuditAction.ORDER_CANCELLED,
      targetType: 'Order',
      targetId: params.id,
      beforeValue,
      afterValue: {
        status: updatedOrder.status,
        cancelledAt: updatedOrder.cancelledAt,
        cancelledBy: updatedOrder.cancelledBy,
        cancelReason: updatedOrder.cancelReason,
      },
      reason,
      ipAddress,
      metadata: {
        userEmail: order.user.email,
        market: order.market.symbol,
        orderType: order.type,
        orderSide: order.side,
      },
    })

    return successResponse({ message: 'Order cancelled successfully', order: updatedOrder })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Order cancellation error:', error)
    return errorResponse('Internal server error', 500)
  }
}
