'use client'

import { useEffect, useState } from 'react'

interface Withdrawal {
  id: string
  userId: string
  user: {
    email: string
    fullName: string | null
  }
  asset: {
    symbol: string
    name: string
  }
  amount: number
  fee: number
  totalAmount: number
  address: string
  status: string
  requiresApproval: boolean
  approvals: Array<{
    admin: {
      email: string
      fullName: string
    }
    approved: boolean
    createdAt: string
  }>
  createdAt: string
}

export default function WithdrawalQueue() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('PENDING')

  useEffect(() => {
    fetchWithdrawals()
  }, [statusFilter])

  async function fetchWithdrawals() {
    setLoading(true)
    try {
      const params = new URLSearchParams({ status: statusFilter })
      const response = await fetch(`/api/wallets/withdrawals?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setWithdrawals(data.withdrawals || [])
      }
    } catch (error) {
      console.error('Failed to fetch withdrawals:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (withdrawalId: string, reason: string) => {
    try {
      const response = await fetch(`/api/wallets/withdrawals/${withdrawalId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      })

      if (response.ok) {
        fetchWithdrawals()
      } else {
        const data = await response.json()
        alert(data.error || 'Approval failed')
      }
    } catch (error) {
      alert('An error occurred')
    }
  }

  const handleReject = async (withdrawalId: string, reason: string) => {
    if (!reason.trim()) {
      alert('Reason is required')
      return
    }

    try {
      const response = await fetch(`/api/wallets/withdrawals/${withdrawalId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      })

      if (response.ok) {
        fetchWithdrawals()
      } else {
        const data = await response.json()
        alert(data.error || 'Rejection failed')
      }
    } catch (error) {
      alert('An error occurred')
    }
  }

  if (loading) {
    return <div className="text-center text-gray-500">Loading...</div>
  }

  return (
    <div>
      <div className="mb-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border rounded-lg"
        >
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">Processing</option>
          <option value="COMPLETED">Completed</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div className="space-y-4">
        {withdrawals.length === 0 ? (
          <div className="text-center text-gray-500 py-8">No withdrawals found</div>
        ) : (
          withdrawals.map((withdrawal) => (
            <div key={withdrawal.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="font-medium">{withdrawal.user.fullName || withdrawal.user.email}</div>
                  <div className="text-sm text-gray-500">{withdrawal.asset.symbol}</div>
                </div>
                <span className={`px-2 py-1 text-xs font-semibold rounded ${
                  withdrawal.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                  withdrawal.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                  withdrawal.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {withdrawal.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                <div>
                  <span className="text-gray-500">Amount:</span>
                  <span className="ml-2 font-medium">{Number(withdrawal.amount).toFixed(8)}</span>
                </div>
                <div>
                  <span className="text-gray-500">Fee:</span>
                  <span className="ml-2 font-medium">{Number(withdrawal.fee).toFixed(8)}</span>
                </div>
                <div>
                  <span className="text-gray-500">Total:</span>
                  <span className="ml-2 font-medium">{Number(withdrawal.totalAmount).toFixed(8)}</span>
                </div>
                <div>
                  <span className="text-gray-500">Address:</span>
                  <span className="ml-2 font-mono text-xs">{withdrawal.address}</span>
                </div>
              </div>

              {withdrawal.approvals.length > 0 && (
                <div className="mb-3 text-sm">
                  <span className="text-gray-500">Approvals:</span>
                  <div className="mt-1 space-y-1">
                    {withdrawal.approvals.map((approval, idx) => (
                      <div key={idx} className="text-xs">
                        {approval.admin.fullName || approval.admin.email} - {approval.approved ? 'Approved' : 'Rejected'} at {new Date(approval.createdAt).toLocaleString()}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {withdrawal.status === 'PENDING' && (
                <div className="flex gap-2">
                  <WithdrawalActionButton
                    label="Approve"
                    onSubmit={(reason) => handleApprove(withdrawal.id, reason)}
                    requiresReason={withdrawal.requiresApproval}
                  />
                  <WithdrawalActionButton
                    label="Reject"
                    onSubmit={(reason) => handleReject(withdrawal.id, reason)}
                    requiresReason={true}
                    variant="danger"
                  />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function WithdrawalActionButton({
  label,
  onSubmit,
  requiresReason,
  variant = 'primary',
}: {
  label: string
  onSubmit: (reason: string) => void
  requiresReason: boolean
  variant?: 'primary' | 'danger'
}) {
  const [showReason, setShowReason] = useState(false)
  const [reason, setReason] = useState('')

  if (!showReason) {
    return (
      <button
        onClick={() => setShowReason(true)}
        className={`px-4 py-2 rounded text-sm font-medium ${
          variant === 'danger'
            ? 'bg-red-600 text-white hover:bg-red-700'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {label}
      </button>
    )
  }

  return (
    <div className="flex-1">
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder={requiresReason ? "Reason (required)" : "Reason (optional)"}
        className="w-full px-3 py-2 border rounded text-sm mb-2"
        rows={2}
      />
      <div className="flex gap-2">
        <button
          onClick={() => {
            if (requiresReason && !reason.trim()) {
              alert('Reason is required')
              return
            }
            onSubmit(reason)
            setShowReason(false)
            setReason('')
          }}
          className={`px-4 py-1 rounded text-sm font-medium ${
            variant === 'danger'
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          Confirm {label}
        </button>
        <button
          onClick={() => {
            setShowReason(false)
            setReason('')
          }}
          className="px-4 py-1 rounded text-sm font-medium bg-gray-300 text-gray-700 hover:bg-gray-400"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
