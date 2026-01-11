import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'reports', 'export')

    const format = request.nextUrl.searchParams.get('format') || 'json'

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        kycStatus: true,
        createdAt: true,
        _count: {
          select: {
            kycDocuments: true,
          },
        },
      },
    })

    if (format === 'csv') {
      const csv = [
        ['User ID', 'Email', 'Full Name', 'KYC Status', 'Documents Count', 'Created At'].join(','),
        ...users.map(u => [
          u.id,
          u.email,
          u.fullName || '',
          u.kycStatus,
          u._count.kycDocuments,
          new Date(u.createdAt).toISOString(),
        ].map(v => `"${v}"`).join(','))
      ].join('\n')

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="kyc-funnel-${new Date().toISOString()}.csv"`,
        },
      })
    } else {
      return new NextResponse(JSON.stringify(users, null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="kyc-funnel-${new Date().toISOString()}.json"`,
        },
      })
    }
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('KYC export error:', error)
    return errorResponse('Internal server error', 500)
  }
}
