'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface RiskFlag {
  id: string
  userId: string
  user: {
    email: string
    fullName: string | null
  }
  flagType: string
  severity: string
  description: string
  isResolved: boolean
  createdAt: string
  resolvedAt: string | null
}

export default function RiskFlags() {
  const [flags, setFlags] = useState<RiskFlag[]>([])
  const [loading, setLoading] = useState(true)
  const [severityFilter, setSeverityFilter] = useState<string>('all')
  const [resolvedFilter, setResolvedFilter] = useState<string>('unresolved')
  const router = useRouter()

  useEffect(() => {
    fetchFlags()
  }, [severityFilter, resolvedFilter])

  async function fetchFlags() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (severityFilter !== 'all') params.append('severity', severityFilter)
      if (resolvedFilter === 'resolved') params.append('isResolved', 'true')
      else if (resolvedFilter === 'unresolved') params.append('isResolved', 'false')

      const response = await fetch(`/api/risk/flags?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setFlags(data.flags || [])
      }
    } catch (error) {
      console.error('Failed to fetch risk flags:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleResolve = async (flagId: string) => {
    try {
      const response = await fetch(`/api/risk/flags/${flagId}/resolve`, {
        method: 'POST',
      })

      if (response.ok) {
        fetchFlags()
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to resolve flag')
      }
    } catch (error) {
      alert('An error occurred')
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-red-600 text-white'
      case 'HIGH':
        return 'bg-orange-500 text-white'
      case 'MEDIUM':
        return 'bg-yellow-500 text-white'
      default:
        return 'bg-gray-500 text-white'
    }
  }

  if (loading) {
    return <div className="text-center text-gray-500">Loading risk flags...</div>
  }

  return (
    <div>
      <div className="mb-4 space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Risk Flags</h2>
          <p className="text-sm text-gray-500">Fraud signals and suspicious activity</p>
        </div>

        <div className="flex gap-4">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            value={resolvedFilter}
            onChange={(e) => setResolvedFilter(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="unresolved">Unresolved</option>
            <option value="resolved">Resolved</option>
            <option value="all">All</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Flag Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {flags.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                  No risk flags found
                </td>
              </tr>
            ) : (
              flags.map((flag) => (
                <tr key={flag.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {flag.user.fullName || 'N/A'}
                    </div>
                    <div className="text-sm text-gray-500">{flag.user.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {flag.flagType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getSeverityColor(flag.severity)}`}>
                      {flag.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-md truncate">
                    {flag.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {flag.isResolved ? (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        Resolved
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(flag.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    <button
                      onClick={() => router.push(`/users?id=${flag.userId}`)}
                      className="text-blue-600 hover:text-blue-900 font-medium"
                    >
                      View User
                    </button>
                    {!flag.isResolved && (
                      <button
                        onClick={() => handleResolve(flag.id)}
                        className="text-green-600 hover:text-green-900 font-medium"
                      >
                        Resolve
                      </button>
                    )}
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
