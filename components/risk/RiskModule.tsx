'use client'

import { useState, useEffect } from 'react'
import ExposureByAsset from './ExposureByAsset'
import HighRiskAccounts from './HighRiskAccounts'
import RiskFlags from './RiskFlags'
import LiquidationsLog from './LiquidationsLog'
import EmergencyControls from './EmergencyControls'

export default function RiskModule() {
  const [activeTab, setActiveTab] = useState<'exposure' | 'accounts' | 'flags' | 'liquidations' | 'controls'>('exposure')

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Risk Management</h1>
        <p className="text-gray-600 mt-1">Monitor exposure, high-risk accounts, fraud signals, and emergency controls</p>
      </div>

      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b">
          <nav className="flex -mb-px">
            {[
              { id: 'exposure', label: 'Exposure by Asset' },
              { id: 'accounts', label: 'High-Risk Accounts' },
              { id: 'flags', label: 'Risk Flags' },
              { id: 'liquidations', label: 'Liquidations' },
              { id: 'controls', label: 'Emergency Controls' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'exposure' && <ExposureByAsset />}
          {activeTab === 'accounts' && <HighRiskAccounts />}
          {activeTab === 'flags' && <RiskFlags />}
          {activeTab === 'liquidations' && <LiquidationsLog />}
          {activeTab === 'controls' && <EmergencyControls />}
        </div>
      </div>
    </div>
  )
}
