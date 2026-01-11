import { prisma } from './db'
import { AuditAction, AdminRole } from '@prisma/client'
import { requiresReason } from './rbac'

export interface AuditLogInput {
  adminId: string
  adminRole: AdminRole
  action: AuditAction
  targetType: string
  targetId?: string
  beforeValue?: any
  afterValue?: any
  reason?: string
  ipAddress: string
  metadata?: any
}

export async function createAuditLog(input: AuditLogInput): Promise<void> {
  // Validate reason for critical actions
  if (requiresReason(input.action) && !input.reason) {
    throw new Error(`Reason is required for action: ${input.action}`)
  }

  await prisma.auditLog.create({
    data: {
      adminId: input.adminId,
      adminRole: input.adminRole,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      beforeValue: input.beforeValue ? JSON.parse(JSON.stringify(input.beforeValue)) : null,
      afterValue: input.afterValue ? JSON.parse(JSON.stringify(input.afterValue)) : null,
      reason: input.reason,
      ipAddress: input.ipAddress,
      metadata: input.metadata ? JSON.parse(JSON.stringify(input.metadata)) : null,
    },
  })
}

export async function getAuditLogs(filters: {
  adminId?: string
  action?: AuditAction
  targetType?: string
  targetId?: string
  startDate?: Date
  endDate?: Date
  limit?: number
  offset?: number
}) {
  const where: any = {}

  if (filters.adminId) where.adminId = filters.adminId
  if (filters.action) where.action = filters.action
  if (filters.targetType) where.targetType = filters.targetType
  if (filters.targetId) where.targetId = filters.targetId
  if (filters.startDate || filters.endDate) {
    where.createdAt = {}
    if (filters.startDate) where.createdAt.gte = filters.startDate
    if (filters.endDate) where.createdAt.lte = filters.endDate
  }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: {
        admin: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: filters.limit || 100,
      skip: filters.offset || 0,
    }),
    prisma.auditLog.count({ where }),
  ])

  return { logs, total }
}
