import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyPassword, generateToken, createAdminSession } from '@/lib/auth'
import { getClientIp, errorResponse, successResponse } from '@/lib/middleware'
import { createAuditLog } from '@/lib/audit'
import { AuditAction } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return errorResponse('Email and password are required', 400)
    }

    const admin = await prisma.admin.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (!admin || !admin.isActive) {
      return errorResponse('Invalid credentials', 401)
    }

    const isValid = await verifyPassword(password, admin.passwordHash)
    if (!isValid) {
      return errorResponse('Invalid credentials', 401)
    }

    const token = generateToken({
      id: admin.id,
      email: admin.email,
      role: admin.role,
    })

    const ipAddress = getClientIp(request)
    const userAgent = request.headers.get('user-agent')

    await Promise.all([
      createAdminSession(admin.id, token, ipAddress, userAgent || undefined),
      prisma.admin.update({
        where: { id: admin.id },
        data: {
          lastLoginAt: new Date(),
          lastLoginIp: ipAddress,
        },
      }),
    ])

    const response = successResponse({
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        role: admin.role,
        fullName: admin.fullName,
      },
    })

    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
    })

    return response
  } catch (error) {
    console.error('Login error:', error)
    return errorResponse('Internal server error', 500)
  }
}
