'use client'

import { useState, useEffect } from 'react'
import { XMarkIcon, UserIcon, ClockIcon } from '@heroicons/react/24/outline'
import { formatDistanceToNow } from 'date-fns'

interface ComplianceCase {
  id: string
  userId: string
  caseType: string
  status: string
  priority: string
  description: string
  assignedToId: string | null
  createdById: string
  resolvedAt: string | null
  resolution: string | null
  createdAt: string
  user: {
    id: string
    email: string
    fullName: string | null
  }
  createdBy: {
    id: string
    fullName: string
  }
  assignedTo: {
    id: string
    fullName: string
  } | null
}

interface CaseDetailModalProps {
  caseItem: ComplianceCase
  isOpen: boolean
  onClose: () => void
  onUpdate: () => void
}

export default function CaseDetailModal({
  caseItem,
  isOpen,
  onClose,
  onUpdate,
}: CaseDetailModalProps) {
  const [admins, setAdmins] = useState<Array<{ id: string; fullName: string }>>([])
  const [assignTo, setAssignTo] = useState(caseItem.assignedToId || '')
  const [status, setStatus] = useState(caseItem.status)
  const [resolution, setResolution] = useState(caseItem.resolution || '')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchAdmins()
  }, [])

  async function fetchAdmins() {
    try {
      const response = await fetch('/api/admin/list')
      if (response.ok) {
        const data = await response.json()
        setAdmins(data.admins || [])
      }
    } catch (error) {
      console.error('Failed to fetch admins:', error)
    }
  }

  async function handleAssign() {
    if (!assignTo) return

    setLoading(true)
    try {
      const response = await fetch(`/api/compliance/cases/${caseItem.id}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignedToId: assignTo }),
      })

      if (response.ok) {
        onUpdate()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to assign case')
      }
    } catch (error) {
      console.error('Failed to assign case:', error)
      alert('Failed to assign case')
    } finally {
      setLoading(false)
    }
  }

  async function handleResolve() {
    if (!resolution.trim()) {
      alert('Please provide a resolution')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/compliance/cases/${caseItem.id}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolution }),
      })

      if (response.ok) {
        onUpdate()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to resolve case')
      }
    } catch (error) {
      console.error('Failed to resolve case:', error)
      alert('Failed to resolve case')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Compliance Case Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">User</label>
              <div className="text-sm text-gray-900">
                {caseItem.user.fullName || 'N/A'}
              </div>
              <div className="text-sm text-gray-500">{caseItem.user.email}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Case Type</label>
              <div className="text-sm text-gray-900">{caseItem.caseType}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <div className="text-sm text-gray-900">{caseItem.status.replace('_', ' ')}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <div className="text-sm text-gray-900">{caseItem.priority}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created By</label>
              <div className="text-sm text-gray-900">{caseItem.createdBy.fullName}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
              <div className="text-sm text-gray-500">
                {formatDistanceToNow(new Date(caseItem.createdAt), { addSuffix: true })}
              </div>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-900">
              {caseItem.description}
            </div>
          </div>

          {caseItem.resolution && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Resolution</label>
              <div className="p-4 bg-green-50 rounded-lg text-sm text-gray-900">
                {caseItem.resolution}
              </div>
            </div>
          )}

          {caseItem.status !== 'RESOLVED' && caseItem.status !== 'CLOSED' && (
            <>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assign To
                </label>
                <div className="flex gap-2">
                  <select
                    value={assignTo}
                    onChange={(e) => setAssignTo(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Unassigned</option>
                    {admins.map((admin) => (
                      <option key={admin.id} value={admin.id}>
                        {admin.fullName}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleAssign}
                    disabled={loading || assignTo === caseItem.assignedToId}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    Assign
                  </button>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Resolution <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter resolution details..."
                />
                <button
                  onClick={handleResolve}
                  disabled={loading || !resolution.trim()}
                  className="mt-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {loading ? 'Processing...' : 'Resolve Case'}
                </button>
              </div>
            </>
          )}

          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
