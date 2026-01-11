'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Liquidation {
  id: string
  userId: string
  user: {
    email: string
    fullName: string | null
  }
  market: {
    symbol: string
  }
  positionSize: number
  liquidationPrice: number
  liquidatedAt: string
}

export default function LiquidationsLog() {
  const [liquidations, setLiquidations] = useState<Liquidation[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchLiquidations()
  }, [])

  async function fetchLiquidations() {
    setLoading(true)
    try {
      const response = await fetch('/api/risk/liquidations')
      if (response.ok) {
        const data = await response.json()
        setLiquidations(data.liquidations || [])
      }
    } catch (error) {
      console.error('Failed to fetch liquidations:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center text-gray-500">Loading liquidations...</div>
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-lg font-semibold">Liquidations Log</h2>
        <p className="text-sm text-gray-500">History of all liquidated positions</p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Market</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Position Size</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Liquidation Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Liquidated At</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {liquidations.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                  No liquidations found
                </td>
              </tr>
            ) : (
              liquidations.map((liquidation) => (
                <tr key={liquidation.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {liquidation.user.fullName || 'N/A'}
                    </div>
                    <div className="text-sm text-gray-500">{liquidation.user.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {liquidation.market.symbol}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {Number(liquidation.positionSize).toFixed(8)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${Number(liquidation.liquidationPrice).toFixed(8)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(liquidation.liquidatedAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => router.push(`/users?id=${liquidation.userId}`)}
                      className="text-blue-600 hover:text-blue-900 font-medium"
                    >
                      View User
                    </button>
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
