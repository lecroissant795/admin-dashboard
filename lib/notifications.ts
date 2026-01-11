import { prisma } from './db'
import { AdminRole, NotificationType, NotificationSeverity } from '@prisma/client'

interface CreateNotificationParams {
  adminId?: string
  adminRole?: AdminRole
  type: NotificationType
  severity?: NotificationSeverity
  title: string
  message: string
  metadata?: Record<string, any>
}

/**
 * Create a notification for a specific admin or all admins with a specific role
 */
export async function createNotification(params: CreateNotificationParams) {
  const {
    adminId,
    adminRole,
    type,
    severity = NotificationSeverity.INFO,
    title,
    message,
    metadata,
  } = params

  if (adminId) {
    // Create notification for specific admin
    return await prisma.notification.create({
      data: {
        adminId,
        type,
        severity,
        title,
        message,
        metadata: metadata || {},
      },
    })
  } else if (adminRole) {
    // Create notification for all admins with specific role
    const admins = await prisma.admin.findMany({
      where: {
        role: adminRole,
        isActive: true,
      },
      select: { id: true },
    })

    return await prisma.notification.createMany({
      data: admins.map((admin) => ({
        adminId: admin.id,
        type,
        severity,
        title,
        message,
        metadata: metadata || {},
      })),
    })
  } else {
    // Create notification for all active admins
    const admins = await prisma.admin.findMany({
      where: { isActive: true },
      select: { id: true },
    })

    return await prisma.notification.createMany({
      data: admins.map((admin) => ({
        adminId: admin.id,
        type,
        severity,
        title,
        message,
        metadata: metadata || {},
      })),
    })
  }
}

/**
 * Create notification for withdrawal pending approval
 */
export async function notifyWithdrawalPending(
  withdrawalId: string,
  userId: string,
  amount: string,
  asset: string
) {
  return await createNotification({
    adminRole: AdminRole.FINANCE_ADMIN,
    type: NotificationType.WITHDRAWAL_PENDING,
    severity: NotificationSeverity.WARNING,
    title: 'Withdrawal Pending Approval',
    message: `Withdrawal of ${amount} ${asset} requires approval`,
    metadata: {
      withdrawalId,
      userId,
      amount,
      asset,
    },
  })
}

/**
 * Create notification for KYC review needed
 */
export async function notifyKYCReviewNeeded(userId: string, documentId: string) {
  return await createNotification({
    adminRole: AdminRole.COMPLIANCE_ADMIN,
    type: NotificationType.KYC_REVIEW_NEEDED,
    severity: NotificationSeverity.INFO,
    title: 'KYC Document Review Needed',
    message: 'New KYC document submitted for review',
    metadata: {
      userId,
      documentId,
    },
  })
}

/**
 * Create notification for risk alert
 */
export async function notifyRiskAlert(
  userId: string,
  riskLevel: string,
  description: string
) {
  return await createNotification({
    adminRole: AdminRole.RISK_ADMIN,
    type: NotificationType.RISK_ALERT,
    severity:
      riskLevel === 'CRITICAL'
        ? NotificationSeverity.CRITICAL
        : NotificationSeverity.WARNING,
    title: `Risk Alert: ${riskLevel}`,
    message: description,
    metadata: {
      userId,
      riskLevel,
    },
  })
}

/**
 * Create notification for new support ticket
 */
export async function notifySupportTicket(
  ticketId: string,
  userId: string,
  priority: string
) {
  const severity =
    priority === 'URGENT'
      ? NotificationSeverity.CRITICAL
      : priority === 'HIGH'
      ? NotificationSeverity.WARNING
      : NotificationSeverity.INFO

  return await createNotification({
    adminRole: AdminRole.SUPPORT_ADMIN,
    type: NotificationType.SUPPORT_TICKET,
    severity,
    title: 'New Support Ticket',
    message: `New ${priority.toLowerCase()} priority ticket created`,
    metadata: {
      ticketId,
      userId,
      priority,
    },
  })
}

/**
 * Create notification for market halted
 */
export async function notifyMarketHalted(marketId: string, symbol: string) {
  return await createNotification({
    type: NotificationType.MARKET_HALTED,
    severity: NotificationSeverity.WARNING,
    title: `Market Halted: ${symbol}`,
    message: `Trading has been halted for ${symbol}`,
    metadata: {
      marketId,
      symbol,
    },
  })
}

/**
 * Create notification for system alert
 */
export async function notifySystemAlert(
  title: string,
  message: string,
  severity: NotificationSeverity = NotificationSeverity.WARNING
) {
  return await createNotification({
    type: NotificationType.SYSTEM_ALERT,
    severity,
    title,
    message,
  })
}
