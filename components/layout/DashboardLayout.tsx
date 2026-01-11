'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import TopBar from './TopBar'
import Sidebar from './Sidebar'
import ContextPanel from './ContextPanel'

interface Admin {
  id: string
  email: string
  fullName: string
  role: string
}

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [loading, setLoading] = useState(true)
  const [contextPanelOpen, setContextPanelOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function fetchAdmin() {
      try {
        const response = await fetch('/api/auth/me')
        if (!response.ok) {
          router.push('/login')
          return
        }
        const data = await response.json()
        setAdmin(data)
      } catch (error) {
        console.error('Failed to fetch admin:', error)
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }

    fetchAdmin()
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  if (!admin) {
    return null
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar 
          admin={admin} 
          environment={process.env.NEXT_PUBLIC_APP_ENV || 'staging'}
        />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
      <ContextPanel
        isOpen={contextPanelOpen}
        onClose={() => setContextPanelOpen(false)}
        title="Details"
      >
        {/* Context panel content will be populated dynamically */}
      </ContextPanel>
    </div>
  )
}
