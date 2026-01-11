'use client'

import { useEffect, useState } from 'react'
import {
  UsersIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface KPIData {
  activeUsers: number
  tradesPerMinute: number
  volume24h: number
  revenue24h: number
  pendingWithdrawals: number
  kycBacklog: number
  priceFeedLatency: number
  errorRate: number
}

interface ChartData {
  volumeData: Array<{ time: string; value: number }>
  revenueData: Array<{ time: string; value: number }>
  tradeCountData: Array<{ time: string; value: number }>
  userStatusData: Array<{ name: string; value: number }>
  kycStatusData: Array<{ name: string; value: number }>
  withdrawalStatusData: Array<{ name: string; value: number }>
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

export default function OverviewDashboard() {
  const [kpis, setKpis] = useState<KPIData | null>(null)
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'24' | '48' | '168'>('24')

  useEffect(() => {
    async function fetchKPIs() {
      try {
        const response = await fetch('/api/overview/kpis')
        if (response.ok) {
          const data = await response.json()
          setKpis(data)
        }
      } catch (error) {
        console.error('Failed to fetch KPIs:', error)
      }
    }

    async function fetchChartData() {
      try {
        const response = await fetch(`/api/overview/charts?hours=${timeRange === '24' ? 24 : timeRange === '48' ? 48 : 168}`)
        if (response.ok) {
          const data = await response.json()
          setChartData(data)
        }
      } catch (error) {
        console.error('Failed to fetch chart data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchKPIs()
    fetchChartData()
    const interval = setInterval(() => {
      fetchKPIs()
      fetchChartData()
    }, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [timeRange])

  if (loading) {
    return <div className="p-6">Loading...</div>
  }

  const kpiCards = [
    {
      title: 'Active Users',
      value: kpis?.activeUsers.toLocaleString() || '0',
      icon: UsersIcon,
      color: 'bg-blue-500',
    },
    {
      title: 'Trades/Min',
      value: kpis?.tradesPerMinute.toFixed(1) || '0',
      icon: ChartBarIcon,
      color: 'bg-green-500',
    },
    {
      title: '24h Volume',
      value: `$${kpis?.volume24h.toLocaleString() || '0'}`,
      icon: ChartBarIcon,
      color: 'bg-purple-500',
    },
    {
      title: '24h Revenue',
      value: `$${kpis?.revenue24h.toLocaleString() || '0'}`,
      icon: CurrencyDollarIcon,
      color: 'bg-yellow-500',
    },
    {
      title: 'Pending Withdrawals',
      value: kpis?.pendingWithdrawals.toString() || '0',
      icon: ExclamationTriangleIcon,
      color: 'bg-orange-500',
    },
    {
      title: 'KYC Backlog',
      value: kpis?.kycBacklog.toString() || '0',
      icon: ExclamationTriangleIcon,
      color: 'bg-red-500',
    },
  ]

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mission Control</h1>
        <p className="text-gray-600 mt-1">Real-time platform overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {kpiCards.map((kpi) => (
          <div key={kpi.title} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{kpi.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{kpi.value}</p>
              </div>
              <div className={`${kpi.color} p-3 rounded-lg`}>
                <kpi.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Trading Activity</h2>
          <div className="flex gap-2">
            {[
              { value: '24', label: '24h' },
              { value: '48', label: '48h' },
              { value: '168', label: '7d' },
            ].map((range) => (
              <button
                key={range.value}
                onClick={() => setTimeRange(range.value as any)}
                className={`px-3 py-1 text-sm font-medium rounded-lg ${
                  timeRange === range.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Volume Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-700 mb-4">Trading Volume</h3>
            {chartData && chartData.volumeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={chartData.volumeData}>
                  <defs>
                    <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="time"
                    stroke="#6b7280"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#6b7280"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Volume']}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#colorVolume)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-gray-500">
                No data available
              </div>
            )}
          </div>

          {/* Revenue Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-700 mb-4">Revenue (Fees)</h3>
            {chartData && chartData.revenueData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData.revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="time"
                    stroke="#6b7280"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#6b7280"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ fill: '#10b981', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-gray-500">
                No data available
              </div>
            )}
          </div>
        </div>

        {/* Trade Count Chart */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-4">Trade Count</h3>
          {chartData && chartData.tradeCountData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData.tradeCountData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="time"
                  stroke="#6b7280"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#6b7280"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => [value, 'Trades']}
                />
                <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Distribution Charts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* User Status Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-700 mb-4">User Status</h3>
            {chartData && chartData.userStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={chartData.userStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={70}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.userStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-gray-500 text-sm">
                No data
              </div>
            )}
          </div>

          {/* KYC Status Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-700 mb-4">KYC Status</h3>
            {chartData && chartData.kycStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={chartData.kycStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={70}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.kycStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-gray-500 text-sm">
                No data
              </div>
            )}
          </div>

          {/* Withdrawal Status Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-700 mb-4">Withdrawal Status</h3>
            {chartData && chartData.withdrawalStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={chartData.withdrawalStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={70}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.withdrawalStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-gray-500 text-sm">
                No data
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">System Health</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Price Feed Latency</span>
                <span className={`font-medium ${
                  (kpis?.priceFeedLatency || 0) > 1000 ? 'text-red-600' : 'text-green-600'
                }`}>
                  {kpis?.priceFeedLatency || 0}ms
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    (kpis?.priceFeedLatency || 0) > 1000 ? 'bg-red-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min((kpis?.priceFeedLatency || 0) / 10, 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Error Rate</span>
                <span className={`font-medium ${
                  (kpis?.errorRate || 0) > 1 ? 'text-red-600' : 'text-green-600'
                }`}>
                  {(kpis?.errorRate || 0).toFixed(2)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    (kpis?.errorRate || 0) > 1 ? 'bg-red-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min((kpis?.errorRate || 0) * 50, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <button className="w-full text-left px-4 py-2 border rounded-lg hover:bg-gray-50">
              Pause Trading (Market)
            </button>
            <button className="w-full text-left px-4 py-2 border rounded-lg hover:bg-gray-50">
              Pause Withdrawals (Asset)
            </button>
            <button className="w-full text-left px-4 py-2 border rounded-lg hover:bg-gray-50">
              Broadcast Message
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
