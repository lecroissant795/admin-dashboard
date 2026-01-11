'use client'

import { useState } from 'react'

export default function EmergencyControls() {
  const [loading, setLoading] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [showReasonModal, setShowReasonModal] = useState<string | null>(null)
  const [leverageValue, setLeverageValue] = useState('')

  const handleAction = async (action: string, requiresReason: boolean = false, data?: any) => {
    if (requiresReason && !reason.trim()) {
      alert('Reason is required for this action')
      return
    }

    setLoading(action)
    try {
      const response = await fetch(`/api/risk/emergency/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: reason || undefined, ...data }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        alert(errorData.error || 'Action failed')
        return
      }

      setShowReasonModal(null)
      setReason('')
      setLeverageValue('')
      alert('Action completed successfully')
    } catch (error) {
      alert('An error occurred')
    } finally {
      setLoading(null)
    }
  }

  const actions = [
    {
      label: 'Reduce Leverage',
      action: 'reduce-leverage',
      requiresReason: true,
      requiresValue: true,
      variant: 'warning',
      description: 'Reduce maximum leverage across all markets',
    },
    {
      label: 'Enable Trading-Only Mode',
      action: 'enable-trading-only',
      requiresReason: true,
      variant: 'danger',
      description: 'Disable deposits and withdrawals, allow trading only',
    },
    {
      label: 'Disable Trading-Only Mode',
      action: 'disable-trading-only',
      requiresReason: true,
      variant: 'success',
      description: 'Restore normal operations (deposits and withdrawals)',
    },
  ]

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-lg font-semibold">Emergency Controls</h2>
        <p className="text-sm text-gray-500">Critical system-wide risk management actions</p>
      </div>

      <div className="space-y-4">
        {actions.map((act) => (
          <div key={act.action} className="border rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-medium text-gray-900">{act.label}</h3>
                <p className="text-sm text-gray-500 mt-1">{act.description}</p>
              </div>
              <button
                onClick={() => {
                  if (act.requiresReason) {
                    setShowReasonModal(act.action)
                  } else {
                    handleAction(act.action, false)
                  }
                }}
                disabled={loading === act.action}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  act.variant === 'danger'
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : act.variant === 'warning'
                    ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                    : 'bg-green-600 text-white hover:bg-green-700'
                } disabled:opacity-50`}
              >
                {loading === act.action ? 'Processing...' : act.label}
              </button>
            </div>

            {showReasonModal === act.action && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                {act.requiresValue && (
                  <div className="mb-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      New Maximum Leverage
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={leverageValue}
                      onChange={(e) => setLeverageValue(e.target.value)}
                      placeholder="e.g., 5.0"
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                )}
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter reason for this emergency action..."
                  className="w-full px-3 py-2 border rounded-lg text-sm mb-3"
                  rows={3}
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (act.requiresValue && !leverageValue) {
                        alert('Leverage value is required')
                        return
                      }
                      handleAction(act.action, true, {
                        leverage: leverageValue ? parseFloat(leverageValue) : undefined,
                      })
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => {
                      setShowReasonModal(null)
                      setReason('')
                      setLeverageValue('')
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded text-sm hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800">
          <strong>Warning:</strong> Emergency controls affect all users and markets. Use with extreme caution.
          All actions are logged and require a reason.
        </p>
      </div>
    </div>
  )
}
