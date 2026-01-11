'use client'

import { useEffect, useState } from 'react'

interface Balance {
  asset: {
    symbol: string
    name: string
  }
  available: number
  locked: number
}

interface UserBalancesProps {
  userId: string
}

export default function UserBalances({ userId }: UserBalancesProps) {
  const [balances, setBalances] = useState<Balance[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchBalances() {
      try {
        const response = await fetch(`/api/users/${userId}/balances`)
        if (response.ok) {
          const data = await response.json()
          setBalances(data.balances || [])
        }
      } catch (error) {
        console.error('Failed to fetch balances:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchBalances()
  }, [userId])

  if (loading) {
    return (
      <div>
        <h3 className="text-sm font-medium text-gray-500 mb-3">Balances</h3>
        <div className="text-sm text-gray-400">Loading...</div>
      </div>
    )
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500 mb-3">Balances</h3>
      {balances.length === 0 ? (
        <div className="text-sm text-gray-400">No balances</div>
      ) : (
        <div className="space-y-2">
          {balances.map((balance) => (
            <div key={balance.asset.symbol} className="bg-gray-50 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">{balance.asset.symbol}</div>
                  <div className="text-xs text-gray-500">{balance.asset.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{Number(balance.available).toFixed(8)}</div>
                  {Number(balance.locked) > 0 && (
                    <div className="text-xs text-gray-500">Locked: {Number(balance.locked).toFixed(8)}</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
