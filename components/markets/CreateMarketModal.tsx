'use client'

import { useState } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'

interface CreateMarketModalProps {
  isOpen: boolean
  onClose: () => void
  onCreateComplete: () => void
}

export default function CreateMarketModal({
  isOpen,
  onClose,
  onCreateComplete,
}: CreateMarketModalProps) {
  const [symbol, setSymbol] = useState('')
  const [baseAsset, setBaseAsset] = useState('')
  const [quoteAsset, setQuoteAsset] = useState('USD')
  const [currentPrice, setCurrentPrice] = useState('')
  const [spread, setSpread] = useState('0.01')
  const [volatility, setVolatility] = useState('0.05')
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    if (!symbol || !baseAsset || !quoteAsset) {
      alert('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/markets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: symbol.toUpperCase(),
          baseAsset: baseAsset.toUpperCase(),
          quoteAsset: quoteAsset.toUpperCase(),
          currentPrice: currentPrice ? parseFloat(currentPrice) : undefined,
          spread: spread ? parseFloat(spread) : undefined,
          volatility: volatility ? parseFloat(volatility) : undefined,
        }),
      })

      if (response.ok) {
        onCreateComplete()
        // Reset form
        setSymbol('')
        setBaseAsset('')
        setQuoteAsset('USD')
        setCurrentPrice('')
        setSpread('0.01')
        setVolatility('0.05')
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to create market')
      }
    } catch (error) {
      console.error('Failed to create market:', error)
      alert('Failed to create market')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Create New Market</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Symbol <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              placeholder="BTC/USD"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">Format: BASE/QUOTE (e.g., BTC/USD)</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Base Asset <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={baseAsset}
                onChange={(e) => setBaseAsset(e.target.value)}
                placeholder="BTC"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quote Asset <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={quoteAsset}
                onChange={(e) => setQuoteAsset(e.target.value)}
                placeholder="USD"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Initial Price (Optional)
            </label>
            <input
              type="number"
              step="0.00000001"
              value={currentPrice}
              onChange={(e) => setCurrentPrice(e.target.value)}
              placeholder="45000"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Spread (Optional)
              </label>
              <input
                type="number"
                step="0.0001"
                value={spread}
                onChange={(e) => setSpread(e.target.value)}
                placeholder="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Volatility (Optional)
              </label>
              <input
                type="number"
                step="0.01"
                value={volatility}
                onChange={(e) => setVolatility(e.target.value)}
                placeholder="0.05"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !symbol || !baseAsset || !quoteAsset}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Market'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
