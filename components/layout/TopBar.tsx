'use client'

import { useState } from 'react'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { useRouter } from 'next/navigation'
import NotificationDropdown from '@/components/notifications/NotificationDropdown'

interface TopBarProps {
  admin: {
    id: string
    email: string
    fullName: string
    role: string
  }
  environment?: string
}

export default function TopBar({ admin, environment = 'staging' }: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      // Global search - can search users, orders, transactions
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
    }
  }

  const envColor = environment === 'production' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'

  return (
    <div className="h-16 border-b bg-white flex items-center justify-between px-6">
      <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users, orders, transactions..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </form>

      <div className="flex items-center gap-4">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${envColor}`}>
          {environment.toUpperCase()}
        </span>

        <NotificationDropdown adminId={admin.id} />

        <div className="flex items-center gap-3 pl-4 border-l">
          <div className="text-right">
            <div className="text-sm font-medium text-gray-900">{admin.fullName}</div>
            <div className="text-xs text-gray-500">{admin.role.replace('_', ' ')}</div>
          </div>
          <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
            {admin.fullName.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </div>
  )
}
