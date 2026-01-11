'use client'

import { useEffect, useState } from 'react'

interface Asset {
  id: string
  symbol: string
  name: string
  status: string
  minWithdrawal: number
  maxWithdrawal: number | null
  withdrawalFee: number
  pausedReason: string | null
  pausedAt: string | null
}

export default function AssetManagement() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAssets()
  }, [])

  async function fetchAssets() {
    setLoading(true)
    try {
      const response = await fetch('/api/wallets/assets')
      if (response.ok) {
        const data = await response.json()
        setAssets(data.assets || [])
      }
    } catch (error) {
      console.error('Failed to fetch assets:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePauseWithdrawals = async (assetId: string, reason: string) => {
    if (!reason.trim()) {
      alert('Reason is required')
      return
    }

    try {
      const response = await fetch(`/api/wallets/assets/${assetId}/pause-withdrawals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      })

      if (response.ok) {
        fetchAssets()
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to pause withdrawals')
      }
    } catch (error) {
      alert('An error occurred')
    }
  }

  const handleResumeWithdrawals = async (assetId: string, reason: string) => {
    if (!reason.trim()) {
      alert('Reason is required')
      return
    }

    try {
      const response = await fetch(`/api/wallets/assets/${assetId}/resume-withdrawals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      })

      if (response.ok) {
        fetchAssets()
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to resume withdrawals')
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
      <div className="space-y-4">
        {assets.map((asset) => (
          <div key={asset.id} className="border rounded-lg p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="font-medium text-lg">{asset.symbol}</div>
                <div className="text-sm text-gray-500">{asset.name}</div>
              </div>
              <span className={`px-2 py-1 text-xs font-semibold rounded ${
                asset.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                asset.status === 'WITHDRAWAL_PAUSED' ? 'bg-red-100 text-red-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {asset.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
              <div>
                <span className="text-gray-500">Min Withdrawal:</span>
                <span className="ml-2 font-medium">{Number(asset.minWithdrawal).toFixed(8)}</span>
              </div>
              <div>
                <span className="text-gray-500">Max Withdrawal:</span>
                <span className="ml-2 font-medium">
                  {asset.maxWithdrawal ? Number(asset.maxWithdrawal).toFixed(8) : 'Unlimited'}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Withdrawal Fee:</span>
                <span className="ml-2 font-medium">{Number(asset.withdrawalFee).toFixed(8)}</span>
              </div>
            </div>

            {asset.status === 'WITHDRAWAL_PAUSED' && asset.pausedReason && (
              <div className="mb-3 p-2 bg-red-50 rounded text-sm">
                <span className="font-medium">Paused Reason:</span> {asset.pausedReason}
                {asset.pausedAt && (
                  <div className="text-xs text-gray-500 mt-1">
                    Paused at: {new Date(asset.pausedAt).toLocaleString()}
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2">
              {asset.status === 'ACTIVE' ? (
                <PauseResumeButton
                  label="Pause Withdrawals"
                  onSubmit={(reason) => handlePauseWithdrawals(asset.id, reason)}
                />
              ) : (
                <PauseResumeButton
                  label="Resume Withdrawals"
                  onSubmit={(reason) => handleResumeWithdrawals(asset.id, reason)}
                  variant="success"
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function PauseResumeButton({
  label,
  onSubmit,
  variant = 'danger',
}: {
  label: string
  onSubmit: (reason: string) => void
  variant?: 'danger' | 'success'
}) {
  const [showReason, setShowReason] = useState(false)
  const [reason, setReason] = useState('')

  if (!showReason) {
    return (
      <button
        onClick={() => setShowReason(true)}
        className={`px-4 py-2 rounded text-sm font-medium ${
          variant === 'success'
            ? 'bg-green-600 text-white hover:bg-green-700'
            : 'bg-red-600 text-white hover:bg-red-700'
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
        placeholder="Reason (required)"
        className="w-full px-3 py-2 border rounded text-sm mb-2"
        rows={2}
      />
      <div className="flex gap-2">
        <button
          onClick={() => {
            if (!reason.trim()) {
              alert('Reason is required')
              return
            }
            onSubmit(reason)
            setShowReason(false)
            setReason('')
          }}
          className={`px-4 py-1 rounded text-sm font-medium ${
            variant === 'success'
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-red-600 text-white hover:bg-red-700'
          }`}
        >
          Confirm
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
