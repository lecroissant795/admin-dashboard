'use client'

import { useState } from 'react'

interface Market {
  id: string
  status: string
  circuitBreakerEnabled: boolean
}

interface MarketActionsProps {
  market: Market
  onUpdate: () => void
}

export default function MarketActions({ market, onUpdate }: MarketActionsProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [showReasonModal, setShowReasonModal] = useState<string | null>(null)
  const [circuitBreakerThreshold, setCircuitBreakerThreshold] = useState('')

  const handleAction = async (action: string, requiresReason: boolean = false, data?: any) => {
    if (requiresReason && !reason.trim()) {
      alert('Reason is required for this action')
      return
    }

    setLoading(action)
    try {
      const response = await fetch(`/api/markets/${market.id}/${action}`, {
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
      setCircuitBreakerThreshold('')
      onUpdate()
    } catch (error) {
      alert('An error occurred')
    } finally {
      setLoading(null)
    }
  }

  const actions = [
    {
      label: market.status === 'HALTED' ? 'Resume Trading' : 'Halt Trading',
      action: market.status === 'HALTED' ? 'resume' : 'halt',
      requiresReason: true,
      variant: market.status === 'HALTED' ? 'success' : 'danger',
    },
    {
      label: market.circuitBreakerEnabled ? 'Disable Circuit Breaker' : 'Enable Circuit Breaker',
      action: market.circuitBreakerEnabled ? 'disable-circuit-breaker' : 'enable-circuit-breaker',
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
                {act.action === 'enable-circuit-breaker' && (
                  <div className="mb-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Circuit Breaker Threshold (%)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={circuitBreakerThreshold}
                      onChange={(e) => setCircuitBreakerThreshold(e.target.value)}
                      placeholder="e.g., 10.0"
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                )}
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter reason for this action..."
                  className="w-full px-3 py-2 border rounded-lg text-sm mb-2"
                  rows={3}
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (act.action === 'enable-circuit-breaker' && !circuitBreakerThreshold) {
                        alert('Circuit breaker threshold is required')
                        return
                      }
                      handleAction(act.action, true, {
                        circuitBreakerThreshold: circuitBreakerThreshold ? parseFloat(circuitBreakerThreshold) : undefined,
                      })
                    }}
                    className="px-4 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => {
                      setShowReasonModal(null)
                      setReason('')
                      setCircuitBreakerThreshold('')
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
