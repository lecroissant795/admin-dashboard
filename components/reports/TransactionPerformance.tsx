'use client'

import { useEffect, useState } from 'react'

interface TransactionMetrics {
  totalDeposits: number
  totalWithdrawals: number
  pendingWithdrawals: number
  completedDeposits: number
  completedWithdrawals: number
  failedTransactions: number
  averageDepositTime: number
  averageWithdrawalTime: number
  depositSuccessRate: number
  withdrawalSuccessRate: number
}

export default function TransactionPerformance() {
  const [metrics, setMetrics] = useState<TransactionMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d')

  useEffect(() => {
    fetchMetrics()
  }, [dateRange])

  async function fetchMetrics() {
    setLoading(true)
    try {
      const response = await fetch(`/api/reports/transactions?range=${dateRange}`)
      if (response.ok) {
        const data = await response.json()
        setMetrics(data.metrics)
      }
    } catch (error) {
      console.error('Failed to fetch transaction metrics:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async (format: 'csv' | 'json') => {
    try {
      const response = await fetch(`/api/reports/transactions/export?range=${dateRange}&format=${format}`)
      if (response.ok) {
        if (format === 'json') {
          const blob = await response.blob()
          const url = window.URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `transaction-performance-${dateRange}-${new Date().toISOString()}.json`
          document.body.appendChild(a)
          a.click()
          window.URL.revokeObjectURL(url)
          document.body.removeChild(a)
        } else {
          const text = await response.text()
          const blob = new Blob([text], { type: 'text/csv' })
          const url = window.URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.download = `transaction-performance-${dateRange}-${new Date().toISOString()}.csv`
          a.href = url
          document.body.appendChild(a)
          a.click()
          window.URL.revokeObjectURL(url)
          document.body.removeChild(a)
        }
      }
    } catch (error) {
      alert('Export failed')
    }
  }

  if (loading) {
    return <div className="text-center text-gray-500">Loading transaction metrics...</div>
  }

  if (!metrics) {
    return <div className="text-center text-gray-500">No transaction data available</div>
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold">Transaction Performance</h2>
          <p className="text-sm text-gray-500">Deposit and withdrawal metrics</p>
        </div>
        <div className="flex gap-4">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as any)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <div className="flex gap-2">
            <button
              onClick={() => handleExport('csv')}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
            >
              Export CSV
            </button>
            <button
              onClick={() => handleExport('json')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            >
              Export JSON
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-blue-50 rounded-lg p-6">
          <div className="text-sm font-medium text-blue-600">Total Deposits</div>
          <div className="text-2xl font-bold text-blue-900 mt-2">
            {metrics.totalDeposits.toLocaleString()}
          </div>
        </div>
        <div className="bg-green-50 rounded-lg p-6">
          <div className="text-sm font-medium text-green-600">Total Withdrawals</div>
          <div className="text-2xl font-bold text-green-900 mt-2">
            {metrics.totalWithdrawals.toLocaleString()}
          </div>
        </div>
        <div className="bg-yellow-50 rounded-lg p-6">
          <div className="text-sm font-medium text-yellow-600">Pending Withdrawals</div>
          <div className="text-2xl font-bold text-yellow-900 mt-2">
            {metrics.pendingWithdrawals.toLocaleString()}
          </div>
        </div>
        <div className="bg-red-50 rounded-lg p-6">
          <div className="text-sm font-medium text-red-600">Failed Transactions</div>
          <div className="text-2xl font-bold text-red-900 mt-2">
            {metrics.failedTransactions.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white border rounded-lg p-6">
          <h3 className="text-md font-semibold mb-4">Deposit Metrics</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Completed:</span>
              <span className="font-medium">{metrics.completedDeposits.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Success Rate:</span>
              <span className="font-medium text-green-600">{metrics.depositSuccessRate.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Avg Processing Time:</span>
              <span className="font-medium">{metrics.averageDepositTime.toFixed(1)}h</span>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6">
          <h3 className="text-md font-semibold mb-4">Withdrawal Metrics</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Completed:</span>
              <span className="font-medium">{metrics.completedWithdrawals.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Success Rate:</span>
              <span className="font-medium text-green-600">{metrics.withdrawalSuccessRate.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Avg Processing Time:</span>
              <span className="font-medium">{metrics.averageWithdrawalTime.toFixed(1)}h</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
