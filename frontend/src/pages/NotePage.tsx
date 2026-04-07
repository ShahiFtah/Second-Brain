import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { notesApi } from '../lib/api'
import './note.css'

export function NotePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const noteId = Number(id)

  const { data: note, isLoading } = useQuery({
    queryKey: ['note', noteId],
    queryFn: () => notesApi.get(noteId).then((r) => r.data),
  })

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (note) {
      setTitle(note.title)
      setContent(note.content)
      setTagInput(note.tags.join(', '))
    }
  }, [note])

  const updateMutation = useMutation({
    mutationFn: (data: { title: string; content: string; tags: string[] }) =>
      notesApi.update(noteId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notes'] })
      qc.invalidateQueries({ queryKey: ['note', noteId] })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => notesApi.delete(noteId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notes'] })
      navigate('/')
    },
  })

  const handleSave = () => {
    const tags = tagInput.split(',').map((t) => t.trim()).filter(Boolean)
    updateMutation.mutate({ title, content, tags })
  }

  if (isLoading) return <div className="note-loading">Loading…</div>
  if (!note) return <div className="note-loading">Note not found.</div>

  return (
    <div className="note-page">
      <div className="note-topbar">
        <button className="btn-back" onClick={() => navigate('/')}>← Back</button>
        <div className="note-actions">
          {saved && <span className="saved-badge">✓ Saved</span>}
          <button
            className="btn-save"
            onClick={handleSave}
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? 'Saving…' : 'Save'}
          </button>
          <button
            className="btn-delete"
            onClick={() => { if (confirm('Delete this note?')) deleteMutation.mutate() }}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="note-editor">
        <input
          className="note-title-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
        />
        <input
          className="note-tags-input"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          placeholder="Tags: react, python, ideas"
        />
        <textarea
          className="note-content-input"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Start writing…"
        />
      </div>
    </div>
  )
}
