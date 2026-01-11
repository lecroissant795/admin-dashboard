'use client'

import { useEffect, useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import MarketsTable from './MarketsTable'
import MarketDetailPanel from './MarketDetailPanel'
import CreateMarketModal from './CreateMarketModal'

interface Market {
  id: string
  symbol: string
  baseAsset: string
  quoteAsset: string
  status: string
  currentPrice: number
  priceChange24h: number
  volume24h: number
  spread: number
  volatility: number
  circuitBreakerEnabled: boolean
  circuitBreakerThreshold: number | null
  haltedReason: string | null
  haltedAt: string | null
}

export default function MarketsModule() {
  const [markets, setMarkets] = useState<Market[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMarket, setSelectedMarket] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    fetchMarkets()
    const interval = setInterval(fetchMarkets, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [statusFilter])

  async function fetchMarkets() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.append('status', statusFilter)

      const response = await fetch(`/api/markets?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setMarkets(data.markets || [])
      }
    } catch (error) {
      console.error('Failed to fetch markets:', error)
    } finally {
      setLoading(false)
    }
  }

  async function updateMarketData() {
    setUpdating(true)
    try {
      const response = await fetch('/api/markets/update', {
        method: 'POST',
      })
      if (response.ok) {
        const data = await response.json()
        alert(`Market data updated: ${data.success} succeeded, ${data.failed} failed`)
        fetchMarkets() // Refresh the list
      } else {
        alert('Failed to update market data')
      }
    } catch (error) {
      console.error('Failed to update market data:', error)
      alert('Failed to update market data')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Trading & Markets</h1>
        <p className="text-gray-600 mt-1">Manage markets, halt trading, and configure circuit breakers</p>
      </div>

      <div className="bg-white rounded-lg shadow mb-6 p-4">
        <div className="flex gap-4 items-center justify-between">
          <div className="flex gap-4 items-center">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Markets</option>
              <option value="ACTIVE">Active</option>
              <option value="HALTED">Halted</option>
              <option value="CLOSED">Closed</option>
            </select>
            <button
              onClick={fetchMarkets}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Refresh
            </button>
            <button
              onClick={updateMarketData}
              disabled={updating}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {updating ? 'Updating...' : 'Update Market Data'}
            </button>
          </div>
          <button
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <PlusIcon className="h-5 w-5" />
            Create Market
          </button>
        </div>
      </div>

      <MarketsTable
        markets={markets}
        loading={loading}
        onMarketSelect={setSelectedMarket}
        onUpdate={fetchMarkets}
      />

      {selectedMarket && (
        <MarketDetailPanel
          marketId={selectedMarket}
          onClose={() => setSelectedMarket(null)}
          onUpdate={fetchMarkets}
        />
      )}

      <CreateMarketModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreateComplete={() => {
          setCreateModalOpen(false)
          fetchMarkets()
        }}
      />
    </div>
  )
}
