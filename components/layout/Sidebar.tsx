'use client'

import { usePathname, useRouter } from 'next/navigation'
import {
  HomeIcon,
  UsersIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  ShoppingCartIcon,
  WalletIcon,
  ExclamationTriangleIcon,
  ChatBubbleLeftRightIcon,
  DocumentChartBarIcon,
  Cog6ToothIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline'

interface NavItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

const navigation: NavItem[] = [
  { name: 'Overview', href: '/', icon: HomeIcon },
  { name: 'Users', href: '/users', icon: UsersIcon },
  { name: 'KYC / Compliance', href: '/compliance', icon: ShieldCheckIcon },
  { name: 'Trading / Markets', href: '/markets', icon: ChartBarIcon },
  { name: 'Orders & Trades', href: '/orders', icon: ShoppingCartIcon },
  { name: 'Wallets & Transactions', href: '/wallets', icon: WalletIcon },
  { name: 'Risk', href: '/risk', icon: ExclamationTriangleIcon },
  { name: 'Support', href: '/support', icon: ChatBubbleLeftRightIcon },
  { name: 'Reports & Analytics', href: '/reports', icon: DocumentChartBarIcon },
  { name: 'Admin Settings', href: '/admin', icon: Cog6ToothIcon },
  { name: 'Audit Log', href: '/audit', icon: ClipboardDocumentListIcon },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  return (
    <div className="w-64 bg-gray-900 text-white min-h-screen">
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-xl font-bold">Trading Admin</h1>
        <p className="text-sm text-gray-400 mt-1">Platform Dashboard</p>
      </div>

      <nav className="mt-6">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <button
              key={item.name}
              onClick={() => router.push(item.href)}
              className={`w-full flex items-center gap-3 px-6 py-3 text-left transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white border-r-2 border-blue-400'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-sm font-medium">{item.name}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
