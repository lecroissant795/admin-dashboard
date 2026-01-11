'use client'

import { useEffect, useState } from 'react'

interface AssetExposure {
  asset: {
    symbol: string
    name: string
  }
  totalBalance: number
  totalLocked: number
  userCount: number
}

export default function ExposureByAsset() {
  const [exposure, setExposure] = useState<AssetExposure[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchExposure()
  }, [])

  async function fetchExposure() {
    setLoading(true)
    try {
      const response = await fetch('/api/risk/exposure')
      if (response.ok) {
        const data = await response.json()
        setExposure(data.exposure || [])
      }
    } catch (error) {
      console.error('Failed to fetch exposure:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center text-gray-500">Loading exposure data...</div>
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-lg font-semibold">Total Exposure by Asset</h2>
        <p className="text-sm text-gray-500">Aggregated balances across all users</p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asset</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Available</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Locked</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Balance</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User Count</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {exposure.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                  No exposure data
                </td>
              </tr>
            ) : (
              exposure.map((item) => {
                const total = Number(item.totalBalance) + Number(item.totalLocked)
                return (
                  <tr key={item.asset.symbol} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{item.asset.symbol}</div>
                      <div className="text-sm text-gray-500">{item.asset.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {Number(item.totalBalance).toFixed(8)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {Number(item.totalLocked).toFixed(8)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      {total.toFixed(8)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.userCount}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
