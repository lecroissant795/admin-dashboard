import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, getClientIp } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { hasPermission } from '@/lib/rbac'
import { prisma } from '@/lib/db'
import { hashPassword } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'
import { AuditAction } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAuth(request)
    const { email, password, fullName, role } = await request.json()
    const ipAddress = getClientIp(request)

    // Only SUPER_ADMIN can create admins
    if (!hasPermission(admin.role, '*', '*')) {
      return errorResponse('Only super admins can create admin users', 403)
    }

    if (!email || !password || !fullName || !role) {
      return errorResponse('All fields are required', 400)
    }

    // Check if admin already exists
    const existing = await prisma.admin.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (existing) {
      return errorResponse('Admin with this email already exists', 400)
    }

    const passwordHash = await hashPassword(password)

    const newAdmin = await prisma.admin.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        fullName,
        role: role as any,
        isActive: true,
      },
    })

    await createAuditLog({
      adminId: admin.id,
      adminRole: admin.role,
      action: AuditAction.ADMIN_CREATED,
      targetType: 'Admin',
      targetId: newAdmin.id,
      beforeValue: null,
      afterValue: {
        email: newAdmin.email,
        role: newAdmin.role,
        fullName: newAdmin.fullName,
      },
      reason: undefined,
      ipAddress,
    })

    return successResponse({
      message: 'Admin created successfully',
      admin: {
        id: newAdmin.id,
        email: newAdmin.email,
        fullName: newAdmin.fullName,
        role: newAdmin.role,
      },
    })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    console.error('Admin creation error:', error)
    return errorResponse('Internal server error', 500)
  }
}
