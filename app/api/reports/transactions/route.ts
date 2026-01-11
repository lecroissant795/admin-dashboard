import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware'
import { errorResponse, successResponse } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await requireRole(request, 'reports', 'view')

    const { searchParams } = new URL(request.url)
    const range = searchParams.get('range') || '30d'

    let startDate: Date
    const endDate = new Date()

    switch (range) {
      case '7d':
        startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case '30d':
        startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000)
        break
      case '90d':
        startDate = new Date(endDate.getTime() - 90 * 24 * 60 * 60 * 1000)
        break
      default:
        startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000)
    }

    const [deposits, withdrawals] = await Promise.all([
      prisma.deposit.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
      prisma.withdrawal.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
    ])

    const totalDeposits = deposits.length
    const totalWithdrawals = withdrawals.length
    const pendingWithdrawals = withdrawals.filter(w => w.status === 'PENDING').length
    const completedDeposits = deposits.filter(d => d.status === 'COMPLETED').length
    const completedWithdrawals = withdrawals.filter(w => w.status === 'COMPLETED').length
    const failedTransactions = [
      ...deposits.filter(d => d.status === 'FAILED'),
      ...withdrawals.filter(w => w.status === 'FAILED' || w.status === 'REJECTED'),
    ].length

    // Calculate average processing times (mock - would need actual timestamps)
    const completedDepositTimes = deposits
      .filter(d => d.status === 'COMPLETED' && d.completedAt)
      .map(d => {
        const time = d.completedAt!.getTime() - d.createdAt.getTime()
        return time / (1000 * 60 * 60) // Convert to hours
      })
    const averageDepositTime = completedDepositTimes.length > 0
      ? completedDepositTimes.reduce((a, b) => a + b, 0) / completedDepositTimes.length
      : 0

    const completedWithdrawalTimes = withdrawals
      .filter(w => w.status === 'COMPLETED' && w.completedAt)
      .map(w => {
        const time = w.completedAt!.getTime() - w.createdAt.getTime()
        return time / (1000 * 60 * 60) // Convert to hours
      })
    const averageWithdrawalTime = completedWithdrawalTimes.length > 0
      ? completedWithdrawalTimes.reduce((a, b) => a + b, 0) / completedWithdrawalTimes.length
      : 0

    const depositSuccessRate = totalDeposits > 0 ? (completedDeposits / totalDeposits) * 100 : 0
    const withdrawalSuccessRate = totalWithdrawals > 0 ? (completedWithdrawals / totalWithdrawals) * 100 : 0

    const metrics = {
      totalDeposits,
      totalWithdrawals,
      pendingWithdrawals,
      completedDeposits,
      completedWithdrawals,
      failedTransactions,
      averageDepositTime,
      averageWithdrawalTime,
      depositSuccessRate,
      withdrawalSuccessRate,
    }

    return successResponse({ metrics })
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    if (error.message.includes('Permission denied')) {
      return errorResponse('Permission denied', 403)
    }
    console.error('Transaction metrics error:', error)
    return errorResponse('Internal server error', 500)
  }
}
