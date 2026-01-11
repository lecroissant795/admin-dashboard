'use client'

import { useEffect, useState } from 'react'

interface KYCMetrics {
  pending: number
  inReview: number
  approved: number
  rejected: number
  expired: number
  total: number
  approvalRate: number
  rejectionRate: number
  averageReviewTime: number
}

export default function KYCFunnel() {
  const [metrics, setMetrics] = useState<KYCMetrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchKYCMetrics()
  }, [])

  async function fetchKYCMetrics() {
    setLoading(true)
    try {
      const response = await fetch('/api/reports/kyc')
      if (response.ok) {
        const data = await response.json()
        setMetrics(data.metrics)
      }
    } catch (error) {
      console.error('Failed to fetch KYC metrics:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async (format: 'csv' | 'json') => {
    try {
      const response = await fetch(`/api/reports/kyc/export?format=${format}`)
      if (response.ok) {
        if (format === 'json') {
          const blob = await response.blob()
          const url = window.URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `kyc-funnel-${new Date().toISOString()}.json`
          document.body.appendChild(a)
          a.click()
          window.URL.revokeObjectURL(url)
          document.body.removeChild(a)
        } else {
          const text = await response.text()
          const blob = new Blob([text], { type: 'text/csv' })
          const url = window.URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.download = `kyc-funnel-${new Date().toISOString()}.csv`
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
    return <div className="text-center text-gray-500">Loading KYC metrics...</div>
  }

  if (!metrics) {
    return <div className="text-center text-gray-500">No KYC data available</div>
  }

  const funnelSteps = [
    { label: 'Pending', count: metrics.pending, color: 'bg-yellow-500' },
    { label: 'In Review', count: metrics.inReview, color: 'bg-blue-500' },
    { label: 'Approved', count: metrics.approved, color: 'bg-green-500' },
    { label: 'Rejected', count: metrics.rejected, color: 'bg-red-500' },
  ]

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold">KYC Funnel Analytics</h2>
          <p className="text-sm text-gray-500">User verification status and conversion rates</p>
        </div>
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

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white border rounded-lg p-6">
          <div className="text-sm font-medium text-gray-600">Total Users</div>
          <div className="text-2xl font-bold text-gray-900 mt-2">{metrics.total}</div>
        </div>
        <div className="bg-white border rounded-lg p-6">
          <div className="text-sm font-medium text-gray-600">Approval Rate</div>
          <div className="text-2xl font-bold text-green-600 mt-2">
            {metrics.approvalRate.toFixed(1)}%
          </div>
        </div>
        <div className="bg-white border rounded-lg p-6">
          <div className="text-sm font-medium text-gray-600">Rejection Rate</div>
          <div className="text-2xl font-bold text-red-600 mt-2">
            {metrics.rejectionRate.toFixed(1)}%
          </div>
        </div>
        <div className="bg-white border rounded-lg p-6">
          <div className="text-sm font-medium text-gray-600">Avg Review Time</div>
          <div className="text-2xl font-bold text-gray-900 mt-2">
            {metrics.averageReviewTime.toFixed(1)}h
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-md font-semibold mb-4">Funnel Visualization</h3>
        <div className="space-y-4">
          {funnelSteps.map((step, idx) => {
            const percentage = metrics.total > 0 ? (step.count / metrics.total) * 100 : 0
            return (
              <div key={step.label}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">{step.label}</span>
                  <span className="text-sm text-gray-500">
                    {step.count} ({percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-6">
                  <div
                    className={`${step.color} h-6 rounded-full transition-all`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Count</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Percentage</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            <tr>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Pending</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metrics.pending}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {metrics.total > 0 ? ((metrics.pending / metrics.total) * 100).toFixed(1) : 0}%
              </td>
            </tr>
            <tr>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">In Review</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metrics.inReview}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {metrics.total > 0 ? ((metrics.inReview / metrics.total) * 100).toFixed(1) : 0}%
              </td>
            </tr>
            <tr>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Approved</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metrics.approved}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {metrics.approvalRate.toFixed(1)}%
              </td>
            </tr>
            <tr>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Rejected</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metrics.rejected}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {metrics.rejectionRate.toFixed(1)}%
              </td>
            </tr>
            <tr>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Expired</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metrics.expired}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {metrics.total > 0 ? ((metrics.expired / metrics.total) * 100).toFixed(1) : 0}%
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
