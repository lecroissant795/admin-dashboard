'use client'

import { useState } from 'react'
import { XMarkIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline'

interface KYCDocument {
  id: string
  userId: string
  documentType: string
  fileUrl: string
  status: string
  reviewedBy: string | null
  reviewedAt: string | null
  rejectionReason: string | null
  createdAt: string
  user: {
    id: string
    email: string
    fullName: string | null
    kycStatus: string
  }
}

interface DocumentReviewModalProps {
  document: KYCDocument
  isOpen: boolean
  onClose: () => void
  onReviewComplete: () => void
}

export default function DocumentReviewModal({
  document,
  isOpen,
  onClose,
  onReviewComplete,
}: DocumentReviewModalProps) {
  const [action, setAction] = useState<'approve' | 'reject' | null>(null)
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  async function handleSubmit() {
    if (!action) return
    if (action === 'reject' && !reason.trim()) {
      alert('Please provide a rejection reason')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/compliance/kyc/${document.id}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: action === 'reject' ? reason : undefined }),
      })

      if (response.ok) {
        onReviewComplete()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to process review')
      }
    } catch (error) {
      console.error('Failed to review document:', error)
      alert('Failed to process review')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Review KYC Document</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6 grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">User</label>
              <div className="text-sm text-gray-900">
                {document.user.fullName || 'N/A'}
              </div>
              <div className="text-sm text-gray-500">{document.user.email}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
              <div className="text-sm text-gray-900">{document.documentType}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Status</label>
              <div className="text-sm text-gray-900">{document.status.replace('_', ' ')}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">User KYC Status</label>
              <div className="text-sm text-gray-900">{document.user.kycStatus.replace('_', ' ')}</div>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Document</label>
            <div className="border rounded-lg p-4 bg-gray-50">
              {document.fileUrl ? (
                <div className="flex items-center justify-center">
                  <img
                    src={document.fileUrl}
                    alt={document.documentType}
                    className="max-w-full max-h-96 rounded"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                      const parent = e.currentTarget.parentElement
                      if (parent) {
                        parent.innerHTML = `
                          <div class="text-center py-8">
                            <p class="text-gray-500 mb-2">Unable to load image</p>
                            <a href="${document.fileUrl}" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800">
                              Open in new tab
                            </a>
                          </div>
                        `
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">No document available</div>
              )}
            </div>
          </div>

          {document.rejectionReason && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <label className="block text-sm font-medium text-red-800 mb-1">
                Previous Rejection Reason
              </label>
              <div className="text-sm text-red-700">{document.rejectionReason}</div>
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Action</label>
            <div className="flex gap-4">
              <button
                onClick={() => setAction('approve')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                  action === 'approve'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-green-300'
                }`}
              >
                <CheckCircleIcon className="h-5 w-5" />
                Approve
              </button>
              <button
                onClick={() => setAction('reject')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                  action === 'reject'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-red-300'
                }`}
              >
                <XCircleIcon className="h-5 w-5" />
                Reject
              </button>
            </div>
          </div>

          {action === 'reject' && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rejection Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Please provide a detailed reason for rejection..."
              />
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!action || (action === 'reject' && !reason.trim()) || loading}
              className={`px-4 py-2 text-sm font-medium text-white rounded-lg ${
                action === 'approve'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {loading ? 'Processing...' : action === 'approve' ? 'Approve Document' : 'Reject Document'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
