'use client'

import { useState, useEffect } from 'react'
import RevenueReports from './RevenueReports'
import KYCFunnel from './KYCFunnel'
import TransactionPerformance from './TransactionPerformance'

export default function ReportsModule() {
  const [activeTab, setActiveTab] = useState<'revenue' | 'kyc' | 'transactions'>('revenue')

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-600 mt-1">Revenue reports, KYC analytics, and transaction performance</p>
      </div>

      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b">
          <nav className="flex -mb-px">
            {[
              { id: 'revenue', label: 'Revenue Reports' },
              { id: 'kyc', label: 'KYC Funnel' },
              { id: 'transactions', label: 'Transaction Performance' },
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
          {activeTab === 'revenue' && <RevenueReports />}
          {activeTab === 'kyc' && <KYCFunnel />}
          {activeTab === 'transactions' && <TransactionPerformance />}
        </div>
      </div>
    </div>
  )
}
