'use client'

import { useState, useEffect } from 'react'
import {
  MagnifyingGlassIcon,
  PlusIcon,
  UserIcon,
  ClockIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline'
import { formatDistanceToNow } from 'date-fns'
import CaseDetailModal from './CaseDetailModal'
import CreateCaseModal from './CreateCaseModal'

interface ComplianceCase {
  id: string
  userId: string
  caseType: string
  status: string
  priority: string
  description: string
  assignedToId: string | null
  createdById: string
  resolvedAt: string | null
  resolution: string | null
  createdAt: string
  user: {
    id: string
    email: string
    fullName: string | null
  }
  createdBy: {
    id: string
    fullName: string
  }
  assignedTo: {
    id: string
    fullName: string
  } | null
}

export default function ComplianceCases() {
  const [cases, setCases] = useState<ComplianceCase[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [selectedCase, setSelectedCase] = useState<ComplianceCase | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)

  useEffect(() => {
    fetchCases()
  }, [statusFilter, priorityFilter])

  async function fetchCases() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.append('q', searchQuery)
      if (statusFilter !== 'all') params.append('status', statusFilter)
      if (priorityFilter !== 'all') params.append('priority', priorityFilter)

      const response = await fetch(`/api/compliance/cases?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setCases(data.cases || [])
      }
    } catch (error) {
      console.error('Failed to fetch compliance cases:', error)
    } finally {
      setLoading(false)
    }
  }

  function handleCaseClick(caseItem: ComplianceCase) {
    setSelectedCase(caseItem)
    setDetailModalOpen(true)
  }

  function handleCaseUpdate() {
    setDetailModalOpen(false)
    setSelectedCase(null)
    fetchCases()
  }

  function handleCreateComplete() {
    setCreateModalOpen(false)
    fetchCases()
  }

  const filteredCases = cases.filter((caseItem) => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      caseItem.user.email.toLowerCase().includes(query) ||
      caseItem.user.fullName?.toLowerCase().includes(query) ||
      caseItem.caseType.toLowerCase().includes(query) ||
      caseItem.description.toLowerCase().includes(query)
    )
  })

  function getStatusColor(status: string) {
    switch (status) {
      case 'OPEN':
        return 'bg-blue-100 text-blue-800'
      case 'IN_PROGRESS':
        return 'bg-yellow-100 text-yellow-800'
      case 'RESOLVED':
        return 'bg-green-100 text-green-800'
      case 'CLOSED':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  function getPriorityColor(priority: string) {
    switch (priority) {
      case 'URGENT':
        return 'bg-red-100 text-red-800'
      case 'HIGH':
        return 'bg-orange-100 text-orange-800'
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800'
      case 'LOW':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cases..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <PlusIcon className="h-5 w-5" />
            Create Case
          </button>
        </div>
      </div>

      <div className="mb-4 flex gap-2 flex-wrap">
        <div className="flex gap-2">
          <span className="text-sm text-gray-700 py-2">Status:</span>
          {['all', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 text-sm font-medium rounded-lg ${
                statusFilter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status === 'all' ? 'All' : status.replace('_', ' ')}
            </button>
          ))}
        </div>
        <div className="flex gap-2 ml-4">
          <span className="text-sm text-gray-700 py-2">Priority:</span>
          {['all', 'URGENT', 'HIGH', 'MEDIUM', 'LOW'].map((priority) => (
            <button
              key={priority}
              onClick={() => setPriorityFilter(priority)}
              className={`px-3 py-1 text-sm font-medium rounded-lg ${
                priorityFilter === priority
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {priority === 'all' ? 'All' : priority}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading cases...</div>
      ) : filteredCases.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <CheckCircleIcon className="h-12 w-12 mx-auto mb-2 text-gray-300" />
          <p>No cases found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCases.map((caseItem) => (
            <div
              key={caseItem.id}
              onClick={() => handleCaseClick(caseItem)}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md cursor-pointer transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                        caseItem.status
                      )}`}
                    >
                      {caseItem.status.replace('_', ' ')}
                    </span>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(
                        caseItem.priority
                      )}`}
                    >
                      {caseItem.priority}
                    </span>
                    <span className="px-2 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full">
                      {caseItem.caseType}
                    </span>
                  </div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1">
                    {caseItem.description.substring(0, 100)}
                    {caseItem.description.length > 100 && '...'}
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <UserIcon className="h-4 w-4" />
                      {caseItem.user.fullName || caseItem.user.email}
                    </div>
                    {caseItem.assignedTo && (
                      <div className="flex items-center gap-1">
                        <span>Assigned to: {caseItem.assignedTo.fullName}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <ClockIcon className="h-4 w-4" />
                      {formatDistanceToNow(new Date(caseItem.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedCase && (
        <CaseDetailModal
          caseItem={selectedCase}
          isOpen={detailModalOpen}
          onClose={() => {
            setDetailModalOpen(false)
            setSelectedCase(null)
          }}
          onUpdate={handleCaseUpdate}
        />
      )}

      <CreateCaseModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreateComplete={handleCreateComplete}
      />
    </div>
  )
}
