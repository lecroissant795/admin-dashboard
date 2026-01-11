'use client'

import { useState, useEffect } from 'react'
import AdminsList from './AdminsList'
import SystemSettings from './SystemSettings'

export default function AdminSettingsModule() {
  const [activeTab, setActiveTab] = useState<'admins' | 'settings'>('admins')

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Settings</h1>
        <p className="text-gray-600 mt-1">Manage admin users and system configuration</p>
      </div>

      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b">
          <nav className="flex -mb-px">
            {[
              { id: 'admins', label: 'Admin Users' },
              { id: 'settings', label: 'System Settings' },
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
          {activeTab === 'admins' && <AdminsList />}
          {activeTab === 'settings' && <SystemSettings />}
        </div>
      </div>
    </div>
  )
}
