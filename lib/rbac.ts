import { AdminRole, AuditAction } from '@prisma/client'
import { NextRequest } from 'next/server'
import { validateSession } from './auth'
import { AdminPayload } from './auth'

export interface Permission {
  resource: string
  action: string
}

// Role-based permissions mapping
const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  SUPER_ADMIN: [
    // Super admins have all permissions
    { resource: '*', action: '*' },
  ],
  OPS_ADMIN: [
    { resource: 'users', action: 'view' },
    { resource: 'users', action: 'lock' },
    { resource: 'users', action: 'unlock' },
    { resource: 'markets', action: 'view' },
    { resource: 'markets', action: 'halt' },
    { resource: 'markets', action: 'resume' },
    { resource: 'orders', action: 'view' },
    { resource: 'orders', action: 'cancel' },
    { resource: 'trades', action: 'view' },
    { resource: 'system', action: 'view' },
  ],
  COMPLIANCE_ADMIN: [
    { resource: 'users', action: 'view' },
    { resource: 'kyc', action: 'view' },
    { resource: 'kyc', action: 'approve' },
    { resource: 'kyc', action: 'reject' },
    { resource: 'compliance', action: 'view' },
    { resource: 'compliance', action: 'create_case' },
    { resource: 'compliance', action: 'assign_case' },
    { resource: 'compliance', action: 'resolve_case' },
    { resource: 'withdrawals', action: 'view' },
    { resource: 'withdrawals', action: 'approve' },
    { resource: 'withdrawals', action: 'reject' },
    { resource: 'audit', action: 'view' },
  ],
  RISK_ADMIN: [
    { resource: 'users', action: 'view' },
    { resource: 'risk', action: 'view' },
    { resource: 'risk', action: 'flag' },
    { resource: 'risk', action: 'reduce_leverage' },
    { resource: 'risk', action: 'trading_mode' },
    { resource: 'markets', action: 'view' },
    { resource: 'orders', action: 'view' },
    { resource: 'trades', action: 'view' },
    { resource: 'liquidations', action: 'view' },
  ],
  FINANCE_ADMIN: [
    { resource: 'users', action: 'view' },
    { resource: 'wallets', action: 'view' },
    { resource: 'deposits', action: 'view' },
    { resource: 'withdrawals', action: 'view' },
    { resource: 'withdrawals', action: 'approve' },
    { resource: 'withdrawals', action: 'reject' },
    { resource: 'reports', action: 'view' },
    { resource: 'reports', action: 'export' },
  ],
  SUPPORT_ADMIN: [
    { resource: 'users', action: 'view' },
    { resource: 'support', action: 'view' },
    { resource: 'support', action: 'assign' },
    { resource: 'support', action: 'escalate' },
    { resource: 'support', action: 'resolve' },
    { resource: 'users', action: 'add_note' },
  ],
}

// Critical actions that require reason
const CRITICAL_ACTIONS: AuditAction[] = [
  AuditAction.USER_LOCKED,
  AuditAction.USER_UNLOCKED,
  AuditAction.USER_WITHDRAWAL_FROZEN,
  AuditAction.USER_WITHDRAWAL_UNFROZEN,
  AuditAction.USER_PASSWORD_RESET,
  AuditAction.USER_LIMIT_CHANGED,
  AuditAction.KYC_REJECTED,
  AuditAction.WITHDRAWAL_REJECTED,
  AuditAction.WITHDRAWAL_CANCELLED,
  AuditAction.MARKET_HALTED,
  AuditAction.MARKET_RESUMED,
  AuditAction.ORDER_CANCELLED,
  AuditAction.LEVERAGE_REDUCED,
  AuditAction.ASSET_WITHDRAWAL_PAUSED,
  AuditAction.ASSET_WITHDRAWAL_RESUMED,
]

export function hasPermission(role: AdminRole, resource: string, action: string): boolean {
  const permissions = ROLE_PERMISSIONS[role] || []
  
  // Super admin has all permissions
  if (permissions.some(p => p.resource === '*' && p.action === '*')) {
    return true
  }

  return permissions.some(
    p => (p.resource === resource || p.resource === '*') && (p.action === action || p.action === '*')
  )
}

export function requiresReason(action: AuditAction): boolean {
  return CRITICAL_ACTIONS.includes(action)
}

export async function getAdminFromRequest(request: NextRequest): Promise<AdminPayload | null> {
  const token = request.cookies.get('admin_token')?.value || 
                request.headers.get('authorization')?.replace('Bearer ', '')
  
  if (!token) return null

  return validateSession(token)
}

export function requirePermission(role: AdminRole, resource: string, action: string): void {
  if (!hasPermission(role, resource, action)) {
    throw new Error(`Permission denied: ${role} cannot ${action} on ${resource}`)
  }
}
