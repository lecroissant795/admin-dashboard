'use client'

import { useState } from 'react'

interface User {
  id: string
  status: string
  isWithdrawalFrozen: boolean
}

interface UserActionsProps {
  user: User
  onUpdate: () => void
}

export default function UserActions({ user, onUpdate }: UserActionsProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [showReasonModal, setShowReasonModal] = useState<string | null>(null)

  const handleAction = async (action: string, requiresReason: boolean = false) => {
    if (requiresReason && !reason.trim()) {
      alert('Reason is required for this action')
      return
    }

    setLoading(action)
    try {
      const response = await fetch(`/api/users/${user.id}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: reason || undefined }),
      })

      if (!response.ok) {
        const data = await response.json()
        alert(data.error || 'Action failed')
        return
      }

      setShowReasonModal(null)
      setReason('')
      onUpdate()
    } catch (error) {
      alert('An error occurred')
    } finally {
      setLoading(null)
    }
  }

  const actions = [
    {
      label: user.status === 'LOCKED' ? 'Unlock Account' : 'Lock Account',
      action: user.status === 'LOCKED' ? 'unlock' : 'lock',
      requiresReason: true,
      variant: user.status === 'LOCKED' ? 'success' : 'danger',
    },
    {
      label: user.isWithdrawalFrozen ? 'Unfreeze Withdrawals' : 'Freeze Withdrawals',
      action: user.isWithdrawalFrozen ? 'unfreeze-withdrawals' : 'freeze-withdrawals',
      requiresReason: true,
      variant: user.isWithdrawalFrozen ? 'success' : 'warning',
    },
    {
      label: 'Force Password Reset',
      action: 'force-password-reset',
      requiresReason: true,
      variant: 'warning',
    },
  ]

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500 mb-3">Actions</h3>
      <div className="space-y-2">
        {actions.map((act) => (
          <div key={act.action}>
            <button
              onClick={() => {
                if (act.requiresReason) {
                  setShowReasonModal(act.action)
                } else {
                  handleAction(act.action, false)
                }
              }}
              disabled={loading === act.action}
              className={`w-full text-left px-4 py-2 rounded-lg border ${
                act.variant === 'danger'
                  ? 'border-red-300 text-red-700 hover:bg-red-50'
                  : act.variant === 'warning'
                  ? 'border-yellow-300 text-yellow-700 hover:bg-yellow-50'
                  : 'border-green-300 text-green-700 hover:bg-green-50'
              } disabled:opacity-50`}
            >
              {loading === act.action ? 'Processing...' : act.label}
            </button>

            {showReasonModal === act.action && (
              <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter reason for this action..."
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  rows={3}
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => handleAction(act.action, true)}
                    className="px-4 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => {
                      setShowReasonModal(null)
                      setReason('')
                    }}
                    className="px-4 py-1 bg-gray-300 text-gray-700 rounded text-sm hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
