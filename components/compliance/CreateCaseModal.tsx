'use client'

import { useState, useEffect } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'

interface CreateCaseModalProps {
  isOpen: boolean
  onClose: () => void
  onCreateComplete: () => void
}

export default function CreateCaseModal({
  isOpen,
  onClose,
  onCreateComplete,
}: CreateCaseModalProps) {
  const [userId, setUserId] = useState('')
  const [caseType, setCaseType] = useState('AML')
  const [priority, setPriority] = useState('MEDIUM')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [userSearch, setUserSearch] = useState('')
  const [userResults, setUserResults] = useState<Array<{ id: string; email: string; fullName: string | null }>>([])

  useEffect(() => {
    if (userSearch.trim().length > 2) {
      const timer = setTimeout(() => {
        searchUsers()
      }, 300)
      return () => clearTimeout(timer)
    } else {
      setUserResults([])
    }
  }, [userSearch])

  async function searchUsers() {
    try {
      const response = await fetch(`/api/users?q=${encodeURIComponent(userSearch)}&limit=10`)
      if (response.ok) {
        const data = await response.json()
        setUserResults(data.users || [])
      }
    } catch (error) {
      console.error('Failed to search users:', error)
    }
  }

  async function handleSubmit() {
    if (!userId || !description.trim()) {
      alert('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/compliance/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          caseType,
          priority,
          description,
        }),
      })

      if (response.ok) {
        onCreateComplete()
        // Reset form
        setUserId('')
        setCaseType('AML')
        setPriority('MEDIUM')
        setDescription('')
        setUserSearch('')
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to create case')
      }
    } catch (error) {
      console.error('Failed to create case:', error)
      alert('Failed to create case')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
        <div className="border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Create Compliance Case</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              User <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value)
                  if (!e.target.value) setUserId('')
                }}
                placeholder="Search by email or name..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {userResults.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {userResults.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => {
                        setUserId(user.id)
                        setUserSearch(user.fullName || user.email)
                        setUserResults([])
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-gray-100"
                    >
                      <div className="text-sm font-medium text-gray-900">
                        {user.fullName || 'N/A'}
                      </div>
                      <div className="text-xs text-gray-500">{user.email}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Case Type <span className="text-red-500">*</span>
            </label>
            <select
              value={caseType}
              onChange={(e) => setCaseType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="AML">AML</option>
              <option value="FRAUD">Fraud</option>
              <option value="SUSPICIOUS_ACTIVITY">Suspicious Activity</option>
              <option value="SANCTIONS">Sanctions</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority <span className="text-red-500">*</span>
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Describe the compliance issue..."
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !userId || !description.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Case'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
