'use client'

import { useEffect, useState } from 'react'

interface Session {
  id: string
  ipAddress: string
  userAgent: string | null
  createdAt: string
  expiresAt: string
}

interface UserSessionsProps {
  userId: string
}

export default function UserSessions({ userId }: UserSessionsProps) {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchSessions() {
      try {
        const response = await fetch(`/api/users/${userId}/sessions`)
        if (response.ok) {
          const data = await response.json()
          setSessions(data.sessions || [])
        }
      } catch (error) {
        console.error('Failed to fetch sessions:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSessions()
  }, [userId])

  if (loading) {
    return (
      <div>
        <h3 className="text-sm font-medium text-gray-500 mb-3">Active Sessions</h3>
        <div className="text-sm text-gray-400">Loading...</div>
      </div>
    )
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500 mb-3">Active Sessions</h3>
      {sessions.length === 0 ? (
        <div className="text-sm text-gray-400">No active sessions</div>
      ) : (
        <div className="space-y-2">
          {sessions.map((session) => (
            <div key={session.id} className="bg-gray-50 rounded-lg p-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">IP:</span>
                <span className="font-mono">{session.ipAddress}</span>
              </div>
              {session.userAgent && (
                <div className="mt-1 text-xs text-gray-500 truncate">
                  {session.userAgent}
                </div>
              )}
              <div className="mt-1 text-xs text-gray-400">
                Created: {new Date(session.createdAt).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
