'use client'

import { useEffect, useState } from 'react'

interface Setting {
  key: string
  value: any
  updatedAt: string
  updatedBy: string | null
}

export default function SystemSettings() {
  const [settings, setSettings] = useState<Setting[]>([])
  const [loading, setLoading] = useState(true)
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')

  useEffect(() => {
    fetchSettings()
  }, [])

  async function fetchSettings() {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/settings')
      if (response.ok) {
        const data = await response.json()
        setSettings(data.settings || [])
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (setting: Setting) => {
    setEditingKey(setting.key)
    setEditValue(typeof setting.value === 'string' ? setting.value : JSON.stringify(setting.value, null, 2))
  }

  const handleSave = async (key: string) => {
    try {
      let parsedValue: any = editValue
      try {
        parsedValue = JSON.parse(editValue)
      } catch {
        // Not JSON, use as string
      }

      const response = await fetch(`/api/admin/settings/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: parsedValue }),
      })

      if (response.ok) {
        setEditingKey(null)
        setEditValue('')
        fetchSettings()
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to update setting')
      }
    } catch (error) {
      alert('An error occurred')
    }
  }

  const handleCreate = async () => {
    const key = prompt('Enter setting key:')
    if (!key) return

    const value = prompt('Enter setting value (JSON or plain text):')
    if (value === null) return

    try {
      let parsedValue: any = value
      try {
        parsedValue = JSON.parse(value)
      } catch {
        // Not JSON, use as string
      }

      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value: parsedValue }),
      })

      if (response.ok) {
        fetchSettings()
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to create setting')
      }
    } catch (error) {
      alert('An error occurred')
    }
  }

  if (loading) {
    return <div className="text-center text-gray-500">Loading settings...</div>
  }

  return (
    <div>
      <div className="mb-4 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold">System Settings</h2>
          <p className="text-sm text-gray-500">Configure system-wide settings</p>
        </div>
        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Create Setting
        </button>
      </div>

      <div className="space-y-4">
        {settings.length === 0 ? (
          <div className="text-center text-gray-500 py-8">No settings found</div>
        ) : (
          settings.map((setting) => (
            <div key={setting.key} className="border rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="font-medium text-gray-900">{setting.key}</div>
                  <div className="text-sm text-gray-500 mt-1">
                    Updated: {new Date(setting.updatedAt).toLocaleString()}
                  </div>
                </div>
                {editingKey === setting.key ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSave(setting.key)}
                      className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setEditingKey(null)
                        setEditValue('')
                      }}
                      className="px-3 py-1 bg-gray-300 text-gray-700 rounded text-sm hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handleEdit(setting)}
                    className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                  >
                    Edit
                  </button>
                )}
              </div>

              {editingKey === setting.key ? (
                <textarea
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm font-mono"
                  rows={5}
                />
              ) : (
                <div className="bg-gray-50 rounded-lg p-3">
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                    {typeof setting.value === 'string' 
                      ? setting.value 
                      : JSON.stringify(setting.value, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
