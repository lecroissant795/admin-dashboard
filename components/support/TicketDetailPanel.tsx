'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import ContextPanel from '@/components/layout/ContextPanel'
import TicketActions from './TicketActions'
import TicketNotes from './TicketNotes'

interface TicketDetail {
  id: string
  userId: string
  user: {
    email: string
    fullName: string | null
    status: string
    kycStatus: string
  }
  subject: string
  description: string
  status: string
  priority: string
  assignedToId: string | null
  assignedTo: {
    email: string
    fullName: string
  } | null
  escalated: boolean
  escalatedAt: string | null
  resolvedAt: string | null
  createdAt: string
  updatedAt: string
}

interface TicketDetailPanelProps {
  ticketId: string
  onClose: () => void
  onUpdate: () => void
}

export default function TicketDetailPanel({ ticketId, onClose, onUpdate }: TicketDetailPanelProps) {
  const [ticket, setTicket] = useState<TicketDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function fetchTicket() {
      try {
        const response = await fetch(`/api/support/tickets/${ticketId}`)
        if (response.ok) {
          const data = await response.json()
          setTicket(data)
        }
      } catch (error) {
        console.error('Failed to fetch ticket:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTicket()
  }, [ticketId])

  if (loading) {
    return (
      <ContextPanel isOpen={true} onClose={onClose} title="Ticket Details">
        <div className="text-center text-gray-500">Loading...</div>
      </ContextPanel>
    )
  }

  if (!ticket) {
    return (
      <ContextPanel isOpen={true} onClose={onClose} title="Ticket Details">
        <div className="text-center text-red-500">Ticket not found</div>
      </ContextPanel>
    )
  }

  return (
    <ContextPanel isOpen={true} onClose={onClose} title={`Ticket: ${ticket.subject}`}>
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">Ticket Information</h3>
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Status:</span>
              <span className="font-medium">{ticket.status.replace('_', ' ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Priority:</span>
              <span className="font-medium">{ticket.priority}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Assigned To:</span>
              <span className="font-medium">
                {ticket.assignedTo ? ticket.assignedTo.fullName || ticket.assignedTo.email : 'Unassigned'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Escalated:</span>
              <span className="font-medium">{ticket.escalated ? 'Yes' : 'No'}</span>
            </div>
            {ticket.escalatedAt && (
              <div className="flex justify-between">
                <span className="text-gray-600">Escalated At:</span>
                <span className="font-medium">{new Date(ticket.escalatedAt).toLocaleString()}</span>
              </div>
            )}
            {ticket.resolvedAt && (
              <div className="flex justify-between">
                <span className="text-gray-600">Resolved At:</span>
                <span className="font-medium">{new Date(ticket.resolvedAt).toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">Created:</span>
              <span className="font-medium">{new Date(ticket.createdAt).toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">User Information</h3>
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Name:</span>
              <span className="font-medium">{ticket.user.fullName || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Email:</span>
              <span className="font-medium">{ticket.user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Status:</span>
              <span className="font-medium">{ticket.user.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">KYC Status:</span>
              <span className="font-medium">{ticket.user.kycStatus}</span>
            </div>
            <button
              onClick={() => router.push(`/users?id=${ticket.userId}`)}
              className="w-full mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            >
              View User Profile
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
          </div>
        </div>

        <TicketActions ticket={ticket} onUpdate={onUpdate} />

        <TicketNotes ticketId={ticketId} />
      </div>
    </ContextPanel>
  )
}
