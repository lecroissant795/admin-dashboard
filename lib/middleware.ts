import { NextRequest, NextResponse } from 'next/server'
import { getAdminFromRequest, requirePermission } from './rbac'
import { AdminPayload } from './auth'

export interface AuthenticatedRequest extends NextRequest {
  admin: AdminPayload
}

export async function requireAuth(request: NextRequest): Promise<AdminPayload> {
  const admin = await getAdminFromRequest(request)
  
  if (!admin) {
    throw new Error('Unauthorized')
  }

  return admin
}

export async function requireRole(
  request: NextRequest,
  resource: string,
  action: string
): Promise<AdminPayload> {
  const admin = await requireAuth(request)
  requirePermission(admin.role, resource, action)
  return admin
}

export function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0] ||
    request.headers.get('x-real-ip') ||
    request.ip ||
    'unknown'
  )
}

export function errorResponse(message: string, status: number = 400): NextResponse {
  return NextResponse.json({ error: message }, { status })
}

export function successResponse(data: any, status: number = 200): NextResponse {
  return NextResponse.json(data, { status })
}
