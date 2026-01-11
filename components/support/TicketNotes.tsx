'use client'

import { useEffect, useState } from 'react'

interface Note {
  id: string
  content: string
  isPrivate: boolean
  createdAt: string
  adminId: string
}

interface TicketNotesProps {
  ticketId: string
}

export default function TicketNotes({ ticketId }: TicketNotesProps) {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [newNote, setNewNote] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    fetchNotes()
  }, [ticketId])

  async function fetchNotes() {
    setLoading(true)
    try {
      const response = await fetch(`/api/support/tickets/${ticketId}/notes`)
      if (response.ok) {
        const data = await response.json()
        setNotes(data.notes || [])
      }
    } catch (error) {
      console.error('Failed to fetch notes:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleAddNote() {
    if (!newNote.trim()) return

    setAdding(true)
    try {
      const response = await fetch(`/api/support/tickets/${ticketId}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newNote, isPrivate }),
      })

      if (response.ok) {
        setNewNote('')
        setIsPrivate(false)
        fetchNotes()
      }
    } catch (error) {
      console.error('Failed to add note:', error)
    } finally {
      setAdding(false)
    }
  }

  if (loading) {
    return (
      <div>
        <h3 className="text-sm font-medium text-gray-500 mb-3">Internal Notes</h3>
        <div className="text-sm text-gray-400">Loading...</div>
      </div>
    )
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500 mb-3">Internal Notes</h3>
      <div className="space-y-3">
        <div>
          <textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Add a note about this ticket..."
            className="w-full px-3 py-2 border rounded-lg text-sm"
            rows={3}
          />
          <div className="flex items-center gap-2 mt-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
              />
              Private
            </label>
            <button
              onClick={handleAddNote}
              disabled={adding || !newNote.trim()}
              className="px-4 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50"
            >
              {adding ? 'Adding...' : 'Add Note'}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {notes.map((note) => (
            <div key={note.id} className="bg-gray-50 rounded-lg p-3 text-sm">
              <div className="flex justify-between items-start mb-1">
                <span className={`text-xs font-medium ${
                  note.isPrivate ? 'text-purple-600' : 'text-gray-600'
                }`}>
                  {note.isPrivate ? 'Private' : 'Public'}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(note.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="text-gray-700 whitespace-pre-wrap">{note.content}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
