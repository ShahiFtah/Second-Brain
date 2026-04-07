import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { notesApi, searchApi, type Note, type SearchResult } from '../lib/api'
import { useAuthStore } from '../lib/store'
import { formatDistanceToNow } from 'date-fns'
import './dashboard.css'

export function DashboardPage() {
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null)
  const [showNewNote, setShowNewNote] = useState(false)
  const { logout } = useAuthStore()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const { data: notes = [], isLoading } = useQuery({
    queryKey: ['notes'],
    queryFn: () => notesApi.list().then((r) => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: notesApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notes'] }),
  })

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) { setSearchResults(null); return }
    setIsSearching(true)
    try {
      const res = await searchApi.search(query)
      setSearchResults(res.data)
    } finally {
      setIsSearching(false)
    }
  }

  const clearSearch = () => { setQuery(''); setSearchResults(null) }

  const displayNotes = searchResults
    ? searchResults.map((r) => ({ ...r.note, score: r.score }))
    : notes

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-logo">🧠 Second Brain</div>
        <button className="btn-new" onClick={() => setShowNewNote(true)}>+ New note</button>
        <div className="sidebar-footer">
          <button className="btn-logout" onClick={logout}>Log out</button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <form className="search-form" onSubmit={handleSearch}>
            <span className="search-icon">⌕</span>
            <input
              className="search-input"
              placeholder="AI search — ask anything across your notes…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button type="button" className="search-clear" onClick={clearSearch}>✕</button>
            )}
            <button type="submit" className="search-btn" disabled={isSearching}>
              {isSearching ? '…' : 'Search'}
            </button>
          </form>
        </header>

        <div className="notes-header">
          <h2>{searchResults ? `${searchResults.length} results for "${query}"` : `All notes (${notes.length})`}</h2>
        </div>

        {isLoading ? (
          <div className="empty">Loading…</div>
        ) : displayNotes.length === 0 ? (
          <div className="empty">
            {searchResults ? 'No matching notes found.' : 'No notes yet — create your first one!'}
          </div>
        ) : (
          <div className="notes-grid">
            {displayNotes.map((note: any) => (
              <div
                key={note.id}
                className="note-card"
                onClick={() => navigate(`/notes/${note.id}`)}
              >
                <div className="note-card-title">{note.title}</div>
                <div className="note-card-preview">
                  {note.content.slice(0, 120)}{note.content.length > 120 ? '…' : ''}
                </div>
                <div className="note-card-footer">
                  <div className="note-tags">
                    {note.tags.map((tag: string) => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                  </div>
                  <div className="note-meta">
                    {note.score !== undefined && (
                      <span className="score">{Math.round(note.score * 100)}% match</span>
                    )}
                    <span className="note-date">
                      {formatDistanceToNow(new Date(note.updated_at), { addSuffix: true })}
                    </span>
                  </div>
                </div>
                <button
                  className="note-delete"
                  onClick={(e) => { e.stopPropagation(); deleteMutation.mutate(note.id) }}
                  title="Delete"
                >✕</button>
              </div>
            ))}
          </div>
        )}
      </main>

      {showNewNote && (
        <NewNoteModal
          onClose={() => setShowNewNote(false)}
          onCreated={() => { setShowNewNote(false); qc.invalidateQueries({ queryKey: ['notes'] }) }}
        />
      )}
    </div>
  )
}

function NewNoteModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const tags = tagInput.split(',').map((t) => t.trim()).filter(Boolean)
      await notesApi.create({ title, content, tags })
      onCreated()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>New note</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Give it a clear title" />
          </div>
          <div className="field">
            <label>Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              placeholder="Write anything — ideas, summaries, code snippets…"
              rows={8}
            />
          </div>
          <div className="field">
            <label>Tags (comma-separated)</label>
            <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} placeholder="react, python, ideas" />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving…' : 'Save note'}
          </button>
        </form>
      </div>
    </div>
  )
}
