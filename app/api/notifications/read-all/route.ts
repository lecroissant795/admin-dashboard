import { NextRequest, NextResponse } from 'next/server'
import { authenticate } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const admin = await authenticate(request)
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.notification.updateMany({
      where: {
        adminId: admin.id,
        read: false,
        dismissed: false,
      },
      data: {
        read: true,
        readAt: new Date(),
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to mark all notifications as read:', error)
    return NextResponse.json(
      { error: 'Failed to mark all notifications as read' },
      { status: 500 }
    )
  }
}
