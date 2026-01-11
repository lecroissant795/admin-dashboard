'use client'

import { useState, useEffect } from 'react'

interface Ticket {
  id: string
  status: string
  assignedToId: string | null
  escalated: boolean
}

interface Admin {
  id: string
  email: string
  fullName: string
}

interface TicketActionsProps {
  ticket: Ticket
  onUpdate: () => void
}

export default function TicketActions({ ticket, onUpdate }: TicketActionsProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const [admins, setAdmins] = useState<Admin[]>([])
  const [assignToId, setAssignToId] = useState<string>(ticket.assignedToId || '')
  const [showAssign, setShowAssign] = useState(false)

  useEffect(() => {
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
    fetchAdmins()
  }, [])

  const handleAction = async (action: string, data?: any) => {
    setLoading(action)
    try {
      const response = await fetch(`/api/support/tickets/${ticket.id}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data || {}),
      })

      if (!response.ok) {
        const errorData = await response.json()
        alert(errorData.error || 'Action failed')
        return
      }

      setShowAssign(false)
      onUpdate()
    } catch (error) {
      alert('An error occurred')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500 mb-3">Actions</h3>
      <div className="space-y-2">
        {ticket.status === 'OPEN' && !ticket.assignedToId && (
          <button
            onClick={async () => {
              // Get current admin ID from /api/auth/me
              try {
                const meResponse = await fetch('/api/auth/me')
                if (meResponse.ok) {
                  const me = await meResponse.json()
                  await handleAction('assign', { assignedToId: me.id })
                }
              } catch (error) {
                alert('Failed to get admin info')
              }
            }}
            disabled={loading === 'assign'}
            className="w-full text-left px-4 py-2 rounded-lg border border-blue-300 text-blue-700 hover:bg-blue-50 disabled:opacity-50"
          >
            {loading === 'assign' ? 'Processing...' : 'Assign to Me'}
          </button>
        )}

        {!showAssign && (
          <button
            onClick={() => setShowAssign(true)}
            className="w-full text-left px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Assign to Admin
          </button>
        )}

        {showAssign && (
          <div className="p-3 bg-gray-50 rounded-lg space-y-2">
            <select
              value={assignToId}
              onChange={(e) => setAssignToId(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">Unassigned</option>
              {admins.map((admin) => (
                <option key={admin.id} value={admin.id}>
                  {admin.fullName || admin.email}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                onClick={() => handleAction('assign', { assignedToId: assignToId || null })}
                disabled={loading === 'assign'}
                className="px-4 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50"
              >
                {loading === 'assign' ? 'Assigning...' : 'Assign'}
              </button>
              <button
                onClick={() => {
                  setShowAssign(false)
                  setAssignToId(ticket.assignedToId || '')
                }}
                className="px-4 py-1 bg-gray-300 text-gray-700 rounded text-sm hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {!ticket.escalated && (
          <button
            onClick={() => handleAction('escalate')}
            disabled={loading === 'escalate'}
            className="w-full text-left px-4 py-2 rounded-lg border border-orange-300 text-orange-700 hover:bg-orange-50 disabled:opacity-50"
          >
            {loading === 'escalate' ? 'Processing...' : 'Escalate Ticket'}
          </button>
        )}

        {ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED' && (
          <button
            onClick={() => handleAction('resolve')}
            disabled={loading === 'resolve'}
            className="w-full text-left px-4 py-2 rounded-lg border border-green-300 text-green-700 hover:bg-green-50 disabled:opacity-50"
          >
            {loading === 'resolve' ? 'Processing...' : 'Mark as Resolved'}
          </button>
        )}

        {ticket.status === 'RESOLVED' && (
          <button
            onClick={() => handleAction('close')}
            disabled={loading === 'close'}
            className="w-full text-left px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            {loading === 'close' ? 'Processing...' : 'Close Ticket'}
          </button>
        )}
      </div>
    </div>
  )
}
