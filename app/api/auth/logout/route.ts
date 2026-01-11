import { NextRequest, NextResponse } from 'next/server'
import { invalidateSession } from '@/lib/auth'
import { getAdminFromRequest } from '@/lib/rbac'
import { errorResponse, successResponse } from '@/lib/middleware'

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('admin_token')?.value || 
                 request.headers.get('authorization')?.replace('Bearer ', '')
    
    if (token) {
      await invalidateSession(token)
    }

    const response = successResponse({ message: 'Logged out successfully' })
    response.cookies.delete('admin_token')

    return response
  } catch (error) {
    console.error('Logout error:', error)
    return errorResponse('Internal server error', 500)
  }
}
