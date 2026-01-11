import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'
import { createAuditLog } from '@/lib/audit'
import { getClientIp } from '@/lib/middleware'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'markets', 'view')

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '100')

    const where: any = {}
    if (status && status !== 'all') {
      where.status = status
    }

    const markets = await prisma.market.findMany({
      where,
      orderBy: { symbol: 'asc' },
      take: limit,
    })

    return successResponse({ markets })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Markets fetch error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole(request, 'markets', 'view') // Using view permission for now, could add 'create' permission
    const ipAddress = getClientIp(request)

    const body = await request.json()
    const { symbol, baseAsset, quoteAsset, currentPrice, spread, volatility } = body

    if (!symbol || !baseAsset || !quoteAsset) {
      return errorResponse('Missing required fields: symbol, baseAsset, quoteAsset', 400)
    }

    // Check if market already exists
    const existing = await prisma.market.findUnique({
      where: { symbol },
    })

    if (existing) {
      return errorResponse('Market with this symbol already exists', 400)
    }

    const market = await prisma.market.create({
      data: {
        symbol,
        baseAsset,
        quoteAsset,
        currentPrice: currentPrice ? parseFloat(currentPrice) : 0,
        priceChange24h: 0,
        volume24h: 0,
        spread: spread ? parseFloat(spread) : 0.01,
        volatility: volatility ? parseFloat(volatility) : 0.05,
        status: 'ACTIVE',
      },
    })

    // Audit log
    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action: 'SETTINGS_UPDATED' as any, // Could add MARKET_CREATED action
      targetType: 'Market',
      targetId: market.id,
      afterValue: { symbol, baseAsset, quoteAsset, status: 'ACTIVE' },
      ipAddress,
    })

    return successResponse({ market })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Create market error:', error)
    return errorResponse('Internal server error', 500)
  }
}
