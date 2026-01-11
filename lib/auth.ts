import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from './db'
import { AdminRole } from '@prisma/client'

const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h'

export interface AdminPayload {
  id: string
  email: string
  role: AdminRole
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function generateToken(payload: AdminPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  })
}

export function verifyToken(token: string): AdminPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AdminPayload
  } catch {
    return null
  }
}

export async function createAdminSession(
  adminId: string,
  token: string,
  ipAddress: string,
  userAgent?: string
): Promise<void> {
  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + 24) // 24 hours

  await prisma.adminSession.create({
    data: {
      adminId,
      token,
      ipAddress,
      userAgent,
      expiresAt,
    },
  })
}

export async function validateSession(token: string): Promise<AdminPayload | null> {
  const payload = verifyToken(token)
  if (!payload) return null

  const session = await prisma.adminSession.findUnique({
    where: { token },
    include: { admin: true },
  })

  if (!session || session.expiresAt < new Date() || !session.admin.isActive) {
    return null
  }

  return {
    id: session.admin.id,
    email: session.admin.email,
    role: session.admin.role,
  }
}

export async function invalidateSession(token: string): Promise<void> {
  await prisma.adminSession.deleteMany({
    where: { token },
  })
}

export async function invalidateAllSessions(adminId: string): Promise<void> {
  await prisma.adminSession.deleteMany({
    where: { adminId },
  })
}
