'use client'

import { useState, useEffect } from 'react'
import WithdrawalQueue from './WithdrawalQueue'
import DepositQueue from './DepositQueue'
import AssetManagement from './AssetManagement'

export default function WalletsModule() {
  const [activeTab, setActiveTab] = useState<'withdrawals' | 'deposits' | 'assets'>('withdrawals')

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Wallets & Transactions</h1>
        <p className="text-gray-600 mt-1">Manage deposits, withdrawals, and asset configurations</p>
      </div>

      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b">
          <nav className="flex -mb-px">
            {[
              { id: 'withdrawals', label: 'Withdrawal Queue' },
              { id: 'deposits', label: 'Deposit Queue' },
              { id: 'assets', label: 'Asset Management' },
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
          {activeTab === 'withdrawals' && <WithdrawalQueue />}
          {activeTab === 'deposits' && <DepositQueue />}
          {activeTab === 'assets' && <AssetManagement />}
        </div>
      </div>
    </div>
  )
}
