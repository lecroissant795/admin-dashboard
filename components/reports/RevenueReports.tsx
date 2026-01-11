'use client'

import { useEffect, useState } from 'react'

interface RevenueData {
  period: string
  totalRevenue: number
  totalFees: number
  tradeCount: number
  averageFee: number
}

export default function RevenueReports() {
  const [revenue, setRevenue] = useState<RevenueData[]>([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d')

  useEffect(() => {
    fetchRevenue()
  }, [dateRange])

  async function fetchRevenue() {
    setLoading(true)
    try {
      const response = await fetch(`/api/reports/revenue?range=${dateRange}`)
      if (response.ok) {
        const data = await response.json()
        setRevenue(data.revenue || [])
      }
    } catch (error) {
      console.error('Failed to fetch revenue:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async (format: 'csv' | 'json') => {
    try {
      const response = await fetch(`/api/reports/revenue/export?range=${dateRange}&format=${format}`)
      if (response.ok) {
        if (format === 'json') {
          const blob = await response.blob()
          const url = window.URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `revenue-report-${dateRange}-${new Date().toISOString()}.json`
          document.body.appendChild(a)
          a.click()
          window.URL.revokeObjectURL(url)
          document.body.removeChild(a)
        } else {
          const text = await response.text()
          const blob = new Blob([text], { type: 'text/csv' })
          const url = window.URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `revenue-report-${dateRange}-${new Date().toISOString()}.csv`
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

  const totalRevenue = revenue.reduce((sum, r) => sum + Number(r.totalRevenue), 0)
  const totalFees = revenue.reduce((sum, r) => sum + Number(r.totalFees), 0)
  const totalTrades = revenue.reduce((sum, r) => sum + r.tradeCount, 0)

  if (loading) {
    return <div className="text-center text-gray-500">Loading revenue data...</div>
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold">Revenue Reports</h2>
          <p className="text-sm text-gray-500">Trading fees and revenue breakdown</p>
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
            <option value="1y">Last year</option>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-blue-50 rounded-lg p-6">
          <div className="text-sm font-medium text-blue-600">Total Revenue</div>
          <div className="text-2xl font-bold text-blue-900 mt-2">
            ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="bg-green-50 rounded-lg p-6">
          <div className="text-sm font-medium text-green-600">Total Fees</div>
          <div className="text-2xl font-bold text-green-900 mt-2">
            ${totalFees.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="bg-purple-50 rounded-lg p-6">
          <div className="text-sm font-medium text-purple-600">Total Trades</div>
          <div className="text-2xl font-bold text-purple-900 mt-2">
            {totalTrades.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Revenue</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Fees</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trade Count</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Average Fee</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {revenue.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                  No revenue data
                </td>
              </tr>
            ) : (
              revenue.map((item, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.period}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${Number(item.totalRevenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${Number(item.totalFees).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.tradeCount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${Number(item.averageFee).toFixed(8)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
