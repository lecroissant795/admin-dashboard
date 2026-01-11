'use client'

import { useState } from 'react'
import KYCVerificationQueue from './KYCVerificationQueue'
import ComplianceCases from './ComplianceCases'

export default function ComplianceModule() {
  const [activeTab, setActiveTab] = useState<'kyc' | 'cases'>('kyc')

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">KYC / Compliance</h1>
        <p className="text-gray-600 mt-1">Document verification and compliance case management</p>
      </div>

      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b">
          <nav className="flex -mb-px">
            {[
              { id: 'kyc', label: 'KYC Verification Queue' },
              { id: 'cases', label: 'Compliance Cases' },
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
          {activeTab === 'kyc' && <KYCVerificationQueue />}
          {activeTab === 'cases' && <ComplianceCases />}
        </div>
      </div>
    </div>
  )
}
