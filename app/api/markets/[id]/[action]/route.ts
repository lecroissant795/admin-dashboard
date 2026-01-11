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
    const { reason, circuitBreakerThreshold } = await request.json()
    const ipAddress = getClientIp(request)

    const market = await prisma.market.findUnique({
      where: { id: params.id },
    })

    if (!market) {
      return errorResponse('Market not found', 404)
    }

    let action: AuditAction
    let updateData: any = {}
    let beforeValue: any = {}
    let requiredPermission: { resource: string; action: string } | null = null

    switch (params.action) {
      case 'halt':
        requiredPermission = { resource: 'markets', action: 'halt' }
        action = AuditAction.MARKET_HALTED
        beforeValue = { status: market.status }
        updateData = {
          status: 'HALTED',
          haltedReason: reason || undefined,
          haltedAt: new Date(),
        }
        break

      case 'resume':
        requiredPermission = { resource: 'markets', action: 'resume' }
        action = AuditAction.MARKET_RESUMED
        beforeValue = { status: market.status }
        updateData = {
          status: 'ACTIVE',
          haltedReason: null,
          resumedAt: new Date(),
        }
        break

      case 'enable-circuit-breaker':
        requiredPermission = { resource: 'markets', action: 'view' }
        action = AuditAction.CIRCUIT_BREAKER_CONFIGURED
        beforeValue = {
          circuitBreakerEnabled: market.circuitBreakerEnabled,
          circuitBreakerThreshold: market.circuitBreakerThreshold,
        }
        if (!circuitBreakerThreshold) {
          return errorResponse('Circuit breaker threshold is required', 400)
        }
        updateData = {
          circuitBreakerEnabled: true,
          circuitBreakerThreshold: parseFloat(circuitBreakerThreshold),
        }
        break

      case 'disable-circuit-breaker':
        requiredPermission = { resource: 'markets', action: 'view' }
        action = AuditAction.CIRCUIT_BREAKER_CONFIGURED
        beforeValue = {
          circuitBreakerEnabled: market.circuitBreakerEnabled,
          circuitBreakerThreshold: market.circuitBreakerThreshold,
        }
        updateData = {
          circuitBreakerEnabled: false,
          circuitBreakerThreshold: null,
        }
        break

      default:
        return errorResponse('Invalid action', 400)
    }

    // Check permission
    if (requiredPermission && !hasPermission(admin.role, requiredPermission.resource, requiredPermission.action)) {
      return errorResponse('Permission denied', 403)
    }

    const updatedMarket = await prisma.market.update({
      where: { id: params.id },
      data: updateData,
    })

    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action,
      targetType: 'Market',
      targetId: params.id,
      beforeValue,
      afterValue: {
        status: updatedMarket.status,
        circuitBreakerEnabled: updatedMarket.circuitBreakerEnabled,
        circuitBreakerThreshold: updatedMarket.circuitBreakerThreshold,
        haltedReason: updatedMarket.haltedReason,
      },
      reason: reason || undefined,
      ipAddress,
    })

    return successResponse({ message: 'Action completed successfully', market: updatedMarket })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Market action error:', error)
    return errorResponse('Internal server error', 500)
  }
}
