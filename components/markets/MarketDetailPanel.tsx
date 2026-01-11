'use client'

import { useEffect, useState } from 'react'
import ContextPanel from '@/components/layout/ContextPanel'
import MarketActions from './MarketActions'

interface MarketDetail {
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
  resumedAt: string | null
  createdAt: string
}

interface MarketDetailPanelProps {
  marketId: string
  onClose: () => void
  onUpdate: () => void
}

export default function MarketDetailPanel({ marketId, onClose, onUpdate }: MarketDetailPanelProps) {
  const [market, setMarket] = useState<MarketDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchMarket() {
      try {
        const response = await fetch(`/api/markets/${marketId}`)
        if (response.ok) {
          const data = await response.json()
          setMarket(data)
        }
      } catch (error) {
        console.error('Failed to fetch market:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMarket()
  }, [marketId])

  if (loading) {
    return (
      <ContextPanel isOpen={true} onClose={onClose} title="Market Details">
        <div className="text-center text-gray-500">Loading...</div>
      </ContextPanel>
    )
  }

  if (!market) {
    return (
      <ContextPanel isOpen={true} onClose={onClose} title="Market Details">
        <div className="text-center text-red-500">Market not found</div>
      </ContextPanel>
    )
  }

  return (
    <ContextPanel isOpen={true} onClose={onClose} title={`Market: ${market.symbol}`}>
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">Market Information</h3>
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Symbol:</span>
              <span className="font-medium">{market.symbol}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Base Asset:</span>
              <span className="font-medium">{market.baseAsset}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Quote Asset:</span>
              <span className="font-medium">{market.quoteAsset}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Status:</span>
              <span className="font-medium">{market.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Current Price:</span>
              <span className="font-medium">${Number(market.currentPrice).toFixed(8)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">24h Change:</span>
              <span className={`font-medium ${
                Number(market.priceChange24h) >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {Number(market.priceChange24h) >= 0 ? '+' : ''}
                {Number(market.priceChange24h).toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">24h Volume:</span>
              <span className="font-medium">${Number(market.volume24h).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Spread:</span>
              <span className="font-medium">{Number(market.spread).toFixed(4)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Volatility:</span>
              <span className="font-medium">{Number(market.volatility).toFixed(2)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Circuit Breaker:</span>
              <span className="font-medium">
                {market.circuitBreakerEnabled ? 'Enabled' : 'Disabled'}
                {market.circuitBreakerThreshold && ` (${Number(market.circuitBreakerThreshold).toFixed(2)}%)`}
              </span>
            </div>
            {market.haltedReason && (
              <div className="flex justify-between">
                <span className="text-gray-600">Halted Reason:</span>
                <span className="font-medium text-red-600">{market.haltedReason}</span>
              </div>
            )}
            {market.haltedAt && (
              <div className="flex justify-between">
                <span className="text-gray-600">Halted At:</span>
                <span className="font-medium">{new Date(market.haltedAt).toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>

        <MarketActions market={market} onUpdate={onUpdate} />
      </div>
    </ContextPanel>
  )
}
