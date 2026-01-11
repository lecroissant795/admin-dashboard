'use client'

import { useEffect, useState } from 'react'

interface Deposit {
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
  txHash: string | null
  status: string
  confirmations: number
  requiredConfirmations: number
  createdAt: string
}

export default function DepositQueue() {
  const [deposits, setDeposits] = useState<Deposit[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('PENDING')

  useEffect(() => {
    fetchDeposits()
    const interval = setInterval(fetchDeposits, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [statusFilter])

  async function fetchDeposits() {
    setLoading(true)
    try {
      const params = new URLSearchParams({ status: statusFilter })
      const response = await fetch(`/api/wallets/deposits?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setDeposits(data.deposits || [])
      }
    } catch (error) {
      console.error('Failed to fetch deposits:', error)
    } finally {
      setLoading(false)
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
          <option value="FAILED">Failed</option>
        </select>
      </div>

      <div className="space-y-4">
        {deposits.length === 0 ? (
          <div className="text-center text-gray-500 py-8">No deposits found</div>
        ) : (
          deposits.map((deposit) => (
            <div key={deposit.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="font-medium">{deposit.user.fullName || deposit.user.email}</div>
                  <div className="text-sm text-gray-500">{deposit.asset.symbol}</div>
                </div>
                <span className={`px-2 py-1 text-xs font-semibold rounded ${
                  deposit.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                  deposit.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                  deposit.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {deposit.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Amount:</span>
                  <span className="ml-2 font-medium">{Number(deposit.amount).toFixed(8)}</span>
                </div>
                <div>
                  <span className="text-gray-500">Confirmations:</span>
                  <span className="ml-2 font-medium">
                    {deposit.confirmations} / {deposit.requiredConfirmations}
                  </span>
                </div>
                {deposit.txHash && (
                  <div className="col-span-2">
                    <span className="text-gray-500">TX Hash:</span>
                    <span className="ml-2 font-mono text-xs">{deposit.txHash}</span>
                  </div>
                )}
                <div>
                  <span className="text-gray-500">Created:</span>
                  <span className="ml-2">{new Date(deposit.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
