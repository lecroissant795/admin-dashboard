'use client'

import { useEffect, useState } from 'react'
import ContextPanel from '@/components/layout/ContextPanel'
import UserActions from './UserActions'
import UserBalances from './UserBalances'
import UserSessions from './UserSessions'
import UserNotes from './UserNotes'

interface UserDetail {
  id: string
  email: string
  fullName: string | null
  status: string
  kycStatus: string
  riskLevel: string
  isWithdrawalFrozen: boolean
  createdAt: string
  updatedAt: string
}

interface UserDetailPanelProps {
  userId: string
  onClose: () => void
  onUpdate: () => void
}

export default function UserDetailPanel({ userId, onClose, onUpdate }: UserDetailPanelProps) {
  const [user, setUser] = useState<UserDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch(`/api/users/${userId}`)
        if (response.ok) {
          const data = await response.json()
          setUser(data)
        }
      } catch (error) {
        console.error('Failed to fetch user:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [userId])

  if (loading) {
    return (
      <ContextPanel isOpen={true} onClose={onClose} title="User Details">
        <div className="text-center text-gray-500">Loading...</div>
      </ContextPanel>
    )
  }

  if (!user) {
    return (
      <ContextPanel isOpen={true} onClose={onClose} title="User Details">
        <div className="text-center text-red-500">User not found</div>
      </ContextPanel>
    )
  }

  return (
    <ContextPanel isOpen={true} onClose={onClose} title={`User: ${user.email}`}>
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">Account Information</h3>
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Full Name:</span>
              <span className="font-medium">{user.fullName || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Email:</span>
              <span className="font-medium">{user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Status:</span>
              <span className="font-medium">{user.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">KYC Status:</span>
              <span className="font-medium">{user.kycStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Risk Level:</span>
              <span className="font-medium">{user.riskLevel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Withdrawal Frozen:</span>
              <span className="font-medium">{user.isWithdrawalFrozen ? 'Yes' : 'No'}</span>
            </div>
          </div>
        </div>

        <UserActions user={user} onUpdate={onUpdate} />

        <UserBalances userId={userId} />

        <UserSessions userId={userId} />

        <UserNotes userId={userId} />
      </div>
    </ContextPanel>
  )
}
